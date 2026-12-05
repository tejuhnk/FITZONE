import { useCallback, useEffect, useState } from 'react';
import SectionHeading from '../common/SectionHeading.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import ErrorBanner from '../common/ErrorBanner.jsx';
import PlanCard from '../plans/PlanCard.jsx';
import { planApi } from '../../api/planApi.js';
import { formatINR } from '../../utils/formatCurrency.js';

export default function MembershipPreviewSection() {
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
        err.response?.data?.message || 'Unable to load membership plans right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  return (
    <section
      id="membership"
      className="py-16 lg:py-24 border-b border-outline bg-surface-container"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-12">
        <SectionHeading
          align="center"
          eyebrow="Membership Plans"
          title="INVEST IN YOUR TRAINING"
          description="Straightforward plans built for consistency. Upgrade or manage your membership anytime from your dashboard."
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
                durationLabel={`${plan.durationMonths} ${
                  plan.durationMonths === 1 ? 'Month' : 'Months'
                }`}
                name={plan.name}
                description={plan.description}
                priceDisplay={formatINR(plan.price)}
                features={plan.features}
                highlighted={plan.isPopular}
                badgeText={plan.isPopular ? 'Best Value' : undefined}
                ctaLabel="Choose Plan"
                ctaTo={`/checkout/${plan._id}`}
                variant="nested"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
