import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import InputField from '../../components/common/InputField.jsx';
import Button from '../../components/common/Button.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import useAuth from '../../hooks/useAuth.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address';
    }
    if (!password) {
      errors.password = 'Password is required';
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
      const loggedUser = await login({
        email: email.trim(),
        password,
        rememberMe,
      });
      const fallback = loggedUser?.role === 'admin' ? '/admin' : '/dashboard';
      const target = location.state?.from || fallback;
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      headline="WELCOME BACK."
      subtitle="Sign in to access your membership pass, track remaining days, and manage your training schedule."
      leftColsClass="lg:col-span-6"
      rightColsClass="lg:col-span-6"
      cardMaxWidthClass="max-w-md"
    >
      <header className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-lg text-on-surface">
          Member Sign In
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Enter your FITZONE account credentials to continue.
        </p>
      </header>

      <ErrorBanner message={serverError} />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
        <InputField
          id="login-email"
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="arjun@fitzone.in"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />

        <InputField
          id="login-password"
          label="Password"
          type="password"
          icon={Lock}
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />

        <div className="flex items-center justify-between gap-4 pt-1">
          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded-sm bg-surface border-outline text-primary focus:ring-primary focus:ring-offset-surface"
            />
            <span className="font-body text-body-md text-on-surface-variant">
              Remember me
            </span>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={submitting}
          className="mt-2"
        >
          <span>{submitting ? 'Signing in...' : 'Login'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </form>

      <footer className="border-t border-outline pt-6 text-center">
        <p className="font-body text-body-md text-on-surface-variant">
          New to FITZONE?{' '}
          <Link
            to="/register"
            className="text-primary font-label text-label-lg hover:underline ml-1"
          >
            Create an account
          </Link>
        </p>
      </footer>
    </AuthLayout>
  );
}
