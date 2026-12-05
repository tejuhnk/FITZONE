import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Power } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import InputField from '../../components/common/InputField.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import { planApi } from '../../api/planApi.js';
import { formatINR } from '../../utils/formatCurrency.js';

const EMPTY_FORM = {
  name: '',
  durationMonths: '',
  durationDays: '',
  price: '',
  description: '',
  featuresText: '',
  isPopular: false,
  isActive: true,
};

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await planApi.getAdminPlans();
      setPlans(res.data?.data?.plans || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load membership plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (plan) => {
    setEditingId(plan._id);
    setForm({
      name: plan.name,
      durationMonths: String(plan.durationMonths),
      durationDays: String(plan.durationDays),
      price: String(plan.price),
      description: plan.description,
      featuresText: (plan.features || []).join('\n'),
      isPopular: Boolean(plan.isPopular),
      isActive: Boolean(plan.isActive),
    });
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const durationMonths = Number(form.durationMonths);
    const durationDays = Number(form.durationDays);
    const price = Number(form.price);

    if (!form.name.trim() || form.name.trim().length < 2) {
      setFormError('Plan name must be at least 2 characters.');
      return;
    }
    if (!Number.isInteger(durationMonths) || durationMonths < 1) {
      setFormError('Duration months must be a positive whole number.');
      return;
    }
    if (!Number.isInteger(durationDays) || durationDays < 1) {
      setFormError('Duration days must be a positive whole number.');
      return;
    }
    if (!Number.isFinite(price) || price < 1) {
      setFormError('Price must be at least ₹1.');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Description is required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      durationMonths,
      durationDays,
      price: Math.round(price),
      description: form.description.trim(),
      features: form.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      isPopular: form.isPopular,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingId) {
        await planApi.updatePlan(editingId, payload);
      } else {
        await planApi.createPlan(payload);
      }
      setShowForm(false);
      await fetchPlans();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save membership plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (plan) => {
    try {
      await planApi.togglePlanStatus(plan._id, !plan.isActive);
      await fetchPlans();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update plan status.');
    }
  };

  return (
    <section className="py-12 px-6 lg:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline pb-6">
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-md text-primary uppercase">
            Admin Console
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Manage Membership Plans
          </h1>
        </div>
        <Button variant="primary" onClick={openCreateForm}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Plan</span>
        </Button>
      </header>

      {error && <ErrorBanner message={error} onRetry={fetchPlans} />}

      {showForm && (
        <Card className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {editingId ? 'Edit Membership Plan' : 'Create Membership Plan'}
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>

          <ErrorBanner message={formError} />

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <InputField
                id="plan-name"
                label="Plan Name"
                placeholder="Monthly"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
              <InputField
                id="plan-months"
                label="Duration (Months)"
                type="number"
                min="1"
                placeholder="1"
                value={form.durationMonths}
                onChange={(e) =>
                  setForm((p) => ({ ...p, durationMonths: e.target.value }))
                }
              />
              <InputField
                id="plan-days"
                label="Duration (Days)"
                type="number"
                min="1"
                placeholder="30"
                value={form.durationDays}
                onChange={(e) =>
                  setForm((p) => ({ ...p, durationDays: e.target.value }))
                }
              />
              <InputField
                id="plan-price"
                label="Price (INR)"
                type="number"
                min="1"
                placeholder="1999"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              />
            </div>

            <InputField
              id="plan-description"
              label="Description"
              placeholder="Flexible 1-month access to all strength and cardio zones."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />

            <label htmlFor="plan-features" className="flex flex-col gap-2">
              <span className="font-body text-label-md text-on-surface">
                Features (one per line)
              </span>
              <textarea
                id="plan-features"
                rows={3}
                value={form.featuresText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, featuresText: e.target.value }))
                }
                placeholder="Full Gym Access&#10;Cardio & Strength Zones"
                className="w-full bg-surface border border-outline focus:border-primary focus:ring-1 focus:ring-primary rounded px-4 py-3 text-body-md text-on-surface placeholder-on-surface-variant focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPopular}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isPopular: e.target.checked }))
                  }
                  className="w-4 h-4 rounded-sm bg-surface border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface">
                  Highlight as Best Value
                </span>
              </label>

              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isActive: e.target.checked }))
                  }
                  className="w-4 h-4 rounded-sm bg-surface border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface">
                  Active for purchase
                </span>
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Plan' : 'Create Plan'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingSpinner label="Loading plans..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan._id}
              highlighted={plan.isPopular}
              className="flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone={plan.isActive ? 'success' : 'error'}>
                    {plan.isActive ? 'Active' : 'Inactive'}
                  </StatusBadge>
                  {plan.isPopular && <StatusBadge tone="primary">Best Value</StatusBadge>}
                </div>

                <h2 className="font-headline text-headline-md text-on-surface">
                  {plan.name}
                </h2>
                <p className="font-headline text-display-md-mobile text-on-surface tabular-nums">
                  {formatINR(plan.price)}
                  <span className="font-body text-body-md text-on-surface-variant ml-2">
                    / {plan.durationMonths} {plan.durationMonths === 1 ? 'Month' : 'Months'} ({plan.durationDays}d)
                  </span>
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  {plan.description}
                </p>
              </div>

              <div className="flex items-center gap-3 border-t border-outline pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => openEditForm(plan)}
                >
                  <Pencil className="w-4 h-4" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button
                  variant="surface"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleToggleStatus(plan)}
                >
                  <Power className="w-4 h-4" aria-hidden="true" />
                  <span>{plan.isActive ? 'Deactivate' : 'Activate'}</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
