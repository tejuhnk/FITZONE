import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo.jsx';

export default function CheckoutLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="bg-surface border-b border-outline">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link
            to="/plans"
            className="inline-flex items-center gap-2 font-body text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Plans</span>
          </Link>

          <BrandLogo size="sm" showTagline={false} />

          <div className="hidden sm:flex items-center gap-2 text-on-surface-variant">
            <Lock className="w-4 h-4 text-success" aria-hidden="true" />
            <span className="font-body text-label-md">Secure Checkout</span>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 lg:py-20">
        <Outlet />
      </main>
    </div>
  );
}
