import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import PlanCard from '../../components/plans/PlanCard.jsx';
import { planApi } from '../../api/planApi.js';
import { formatINR } from '../../utils/formatCurrency.js';

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await planApi.getPublicPlans();
      setPlans(res.data?.data?.plans || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load membership plans.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-14">
        <SectionHeading
          align="center"
          eyebrow="Transparent Pricing"
          title="CHOOSE YOUR MEMBERSHIP"
          description="Invest in yourself. Choose the plan that matches your fitness goals."
        />

        {loading && <LoadingSpinner label="Loading membership plans..." />}
        {!loading && error && <ErrorBanner message={error} onRetry={fetchPlans} />}

        {!loading && !error && plans.length === 0 && (
          <p className="text-center font-body text-body-md text-on-surface-variant">
            No active membership plans are currently available.
          </p>
        )}

        {!loading && !error && plans.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => (
              <PlanCard
                key={plan._id}
                durationLabel={`Duration: ${plan.durationMonths} ${
                  plan.durationMonths === 1 ? 'Month' : 'Months'
                }`}
                name={plan.name.toUpperCase()}
                description={plan.description}
                priceDisplay={formatINR(plan.price)}
                features={plan.features}
                highlighted={plan.isPopular}
                badgeText={plan.isPopular ? 'Best Value' : undefined}
                ctaLabel={`Choose ${plan.name}`}
                ctaTo={`/checkout/${plan._id}`}
                variant="elevated"
              />
            ))}
          </div>
        )}

        <div className="bg-surface-container border border-outline rounded-md p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
            <p className="font-body text-body-md text-on-surface-variant">
              Instant membership activation upon checkout. Secure payments powered by Razorpay.
            </p>
          </div>
          <span className="font-body text-label-md text-on-surface uppercase">
            No Hidden Fees
          </span>
        </div>
      </div>
    </section>
  );
}
