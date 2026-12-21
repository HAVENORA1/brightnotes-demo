import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Home,
  BookOpen,
  Library,
  ShieldCheck,
  LogOut,
  User,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../utils/formatters';

export function StudentLayout({ children }) {
  const { currentUser, logout, pendingPaymentsCount } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/notes?q=${encodeURIComponent(q)}` : '/notes');
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-200 ${
      isActive
        ? 'bg-slate-900 text-white shadow-sm'
        : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
      {/* Subtle honest demo strip */}
      <div className="bg-slate-950 text-slate-300 px-3 py-1.5 text-center">
        <p className="text-[11px] font-medium leading-snug inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
          <span className="inline-flex items-center gap-1.5 text-white font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Demo Preview
          </span>
          <span className="text-slate-500 hidden sm:inline">·</span>
          <span>Simulated payments &amp; browser storage only (no real money)</span>
          <Link
            to="/login"
            className="text-indigo-300 hover:text-white underline underline-offset-2 font-medium transition whitespace-nowrap"
          >
            Demo logins
          </Link>
        </p>
      </div>

      {/* Main sticky frosted navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-900/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" aria-label="BrightNotes Home">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-slate-100/70 p-1 ring-1 ring-slate-900/[0.04]">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/notes" className={navLinkClass}>
              Catalog
            </NavLink>
            <Link
              to="/#how-it-works"
              className="inline-flex items-center rounded-full px-3.5 py-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 transition-all duration-200"
            >
              How it works
            </Link>
            {currentUser?.role === 'student' && (
              <NavLink to="/student" className={navLinkClass}>
                Library
              </NavLink>
            )}
            {currentUser?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
                {pendingPaymentsCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-amber-400 px-1.5 py-0 text-[10px] font-bold text-slate-950 tabular-nums">
                    {pendingPaymentsCount}
                  </span>
                )}
              </NavLink>
            )}
          </nav>

          {/* Compact Desktop Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-[260px] relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes..."
              className="h-9 w-full rounded-full border border-slate-200/80 bg-slate-50/90 pl-9 pr-3.5 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200"
            />
          </form>

          {/* Auth Controls */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {currentUser ? (
              <>
                <Link
                  to={currentUser.role === 'admin' ? '/admin' : '/student'}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/80 bg-white pl-1 pr-3.5 text-[13px] font-medium text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
                >
                  <span className="h-7 w-7 rounded-full bg-gradient-to-br from-[#1E3A8A] to-[#254EDB] text-white text-[11px] font-bold inline-flex items-center justify-center">
                    {getInitials(currentUser.name)}
                  </span>
                  <span className="max-w-[100px] truncate">{currentUser.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="h-9 w-9 rounded-full border border-slate-200/80 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 inline-flex items-center justify-center transition-all duration-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-all duration-200"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-9 items-center rounded-full bg-slate-950 px-4 text-[13px] font-semibold text-white hover:bg-slate-800 transition-all duration-200 shadow-sm"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden h-9 w-9 rounded-full border border-slate-200/80 bg-white inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 transition shrink-0"
          >
            {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="animate-dropdown-in lg:hidden border-t border-slate-900/[0.06] bg-white/95 backdrop-blur-xl px-4 py-4 space-y-3 shadow-xl">
            <form onSubmit={handleSearch} className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search physics, chemistry, DSA..."
                className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </form>
            <div className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <Home className="h-4 w-4" /> Home
              </NavLink>
              <NavLink
                to="/notes"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <BookOpen className="h-4 w-4" /> Browse All Notes
              </NavLink>
              <Link
                to={currentUser?.role === 'admin' ? '/admin' : '/student'}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                {currentUser?.role === 'admin' ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#254EDB]" /> Admin Dashboard
                  </>
                ) : (
                  <>
                    <Library className="h-4 w-4" /> My Library
                  </>
                )}
              </Link>
              <Link
                to="/login?role=admin"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
              >
                <ShieldCheck className="h-4 w-4" /> Teacher / Admin Login
              </Link>
            </div>
            <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                    navigate('/');
                  }}
                  className="w-full h-10 rounded-full border border-rose-200 bg-rose-50 text-sm font-semibold text-rose-700 inline-flex items-center justify-center gap-2"
                >
                  <LogOut className="h-4 w-4" /> Sign out ({currentUser.name.split(' ')[0]})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 h-10 rounded-full border border-slate-200 text-sm font-medium text-slate-700 inline-flex items-center justify-center hover:bg-slate-50"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 h-10 rounded-full bg-slate-950 text-sm font-semibold text-white inline-flex items-center justify-center"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-0 animate-page-in">{children}</main>

      {/* Clean Modern Footer */}
      <footer className="border-t border-slate-900/[0.06] bg-white mt-16 pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo subtitle="Paid Notes Portal" />
            <p className="mt-3 text-[13px] text-slate-500 max-w-sm leading-relaxed">
              A clean digital study notes storefront and payment verification workspace designed for independent educators.
            </p>
            <p className="mt-3 text-[11px] text-slate-400">
              Interactive browser demo · Ready for Cloudflare D1, R2 &amp; Razorpay
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-400 mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-[13px] text-slate-600">
              <li><Link to="/" className="hover:text-slate-950 transition">Home</Link></li>
              <li><Link to="/notes" className="hover:text-slate-950 transition">All Study Notes</Link></li>
              <li><Link to="/student" className="hover:text-slate-950 transition">Student Library</Link></li>
              <li><Link to="/admin" className="hover:text-slate-950 transition">Admin Studio</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-400 mb-3">
              Demo Credentials
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/90 ring-1 ring-slate-900/[0.05] px-3.5 py-2.5">
                <span className="font-semibold text-slate-700">Admin</span>
                <span className="font-mono text-slate-500">admin@demo.com · Demo12345</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/90 ring-1 ring-slate-900/[0.05] px-3.5 py-2.5">
                <span className="font-semibold text-slate-700">Student</span>
                <span className="font-mono text-slate-500">student@demo.com · Demo12345</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-[11px] text-slate-400 px-4">
          © 2026 BrightNotes Demo · Prototype only — no live payment gateway active.
        </div>
      </footer>

      {/* Floating Glass Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl bg-white/88 backdrop-blur-xl ring-1 ring-slate-900/[0.08] shadow-[0_10px_32px_-8px_rgba(15,23,42,0.18)] px-1.5 h-[60px] grid grid-cols-4 items-center">
        {[
          { to: '/', label: 'Home', Icon: Home, end: true },
          { to: '/notes', label: 'Notes', Icon: BookOpen },
          { to: '/student', label: 'Library', Icon: Library },
        ].map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10.5px] font-semibold transition-all duration-200 ${
                isActive ? 'text-[#254EDB] bg-indigo-50/90' : 'text-slate-500'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
            <span>{label}</span>
          </NavLink>
        ))}
        <NavLink
          to={currentUser?.role === 'admin' ? '/admin' : '/login'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10.5px] font-semibold relative transition-all duration-200 ${
              isActive ? 'text-[#254EDB] bg-indigo-50/90' : 'text-slate-500'
            }`
          }
        >
          {currentUser?.role === 'admin' ? (
            <>
              <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={2.1} />
              <span>Admin</span>
              {pendingPaymentsCount > 0 && (
                <span className="absolute top-1 right-3 h-4 min-w-[16px] rounded-full bg-amber-500 text-[9px] font-bold text-white flex items-center justify-center px-1 tabular-nums">
                  {pendingPaymentsCount}
                </span>
              )}
            </>
          ) : (
            <>
              <User className="h-[18px] w-[18px]" strokeWidth={2.1} />
              <span>{currentUser ? 'Account' : 'Login'}</span>
            </>
          )}
        </NavLink>
      </nav>
    </div>
  );
}
