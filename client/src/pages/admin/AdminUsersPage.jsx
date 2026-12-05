import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import { adminApi } from '../../api/adminApi.js';
import { formatDate } from '../../utils/formatDate.js';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async (page = 1, query = search) => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getUsers({ search: query, page, limit: 15 });
      setUsers(res.data?.data?.users || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadUsers(1, '');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadUsers(1, search);
  };

  const handleToggle = async (u) => {
    try {
      await adminApi.toggleUserStatus(u._id, !u.isActive);
      loadUsers(meta.page, search);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update user status.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-md text-primary uppercase">
            Directory
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Registered Users
          </h1>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, FZ-ID..."
              className="bg-surface border border-outline focus:border-primary rounded pl-9 pr-4 py-2.5 text-body-md text-on-surface placeholder-on-surface-variant focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary" size="sm">
            Search
          </Button>
        </form>
      </header>

      {error && <ErrorBanner message={error} onRetry={() => loadUsers(meta.page, search)} />}

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : users.length === 0 ? (
        <Card padding="md">
          <p className="font-body text-body-md text-on-surface-variant">
            No users found matching your query.
          </p>
        </Card>
      ) : (
        <>
          <div className="bg-surface-container border border-outline rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-outline bg-surface-container-high">
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Member ID
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Name &amp; Email
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Role
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Joined
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-surface-container-high">
                    <td className="px-6 py-4 font-mono text-mono-md text-on-surface">
                      {u.memberCode}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface">
                      <div>{u.name}</div>
                      <div className="text-label-md text-on-surface-variant">{u.email}</div>
                    </td>
                    <td className="px-6 py-4 font-body text-label-md text-on-surface-variant uppercase">
                      {u.role}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface-variant tabular-nums">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge tone={u.isActive ? 'success' : 'error'}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </StatusBadge>
                    </td>
                    <td className="px-6 py-4">
                      {u.role !== 'admin' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggle(u)}
                        >
                          {u.isActive ? 'Suspend' : 'Activate'}
                        </Button>
                      )}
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
                onClick={() => loadUsers(meta.page - 1, search)}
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
                onClick={() => loadUsers(meta.page + 1, search)}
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
