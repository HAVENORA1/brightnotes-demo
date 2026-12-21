import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  RevenueBarChart,
  PaymentDonutChart,
  SubjectRevenueChart,
} from '../../components/charts/DashboardCharts';
import { useApp } from '../../context/AppContext';
import { formatINR, formatRelativeDate } from '../../utils/formatters';

export function AdminOverviewPage() {
  const { students, notes, orders, payments, users } = useApp();

  const stats = useMemo(() => {
    const approved = payments.filter((p) => p.status === 'approved');
    const pending = payments.filter((p) => p.status === 'pending');
    const rejected = payments.filter((p) => p.status === 'rejected');
    const revenue = approved.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return {
      totalStudents: students.length,
      totalNotes: notes.length,
      totalOrders: orders.length,
      pendingCount: pending.length,
      approvedCount: approved.length,
      rejectedCount: rejected.length,
      revenue,
    };
  }, [students, notes, orders, payments]);

  const dailyRevenue = useMemo(() => {
    const buckets = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
      const matching = payments.filter(
        (p) => p.status === 'approved' && (p.submittedAt || '').slice(0, 10) === key
      );
      buckets.push({
        label,
        revenue: matching.reduce((s, p) => s + (Number(p.amount) || 0), 0),
        count: matching.length,
      });
    }
    return buckets;
  }, [payments]);

  const subjectRevenue = useMemo(() => {
    const map = new Map();
    for (const p of payments) {
      if (p.status !== 'approved') continue;
      const note = notes.find((n) => n.id === p.noteId);
      const subj = note?.subject || 'Other';
      const cur = map.get(subj) || { subject: subj, revenue: 0, count: 0 };
      cur.revenue += Number(p.amount) || 0;
      cur.count += 1;
      map.set(subj, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [payments, notes]);

  const pendingQueue = useMemo(
    () =>
      payments
        .filter((p) => p.status === 'pending')
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .slice(0, 5),
    [payments]
  );

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 6),
    [orders]
  );

  const secondaryKpis = [
    {
      label: 'Pending review',
      value: stats.pendingCount,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
      link: '/admin/payments?status=pending',
    },
    {
      label: 'Approved',
      value: stats.approvedCount,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Rejected',
      value: stats.rejectedCount,
      icon: XCircle,
      tone: 'bg-rose-50 text-rose-700',
    },
    {
      label: 'Total orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Students',
      value: stats.totalStudents,
      icon: Users,
      tone: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active notes',
      value: stats.totalNotes,
      icon: BookOpen,
      tone: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <AdminLayout
      title="Overview"
      subtitle="Revenue, students, notes, and demo payment queue at a glance"
      actions={
        <Link
          to="/admin/payments?status=pending"
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-slate-950 px-4 text-xs font-semibold text-white hover:bg-[#254EDB] transition"
        >
          Review queue
          {stats.pendingCount > 0 && (
            <span className="rounded-full bg-amber-400 px-1.5 py-0 text-[10px] font-bold text-slate-950 tabular-nums">
              {stats.pendingCount}
            </span>
          )}
        </Link>
      }
    >
      {/* Spacious Modern KPI Grid (Revenue highlight + 6 balanced cards) */}
      <div className="grid gap-3.5 grid-cols-2 md:grid-cols-4">
        <div className="col-span-2 rounded-[22px] bg-gradient-to-br from-slate-950 via-[#172554] to-[#1E3A8A] p-5 text-white shadow-[0_12px_32px_-12px_rgba(15,23,42,0.3)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-indigo-200">Total Revenue (Demo)</span>
            <span className="h-9 w-9 rounded-xl bg-white/12 ring-1 ring-white/15 inline-flex items-center justify-center">
              <IndianRupee className="h-4 w-4 text-white" />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight">
              {formatINR(stats.revenue)}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Across {stats.approvedCount} verified demo orders
            </p>
          </div>
        </div>

        {secondaryKpis.map(({ label, value, icon: Icon, tone, link }) => {
          const card = (
            <div className="h-full rounded-[20px] surface-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(15,23,42,0.12)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <span className={`h-8 w-8 rounded-xl inline-flex items-center justify-center shrink-0 ${tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl sm:text-[26px] font-extrabold text-slate-950 tabular-nums">
                {value}
              </p>
            </div>
          );
          return link ? (
            <Link key={label} to={link} className="block">
              {card}
            </Link>
          ) : (
            <div key={label}>{card}</div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[22px] surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="font-display text-[15px] font-bold text-slate-950">
                7-day revenue
              </h2>
              <p className="text-xs text-slate-400">Approved demo submissions (INR)</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600">
              Demo
            </span>
          </div>
          <RevenueBarChart data={dailyRevenue} />
        </div>

        <div className="lg:col-span-5 rounded-[22px] surface-card p-5 sm:p-6">
          <h2 className="font-display text-[15px] font-bold text-slate-950">
            Payment status
          </h2>
          <p className="text-xs text-slate-400 mb-5">Across all submitted orders</p>
          <PaymentDonutChart
            approved={stats.approvedCount}
            pending={stats.pendingCount}
            rejected={stats.rejectedCount}
          />
        </div>
      </div>

      {/* Lower Row */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-[22px] surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[15px] font-bold text-slate-950">
                Pending verification
              </h2>
              <p className="text-xs text-slate-400">
                Inspect proof and approve to unlock notes
              </p>
            </div>
            <Link
              to="/admin/payments?status=pending"
              className="text-xs font-semibold text-[#254EDB] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {pendingQueue.length ? (
            <div className="divide-y divide-slate-100">
              {pendingQueue.map((p) => {
                const student = users.find((u) => u.id === p.studentId);
                const note = notes.find((n) => n.id === p.noteId);
                return (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-slate-900 truncate">
                        {student?.name || 'Student'}{' '}
                        <span className="font-normal text-slate-400">· {formatINR(p.amount)}</span>
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {note?.title || 'Study Note'} ·{' '}
                        <span className="font-mono text-slate-400">{p.transactionId}</span>
                      </p>
                    </div>
                    <Link
                      to={`/admin/payments?status=pending&focus=${p.id}`}
                      className="h-8 px-3 rounded-full bg-amber-50 ring-1 ring-inset ring-amber-500/20 text-xs font-semibold text-amber-900 hover:bg-amber-100 inline-flex items-center gap-1 shrink-0 transition"
                    >
                      <Eye className="h-3.5 w-3.5" /> Review
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-emerald-50/70 ring-1 ring-inset ring-emerald-500/15 p-5 text-center text-sm text-emerald-800 font-medium">
              All caught up — zero pending payments right now.
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-[22px] surface-card p-5 sm:p-6">
          <h2 className="font-display text-[15px] font-bold text-slate-950">
            Revenue by subject
          </h2>
          <p className="text-xs text-slate-400 mb-4">Top performing categories (demo)</p>
          <SubjectRevenueChart items={subjectRevenue} />
        </section>
      </div>

      {/* Recent Orders */}
      <section className="mt-6 rounded-[22px] surface-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-2 border-b border-slate-100">
          <h2 className="font-display text-[15px] font-bold text-slate-950">Recent orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-[#254EDB] hover:underline">
            All orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 sm:px-6 py-3">Order</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Note</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 sm:px-6 py-3 text-right">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((o) => {
                const student = users.find((u) => u.id === o.studentId);
                const note = notes.find((n) => n.id === o.noteId);
                return (
                  <tr key={o.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 sm:px-6 py-3.5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {o.id}
                    </td>
                    <td className="px-4 py-3.5 text-xs sm:text-[13px] font-medium text-slate-900 whitespace-nowrap">
                      {student?.name || 'Student'}
                    </td>
                    <td className="px-4 py-3.5 text-xs sm:text-[13px] text-slate-500 max-w-xs truncate">
                      {note?.title || 'Note'}
                    </td>
                    <td className="px-4 py-3.5 text-xs sm:text-[13px] font-bold text-slate-950 tabular-nums whitespace-nowrap">
                      {formatINR(o.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={o.status} compact />
                    </td>
                    <td className="px-5 sm:px-6 py-3.5 text-right text-xs text-slate-400 whitespace-nowrap">
                      {formatRelativeDate(o.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}
