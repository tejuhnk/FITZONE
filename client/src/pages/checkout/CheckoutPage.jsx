import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Landmark, Lock, ShieldCheck } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import useAuth from '../../hooks/useAuth.js';
import useRazorpayCheckout from '../../hooks/useRazorpayCheckout.js';
import { planApi } from '../../api/planApi.js';
import { paymentApi } from '../../api/paymentApi.js';
import { formatINR } from '../../utils/formatCurrency.js';

export default function CheckoutPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openCheckout } = useRazorpayCheckout();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [orderBreakdown, setOrderBreakdown] = useState(null);

  const fetchPlan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await planApi.getPlanById(planId);
      setPlan(res.data?.data?.plan || null);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Selected membership plan is unavailable.'
      );
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  const handlePayNow = async () => {
    if (!plan || processing) return;
    setPaymentError('');
    setProcessing(true);

    try {
      const orderRes = await paymentApi.createOrder(plan._id);
      const orderData = orderRes.data?.data;
      setOrderBreakdown(orderData?.planSnapshot || null);

      const rzp = await openCheckout({
        key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'FITZONE',
        description: `${orderData.planSnapshot.name} Membership`,
        order_id: orderData.razorpayOrderId,
        prefill: orderData.prefill,
        theme: { color: '#FF6B35' },
        handler: async (response) => {
          try {
            await paymentApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setConfirmed(true);
            setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
          } catch (verifyErr) {
            setPaymentError(
              verifyErr.response?.data?.message ||
                'Payment verification failed. Please contact support if amount was debited.'
            );
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      });

      rzp.on('payment.failed', async (resp) => {
        const reason = resp?.error?.description || 'Payment failed';
        setPaymentError(reason);
        setProcessing(false);
        try {
          await paymentApi.reportFailure({
            razorpay_order_id: orderData.razorpayOrderId,
            reason,
          });
        } catch {
          // Non-blocking failure log
        }
      });
    } catch (err) {
      setPaymentError(
        err.response?.data?.message ||
          err.message ||
          'Unable to initiate Razorpay checkout.'
      );
      setProcessing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading checkout details..." />;
  }

  if (error || !plan) {
    return (
      <div className="max-w-3xl mx-auto px-6">
        <ErrorBanner message={error || 'Plan not found'} onRetry={fetchPlan} />
      </div>
    );
  }

  const displayBase = orderBreakdown ? orderBreakdown.basePrice : plan.price;
  const displayTax = orderBreakdown ? orderBreakdown.taxAmount : 0;
  const displayTaxRate = orderBreakdown ? orderBreakdown.taxRatePercent : 0;
  const displayTotal = orderBreakdown ? orderBreakdown.totalAmount : plan.price;

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <span className="font-body text-label-md text-primary uppercase">
          Step 2 of 2 • Order Confirmation
        </span>
        <h1 className="font-headline text-display-md-mobile lg:text-display-md text-on-surface uppercase">
          COMPLETE YOUR MEMBERSHIP
        </h1>
      </header>

      {confirmed && (
        <div
          role="status"
          className="bg-success-container border border-success rounded-md p-4 text-on-success-container font-body text-body-md"
        >
          Payment verified! Your membership has been activated. Redirecting to your dashboard...
        </div>
      )}

      <ErrorBanner message={paymentError} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <Card className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4 border-b border-outline pb-6">
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-primary uppercase">
                Selected Membership
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                {plan.name} Membership
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Duration: {plan.durationMonths}{' '}
                {plan.durationMonths === 1 ? 'Month' : 'Months'} ({plan.durationDays} Days)
              </p>
            </div>
            {plan.isPopular && <StatusBadge tone="primary">Best Value</StatusBadge>}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-body text-label-md text-on-surface-variant uppercase">
              Plan Features Included
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(plan.features || []).map((feat) => (
                <li key={feat} className="flex items-center gap-2.5 text-body-md text-on-surface">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-outline pt-6 flex flex-col gap-3">
            <h3 className="font-body text-label-md text-on-surface-variant uppercase">
              Price Breakdown
            </h3>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">
                {plan.name} Plan ({plan.durationMonths}{' '}
                {plan.durationMonths === 1 ? 'Month' : 'Months'})
              </span>
              <span className="font-body text-body-md text-on-surface tabular-nums">
                {formatINR(displayBase)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">
                {displayTaxRate > 0 ? `GST (${displayTaxRate}%)` : 'Tax / GST (Configured on server)'}
              </span>
              <span className="font-body text-body-md text-on-surface tabular-nums">
                {formatINR(displayTax)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">
                Registration &amp; Activation Fee
              </span>
              <span className="font-body text-body-md text-success tabular-nums">₹0</span>
            </div>
            <div className="border-t border-outline pt-4 mt-2 flex items-center justify-between">
              <span className="font-headline text-title-lg text-on-surface">
                Total Amount
              </span>
              <span className="font-headline text-headline-lg text-primary tabular-nums">
                {formatINR(displayTotal)}
              </span>
            </div>
          </div>
        </Card>

        <Card highlighted className="lg:col-span-5 flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              Payment Summary
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              You will be redirected to Razorpay&apos;s secure checkout modal to complete your payment.
            </p>
          </header>

          <div className="bg-surface border border-outline rounded p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">Member</span>
              <span className="font-body text-label-lg text-on-surface">
                {user?.name}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">
                Amount Payable
              </span>
              <span className="font-headline text-title-lg text-on-surface tabular-nums">
                {formatINR(displayTotal)}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={processing || confirmed}
            onClick={handlePayNow}
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>{processing ? 'Processing...' : 'Pay Now'}</span>
          </Button>

          <div className="border-t border-outline pt-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 bg-surface border border-outline rounded px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-5 h-5 text-primary" aria-hidden="true" />
                <span className="font-body text-label-lg text-on-surface">Razorpay</span>
              </div>
              <span className="font-body text-label-md text-on-surface-variant">
                UPI • Cards • NetBanking
              </span>
            </div>

            <div className="flex items-center justify-center gap-2 text-on-surface-variant">
              <ShieldCheck className="w-4 h-4 text-success" aria-hidden="true" />
              <span className="font-body text-label-md">
                256-bit SSL Encrypted • PCI-DSS Compliant
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
