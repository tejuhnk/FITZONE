import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import InputField from '../../components/common/InputField.jsx';
import Button from '../../components/common/Button.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import useAuth from '../../hooks/useAuth.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      errors.phone = 'Please enter a valid phone number';
    }
    if (!form.password || form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (!form.acceptedTerms) {
      errors.acceptedTerms = 'You must agree to the Terms & Conditions';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      const target = location.state?.from || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Unable to create account. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      headline="START YOUR JOURNEY."
      subtitle="Create your FITZONE member profile to activate plans online, view payment history, and train without limits."
      leftColsClass="lg:col-span-5"
      rightColsClass="lg:col-span-7"
      cardMaxWidthClass="max-w-lg"
    >
      <header className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-lg text-on-surface">
          Create Account
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Fill in your details below to register as a FITZONE member.
        </p>
      </header>

      <ErrorBanner message={serverError} />

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <InputField
          id="reg-name"
          label="Full Name"
          type="text"
          placeholder="Arjun Mehta"
          autoComplete="name"
          value={form.name}
          onChange={updateField('name')}
          error={fieldErrors.name}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            id="reg-email"
            label="Email Address"
            type="email"
            placeholder="arjun@fitzone.in"
            autoComplete="email"
            value={form.email}
            onChange={updateField('email')}
            error={fieldErrors.email}
          />
          <InputField
            id="reg-phone"
            label="Phone Number"
            type="tel"
            placeholder="+91 98765 43210"
            autoComplete="tel"
            value={form.phone}
            onChange={updateField('phone')}
            error={fieldErrors.phone}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            id="reg-password"
            label="Password"
            type="password"
            placeholder="Create password"
            autoComplete="new-password"
            value={form.password}
            onChange={updateField('password')}
            error={fieldErrors.password}
          />
          <InputField
            id="reg-confirm-password"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={updateField('confirmPassword')}
            error={fieldErrors.confirmPassword}
          />
        </div>

        <div className="flex flex-col gap-1 pt-1">
          <label className="inline-flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={updateField('acceptedTerms')}
              className="mt-0.5 w-4 h-4 rounded-sm bg-surface border-outline text-primary focus:ring-primary focus:ring-offset-surface"
            />
            <span className="font-body text-body-md text-on-surface-variant">
              I agree to FITZONE&apos;s{' '}
              <span className="text-primary">Terms &amp; Conditions</span> and gym safety guidelines.
            </span>
          </label>
          {fieldErrors.acceptedTerms && (
            <span className="font-body text-label-md text-on-error-container">
              {fieldErrors.acceptedTerms}
            </span>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={submitting}
          className="mt-2"
        >
          <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </form>

      <footer className="border-t border-outline pt-6 text-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-primary font-label text-label-lg hover:underline ml-1"
          >
            Login here
          </Link>
        </p>
      </footer>
    </AuthLayout>
  );
}
