import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import { membershipApi } from '../../api/membershipApi.js';
import { formatDate } from '../../utils/formatDate.js';

const STATUS_TONE = {
  active: 'success',
  scheduled: 'warning',
  expired: 'error',
  cancelled: 'neutral',
};

export default function MemberMembershipPage() {
  const [current, setCurrent] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [curRes, histRes] = await Promise.all([
        membershipApi.getCurrentMembership(),
        membershipApi.getMembershipHistory(1, 20),
      ]);
      setCurrent(curRes.data?.data?.current || null);
      setUpcoming(curRes.data?.data?.upcoming || []);
      setHistory(histRes.data?.data?.memberships || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load membership details.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner label="Loading memberships..." />;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-md text-primary uppercase">
            Subscriptions
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            My Membership
          </h1>
        </div>
        <Button variant="primary" to="/plans">
          {current ? 'Renew / Add Plan' : 'Purchase Membership'}
        </Button>
      </header>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {upcoming.length > 0 && (
        <Card highlighted className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Upcoming Scheduled Renewal
            </h2>
            <StatusBadge tone="warning">Scheduled</StatusBadge>
          </div>
          {upcoming.map((item) => (
            <p key={item.id} className="font-body text-body-md text-on-surface-variant">
              <strong className="text-on-surface">{item.planName}</strong> ({item.durationDays}{' '}
              Days) — Starts on{' '}
              <span className="text-on-surface tabular-nums">
                {formatDate(item.startDate)}
              </span>{' '}
              through{' '}
              <span className="text-on-surface tabular-nums">
                {formatDate(item.endDate)}
              </span>
              .
            </p>
          ))}
        </Card>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">
          Membership History
        </h2>

        {history.length === 0 ? (
          <Card padding="md">
            <p className="font-body text-body-md text-on-surface-variant">
              You have not purchased any memberships yet.
            </p>
          </Card>
        ) : (
          <div className="bg-surface-container border border-outline rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-outline bg-surface-container-high">
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Duration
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
                {history.map((m) => (
                  <tr
                    key={m.id}
                    className="hover:bg-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-6 py-4 font-body text-body-md text-on-surface">
                      {m.planName}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface-variant tabular-nums">
                      {m.durationDays} Days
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
        )}
      </section>
    </div>
  );
}
