import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Calendar, CheckCircle2 } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import useAuth from '../../hooks/useAuth.js';
import { membershipApi } from '../../api/membershipApi.js';
import { paymentApi } from '../../api/paymentApi.js';
import { formatINR } from '../../utils/formatCurrency.js';
import { formatDate, getInitials } from '../../utils/formatDate.js';

const PAYMENT_STATUS_TONE = {
  paid: 'success',
  created: 'warning',
  failed: 'error',
};

export default function MemberOverviewPage() {
  const { user } = useAuth();
  const [current, setCurrent] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [memRes, payRes] = await Promise.all([
        membershipApi.getCurrentMembership(),
        paymentApi.getMyHistory(1, 5),
      ]);
      setCurrent(memRes.data?.data?.current || null);
      setUpcoming(memRes.data?.data?.upcoming || []);
      setPayments(payRes.data?.data?.payments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your dashboard right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary-container text-primary border border-outline flex items-center justify-center font-headline text-title-lg shrink-0">
            {getInitials(user?.name)}
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-primary uppercase">
              Member ID • {user?.memberCode || 'FZ-MEMBER'}
            </span>
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-on-surface">
              Welcome Back, {user?.name}
            </h1>
          </div>
        </div>
        <Button variant="primary" to="/plans" className="self-start sm:self-auto">
          <span>Explore Membership Plans</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </header>

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {/* 3 Statistics Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-label="Membership Statistics">
        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-md text-on-surface-variant uppercase">
              Current Membership
            </span>
            <Award className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-md text-on-surface">
            {current ? `${current.planName} Plan` : 'No Active Plan'}
          </p>
          <span className="font-body text-body-md text-on-surface-variant">
            {current ? `${current.durationDays} Days • All Access` : 'Choose a plan to get started'}
          </span>
        </Card>

        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-md text-on-surface-variant uppercase">
              Membership Status
            </span>
            <CheckCircle2
              className={`w-5 h-5 ${current ? 'text-success' : 'text-on-surface-variant'}`}
              aria-hidden="true"
            />
          </div>
          <div>
            <StatusBadge tone={current ? 'success' : 'neutral'}>
              {current ? 'Active' : 'Inactive'}
            </StatusBadge>
          </div>
          <span className="font-body text-body-md text-on-surface-variant">
            {upcoming.length > 0
              ? `${upcoming.length} upcoming renewal scheduled`
              : current
              ? 'Full gym access enabled'
              : 'No active subscription'}
          </span>
        </Card>

        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-md text-on-surface-variant uppercase">
              Days Remaining
            </span>
            <Calendar className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-md text-on-surface tabular-nums">
            {current ? `${current.remainingDays} Days` : '0 Days'}
          </p>
          <span className="font-body text-body-md text-on-surface-variant">
            {current ? `Valid through ${formatDate(current.endDate)}` : 'Purchase a plan anytime'}
          </span>
        </Card>
      </section>

      {/* Membership Overview Card */}
      <Card className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              Membership Overview
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Track your active billing cycle and access validity.
            </p>
          </div>
          <StatusBadge tone={current ? 'success' : 'neutral'}>
            {current ? `Active • ${current.planName}` : 'No Active Plan'}
          </StatusBadge>
        </div>

        {current ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-outline py-5">
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-md text-on-surface-variant uppercase">
                  Plan Name
                </span>
                <span className="font-body text-title-md text-on-surface">
                  {current.planName} ({current.durationDays} Days)
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-md text-on-surface-variant uppercase">
                  Start Date
                </span>
                <span className="font-body text-title-md text-on-surface tabular-nums">
                  {formatDate(current.startDate)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-md text-on-surface-variant uppercase">
                  Expiry Date
                </span>
                <span className="font-body text-title-md text-on-surface tabular-nums">
                  {formatDate(current.endDate)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface-variant">
                  Cycle Progress
                </span>
                <span className="font-body text-label-md text-primary tabular-nums">
                  {current.progressPercent}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface border border-outline overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-surface-enter"
                  style={{ width: `${current.progressPercent}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="border-t border-outline pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="font-body text-body-md text-on-surface-variant">
              You do not have an active gym membership yet. Choose a plan to activate your access.
            </p>
            <Button variant="primary" size="sm" to="/plans">
              View Plans
            </Button>
          </div>
        )}
      </Card>

      {/* Recent Payments Table */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">
            Recent Payments
          </h2>
          <Link
            to="/dashboard/payments"
            className="font-body text-label-lg text-primary hover:underline"
          >
            View All
          </Link>
        </div>

        {payments.length === 0 ? (
          <Card padding="md">
            <p className="font-body text-body-md text-on-surface-variant">
              No payment records found yet.
            </p>
          </Card>
        ) : (
          <div className="bg-surface-container border border-outline rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-outline bg-surface-container-high">
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Transaction ID
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {payments.map((p) => (
                  <tr
                    key={p._id}
                    className="hover:bg-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-6 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                      {p.razorpayPaymentId || p.razorpayOrderId}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface">
                      {p.planSnapshot?.name || 'Membership'}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface tabular-nums">
                      {formatINR((p.amount || 0) / 100)}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface-variant tabular-nums">
                      {formatDate(p.paidAt || p.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge tone={PAYMENT_STATUS_TONE[p.status] || 'neutral'}>
                        {p.status}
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
