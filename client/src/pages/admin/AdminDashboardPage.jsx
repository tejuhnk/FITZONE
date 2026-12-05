import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CalendarClock, Users, Wallet } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import { adminApi } from '../../api/adminApi.js';
import { formatINR } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';

const PAYMENT_TONE = {
  paid: 'success',
  created: 'warning',
  failed: 'error',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getStats();
      const d = res.data?.data || {};
      setStats(d.stats || null);
      setRecentRegistrations(d.recentRegistrations || []);
      setRecentTransactions(d.recentTransactions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load admin statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-md text-primary uppercase">
            Operations Overview
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Admin Dashboard
          </h1>
        </div>
        <span className="font-body text-label-md text-on-surface-variant">
          {stats?.successfulPaymentsCount ?? 0} verified payments • {stats?.scheduledMemberships ?? 0} scheduled renewals
        </span>
      </header>

      {error && <ErrorBanner message={error} onRetry={loadStats} />}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6" aria-label="Club Metrics">
        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-sm text-on-surface-variant uppercase">
              Total Members
            </span>
            <Users className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {stats?.totalMembers ?? 0}
          </p>
          <span className="font-body text-label-md text-on-surface-variant">
            Registered member accounts
          </span>
        </Card>

        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-sm text-on-surface-variant uppercase">
              Active Memberships
            </span>
            <BadgeCheck className="w-5 h-5 text-success" aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {stats?.activeMemberships ?? 0}
          </p>
          <span className="font-body text-label-md text-on-surface-variant">
            {stats?.scheduledMemberships ?? 0} scheduled upcoming
          </span>
        </Card>

        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-sm text-on-surface-variant uppercase">
              Expired Memberships
            </span>
            <CalendarClock className="w-5 h-5 text-error" aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {stats?.expiredMemberships ?? 0}
          </p>
          <span className="font-body text-label-md text-on-surface-variant">
            Pending renewal
          </span>
        </Card>

        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-sm text-on-surface-variant uppercase">
              Total Revenue
            </span>
            <Wallet className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {formatINR(stats?.totalRevenue ?? 0)}
          </p>
          <span className="font-body text-label-md text-success">
            From {stats?.successfulPaymentsCount ?? 0} paid orders
          </span>
        </Card>
      </section>

      {/* Recent Registrations & Recent Transactions */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card padding="none" className="overflow-hidden flex flex-col">
          <header className="px-6 py-4 border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">
              Recent Registrations
            </h2>
            <Link to="/admin/users" className="font-body text-label-md text-primary hover:underline">
              View Users
            </Link>
          </header>
          {recentRegistrations.length === 0 ? (
            <p className="p-6 font-body text-body-md text-on-surface-variant">
              No registered members yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline bg-surface-container-high">
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Member
                    </th>
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Joined
                    </th>
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {recentRegistrations.map((u) => (
                    <tr key={u._id}>
                      <td className="px-6 py-3.5 font-body text-body-md text-on-surface">
                        <div>{u.name}</div>
                        <div className="font-body text-label-md text-on-surface-variant">
                          {u.memberCode}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge tone={u.isActive ? 'success' : 'error'}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card padding="none" className="overflow-hidden flex flex-col">
          <header className="px-6 py-4 border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">
              Recent Transactions
            </h2>
            <Link to="/admin/payments" className="font-body text-label-md text-primary hover:underline">
              All Payments
            </Link>
          </header>
          {recentTransactions.length === 0 ? (
            <p className="p-6 font-body text-body-md text-on-surface-variant">
              No transactions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline bg-surface-container-high">
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Txn ID
                    </th>
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Plan
                    </th>
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 font-body text-label-md text-on-surface-variant uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {recentTransactions.map((p) => (
                    <tr key={p._id}>
                      <td className="px-6 py-3.5 font-mono text-mono-md text-on-surface tabular-nums">
                        {p.razorpayPaymentId || p.razorpayOrderId}
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-md text-on-surface">
                        {p.planSnapshot?.name || 'Membership'}
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-md text-on-surface tabular-nums">
                        {formatINR((p.amount || 0) / 100)}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge tone={PAYMENT_TONE[p.status] || 'neutral'}>
                          {p.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
