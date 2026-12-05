import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import { adminApi } from '../../api/adminApi.js';
import { formatDate } from '../../utils/formatDate.js';

const STATUS_TONE = {
  active: 'success',
  scheduled: 'warning',
  expired: 'error',
  cancelled: 'neutral',
};

export default function AdminMembershipsPage() {
  const [memberships, setMemberships] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMemberships = useCallback(async (page = 1, status = statusFilter, query = search) => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getMemberships({ status, search: query, page, limit: 15 });
      setMemberships(res.data?.data?.memberships || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load memberships.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadMemberships(1, '', '');
  }, []);

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    loadMemberships(1, nextStatus, search);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadMemberships(1, statusFilter, search);
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-md text-primary uppercase">
            Subscriptions
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Membership Records
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="bg-surface border border-outline focus:border-primary rounded px-4 py-2.5 text-body-md text-on-surface focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search member or plan..."
                className="bg-surface border border-outline focus:border-primary rounded pl-9 pr-4 py-2.5 text-body-md text-on-surface placeholder-on-surface-variant focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Search
            </Button>
          </form>
        </div>
      </header>

      {error && <ErrorBanner message={error} onRetry={() => loadMemberships(meta.page, statusFilter, search)} />}

      {loading ? (
        <LoadingSpinner label="Loading memberships..." />
      ) : memberships.length === 0 ? (
        <Card padding="md">
          <p className="font-body text-body-md text-on-surface-variant">
            No membership records found.
          </p>
        </Card>
      ) : (
        <>
          <div className="bg-surface-container border border-outline rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-outline bg-surface-container-high">
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Member
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Start Date
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    End Date
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {memberships.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-container-high">
                    <td className="px-6 py-4 font-body text-body-md text-on-surface">
                      <div>{m.user?.name || 'Member'}</div>
                      <div className="text-label-md text-on-surface-variant">
                        {m.user?.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface">
                      {m.planName} ({m.durationDays}d)
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface-variant tabular-nums">
                      {formatDate(m.startDate)}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface-variant tabular-nums">
                      {formatDate(m.endDate)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge tone={STATUS_TONE[m.status] || 'neutral'}>
                        {m.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={meta.page <= 1}
                onClick={() => loadMemberships(meta.page - 1, statusFilter, search)}
              >
                Previous
              </Button>
              <span className="font-body text-label-md text-on-surface-variant">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={meta.page >= meta.totalPages}
                onClick={() => loadMemberships(meta.page + 1, statusFilter, search)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
