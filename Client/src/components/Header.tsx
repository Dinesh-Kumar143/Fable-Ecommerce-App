import { useState } from 'react';
import { ShoppingBag, User, LogOut, Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Logo from './Logo';

const NAV_LINKS = [
  { name: 'New Arrivals', path: '/?sort=newest' },
  { name: 'Collections', path: '/' },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
    setMobileOpen(false);
  };

  const isActive = (path: string) => {
    const base = path.split('?')[0];
    return location.pathname === base && (path.includes('?') ? location.search === `?${path.split('?')[1]}` : !location.search);
  };

  return (
    <header className="sticky top-0 w-full z-50 bg-slate-50/70 dark:bg-slate-950/70 backdrop-blur-xl">
      <nav className="flex justify-between items-center w-full px-4 sm:px-8 py-4 max-w-screen-2xl mx-auto">
        {/* Left: logo + nav */}
        <div className="flex items-center gap-6 md:gap-12">
          <Link to="/">
            <Logo size="sm" />
          </Link>
          <div className="hidden md:flex gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`font-headline tracking-tight leading-none text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-slate-950 dark:text-white font-bold border-b-2 border-slate-950 dark:border-white pb-1'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-3">
          <Link to="/checkout" className="relative hover:opacity-80 transition-opacity active:scale-95">
            <ShoppingBag className="text-slate-900 dark:text-slate-50 w-6 h-6" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-on-tertiary-container text-white text-[8px] flex items-center justify-center rounded-full font-bold">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/dashboard"
                className="w-8 h-8 rounded-full bg-on-tertiary-container flex items-center justify-center text-white text-xs font-bold hover:opacity-80 transition-opacity active:scale-95"
              >
                {user.name.charAt(0).toUpperCase()}
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-[10px] font-bold uppercase tracking-widest text-on-tertiary-container hover:underline">
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error/10 text-error text-xs font-bold hover:bg-error/20 transition-colors active:scale-95"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/auth" className="hidden md:block hover:opacity-80 transition-opacity active:scale-95">
              <User className="text-slate-900 dark:text-slate-50 w-6 h-6" />
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-1.5 rounded-lg hover:bg-surface-container-high transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant/10 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-xl px-4 py-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                isActive(link.path)
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-primary'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-outline-variant/10 mt-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-on-tertiary-container flex items-center justify-center text-white text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  {user.name}
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-sm font-semibold text-on-tertiary-container hover:bg-surface-container-high transition-colors"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-error hover:bg-error/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 rounded-xl text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
