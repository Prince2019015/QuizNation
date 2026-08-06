import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  Coins,
  Home,
  Gift,
  CheckCircle2,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/rewards', label: 'Rewards', icon: Gift },
    { to: '/completed', label: 'Completed', icon: CheckCircle2 },
    { to: '/profile', label: 'Profile', icon: UserIcon },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ];

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover shadow-lg shadow-primary/30">
            <GraduationCap size={20} className="text-white" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-extrabold tracking-tight text-text">
              QuizNation
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
              Watch &amp; Earn
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted hover:bg-surface-2 hover:text-text'
                }`
              }
            >
              <l.icon size={16} />
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user && (
            <Link
              to="/rewards"
              className="inline-flex items-center gap-1.5 rounded-full border border-coin/30 bg-coin/10 px-3 py-1.5 text-sm font-bold text-coin transition-colors hover:bg-coin/20"
            >
              <Coins size={16} className="fill-coin/30" />
              {user.coins.toLocaleString()}
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-muted transition-colors hover:border-error/40 hover:text-error"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 md:hidden">
          {user && (
            <Link
              to="/rewards"
              className="inline-flex items-center gap-1 rounded-full border border-coin/30 bg-coin/10 px-2.5 py-1 text-xs font-bold text-coin"
            >
              <Coins size={13} className="fill-coin/30" />
              {user.coins.toLocaleString()}
            </Link>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text"
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="animate-fade-in border-t border-border bg-bg px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted hover:bg-surface-2 hover:text-text'
                  }`
                }
              >
                <l.icon size={18} />
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                handleLogout();
              }}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-error hover:bg-error/10"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
