import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import { paymentApi } from '../../api/paymentApi.js';
import { formatINR } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';

const PAYMENT_STATUS_TONE = {
  paid: 'success',
  created: 'warning',
  failed: 'error',
};

export default function MemberPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPayments = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentApi.getMyHistory(page, 10);
      setPayments(res.data?.data?.payments || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load payment history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments(1);
  }, [loadPayments]);

  if (loading) return <LoadingSpinner label="Loading payment history..." />;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1 pb-6 border-b border-outline">
        <span className="font-body text-label-md text-primary uppercase">
          Billing &amp; Receipts
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Payment History
        </h1>
      </header>

      {error && <ErrorBanner message={error} onRetry={() => loadPayments(meta.page)} />}

      {payments.length === 0 ? (
        <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-body text-body-md text-on-surface-variant">
            No payment transactions recorded yet.
          </p>
          <Button variant="primary" size="sm" to="/plans">
            Explore Plans
          </Button>
        </Card>
      ) : (
        <>
          <div className="bg-surface-container border border-outline rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-outline bg-surface-container-high">
                  <th className="px-6 py-3.5 font-body text-label-md text-on-surface-variant uppercase">
                    Order / Payment ID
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
                      <div>{p.razorpayPaymentId || p.razorpayOrderId}</div>
                      {p.failureReason && p.status === 'failed' && (
                        <div className="font-body text-label-md text-on-error-container mt-1">
                          {p.failureReason}
                        </div>
                      )}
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

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={meta.page <= 1}
                onClick={() => loadPayments(meta.page - 1)}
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
                onClick={() => loadPayments(meta.page + 1)}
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
