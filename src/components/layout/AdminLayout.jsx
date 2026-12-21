import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BadgeCheck,
  BookOpen,
  ShoppingBag,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../utils/formatters';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/payments', label: 'Payments', icon: BadgeCheck, showBadge: true },
  { to: '/admin/notes', label: 'Notes', icon: BookOpen },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/settings', label: 'Architecture', icon: Settings },
];

export function AdminLayout({ title, subtitle, actions, children }) {
  const { currentUser, logout, pendingPaymentsCount } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const renderNavLinks = (onClickItem) => (
    <nav className="space-y-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end, showBadge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onClickItem}
          className={({ isActive }) =>
            `flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
              isActive
                ? 'bg-indigo-50 text-[#1E3A8A] font-semibold ring-1 ring-inset ring-indigo-600/10'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
            }`
          }
        >
          <span className="flex items-center gap-2.5">
            <Icon className="h-[17px] w-[17px] shrink-0" />
            <span>{label}</span>
          </span>
          {showBadge && pendingPaymentsCount > 0 && (
            <span className="rounded-full bg-amber-400/90 px-2 py-0.5 text-[10px] font-bold text-slate-950 tabular-nums">
              {pendingPaymentsCount}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-900/[0.06] bg-white z-30">
        <div className="h-16 px-5 flex items-center border-b border-slate-100">
          <Link to="/admin">
            <Logo subtitle="Admin Studio" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          <div>
            <p className="px-3.5 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Workspace
            </p>
            {renderNavLinks()}
          </div>

          <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-900/[0.05] p-3.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Demo Sandbox
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Approvals unlock notes locally in browser storage. No real funds are handled.
            </p>
          </div>
        </div>

        <div className="p-3.5 border-t border-slate-100 space-y-2">
          <Link
            to="/"
            className="flex h-9 w-full items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Storefront
          </Link>
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50/90 p-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-8 w-8 rounded-full bg-gradient-to-br from-[#172554] to-[#254EDB] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                {getInitials(currentUser?.name)}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-semibold text-slate-900 truncate">{currentUser?.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{currentUser?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              title="Sign out"
              aria-label="Sign out"
              className="h-8 w-8 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center shrink-0 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 lg:hidden bg-slate-950/45 backdrop-blur-[3px]"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="animate-drawer-in h-full w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
              <Logo subtitle="Admin Studio" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="h-8 w-8 rounded-full text-slate-500 hover:bg-slate-100 inline-flex items-center justify-center"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3.5 py-4">{renderNavLinks(() => setSidebarOpen(false))}</div>
            <div className="p-3.5 border-t border-slate-100 space-y-2">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View Storefront
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-rose-50 text-xs font-semibold text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Frosted Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur-xl border-b border-slate-900/[0.06] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden h-9 w-9 rounded-full border border-slate-200 bg-white inline-flex items-center justify-center text-slate-700 shrink-0"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-[19px] font-bold text-slate-950 truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-slate-500 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-semibold text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Demo
            </span>
            {actions}
          </div>
        </header>

        <main className="animate-page-in flex-1 px-4 sm:px-6 py-5 sm:py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating Glass Mobile Admin Bottom Nav */}
      <nav className="lg:hidden fixed bottom-3 inset-x-3 z-30 rounded-2xl bg-white/88 backdrop-blur-xl ring-1 ring-slate-900/[0.08] shadow-[0_10px_32px_-8px_rgba(15,23,42,0.18)] h-[60px] px-1 grid grid-cols-5 items-center">
        {NAV_ITEMS.slice(0, 5).map(({ to, label, icon: Icon, end, showBadge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10px] font-semibold transition-all duration-200 ${
                isActive ? 'text-[#254EDB] bg-indigo-50/90' : 'text-slate-500'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
            <span>{label}</span>
            {showBadge && pendingPaymentsCount > 0 && (
              <span className="absolute top-1 right-2.5 h-4 min-w-[16px] rounded-full bg-amber-500 text-[9px] font-bold text-white flex items-center justify-center px-1 tabular-nums">
                {pendingPaymentsCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
