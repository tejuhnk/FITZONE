import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import Button from './Button.jsx';
import useAuth from '../../hooks/useAuth.js';

const NAV_LINKS = [
  { label: 'Home', to: '/#top' },
  { label: 'About', to: '/#about' },
  { label: 'Membership', to: '/plans' },
  { label: 'Contact', to: '/#contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const portalPath = user?.role === 'admin' ? '/admin' : '/dashboard';
  const portalLabel = user?.role === 'admin' ? 'Admin' : 'Dashboard';

  const isActiveLink = (item) => {
    if (item.to === '/plans') return pathname === '/plans';
    if (item.to === '/#top') return pathname === '/' && (!hash || hash === '#top');
    if (item.to.startsWith('/#')) return pathname === '/' && hash === item.to.slice(1);
    return false;
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        <BrandLogo />

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`font-body text-label-lg transition-colors duration-state-change ${
                isActiveLink(item)
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Button variant="primary" to={portalPath}>
                {portalLabel}
              </Button>
              <Button variant="secondary" onClick={handleLogout}>
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" to="/login">
                Login
              </Button>
              <Button variant="primary" to="/register">
                Join Now
              </Button>
            </>
          )}
        </div>

        <Button
          variant="icon"
          className="lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-surface-container border-t border-outline px-6 py-6 flex flex-col gap-4">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`font-body text-title-md transition-colors duration-state-change ${
                isActiveLink(item) ? 'text-primary' : 'text-on-surface'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-outline grid grid-cols-2 gap-3">
            {isAuthenticated ? (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  to={portalPath}
                  onClick={() => setMobileOpen(false)}
                >
                  {portalLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-surface"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  to="/login"
                  className="bg-surface"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                >
                  Join Now
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
