import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  BarChart3,
  CreditCard,
  LogOut,
  Menu,
  Tag,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo.jsx';
import useAuth from '../hooks/useAuth.js';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', icon: BarChart3, end: true },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Membership Plans', to: '/admin/plans', icon: Tag },
  { label: 'Membership Records', to: '/admin/memberships', icon: BadgeCheck },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-surface-container border-b border-outline px-6 h-16 flex items-center justify-between">
        <BrandLogo size="sm" showTagline={false} />
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label="Toggle admin navigation"
          className="w-10 h-10 rounded bg-surface border border-outline flex items-center justify-center text-on-surface"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Admin Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'flex' : 'hidden'
        } lg:flex lg:w-72 lg:shrink-0 lg:min-h-screen bg-surface-container border-b lg:border-b-0 lg:border-r border-outline flex-col justify-between p-6`}
      >
        <div className="flex flex-col gap-8">
          <div className="hidden lg:block">
            <BrandLogo showTagline={false} />
            <span className="block font-body text-label-sm text-primary uppercase mt-2 pl-[52px]">
              Admin Console
            </span>
          </div>

          <nav className="flex flex-col gap-1.5" aria-label="Admin Navigation">
            {ADMIN_NAV.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded font-body text-label-lg transition-colors duration-state-change ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-outline mt-6 lg:mt-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-error font-body text-label-lg transition-colors duration-state-change"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 lg:p-10 max-w-7xl w-full">
        <Outlet />
      </main>
    </div>
  );
}
