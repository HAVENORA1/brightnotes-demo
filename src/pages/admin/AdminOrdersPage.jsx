import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { SUBJECTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDateTime, exportToCsv } from '../../utils/formatters';

export function AdminOrdersPage() {
  const { orders, payments, users, notes, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [subject, setSubject] = useState('All');

  const enriched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((o) => {
        const student = users.find((u) => u.id === o.studentId);
        const note = notes.find((n) => n.id === o.noteId);
        const payment = payments.find((p) => p.orderId === o.id);
        return { ...o, student, note, payment };
      })
      .filter((row) => {
        if (status !== 'all' && row.status !== status) return false;
        if (subject !== 'All' && row.note?.subject !== subject) return false;
        if (!q) return true;
        return (
          row.id.toLowerCase().includes(q) ||
          (row.student?.name || '').toLowerCase().includes(q) ||
          (row.student?.email || '').toLowerCase().includes(q) ||
          (row.note?.title || '').toLowerCase().includes(q) ||
          (row.payment?.transactionId || '').toLowerCase().includes(q)
        );
      });
  }, [orders, payments, users, notes, query, status, subject]);

  const handleExportCsv = () => {
    exportToCsv(
      `brightnotes-demo-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Student', 'Email', 'Product', 'Subject', 'Amount (INR)', 'Status', 'TXN ID', 'Date'],
      enriched.map((r) => [
        r.id,
        r.student?.name || '',
        r.student?.email || '',
        r.note?.title || '',
        r.note?.subject || '',
        r.amount,
        r.status,
        r.payment?.transactionId || '',
        formatDateTime(r.createdAt),
      ])
    );
    showToast('Orders exported to CSV.', 'success');
  };

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Search, filter, and export every student order across your store"
      actions={
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      }
    >
      <div className="rounded-[22px] surface-card p-4 grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID, student, product, TXN..."
            className="h-10 w-full rounded-full border border-slate-200/90 bg-slate-50/80 pl-10 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="md:col-span-3 h-10 rounded-full border border-slate-200/90 bg-slate-50/80 px-4 text-sm font-medium text-slate-700"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="md:col-span-3 h-10 rounded-full border border-slate-200/90 bg-slate-50/80 px-4 text-sm font-medium text-slate-700"
        >
          <option value="All">All Subjects</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="mt-5 rounded-[22px] surface-card overflow-hidden">
        {enriched.length ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enriched.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                        {r.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{r.student?.name || 'Student'}</p>
                        <p className="text-[11px] text-slate-400">{r.student?.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800 max-w-xs truncate">
                          {r.note?.title || 'Deleted Note'}
                        </p>
                        <p className="text-[11px] text-slate-400">{r.note?.subject}</p>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatINR(r.amount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={r.status} compact />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(r.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {r.payment && (
                          <Link
                            to={`/admin/payments?focus=${r.payment.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {enriched.map((r) => (
                <div key={r.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">{r.id}</span>
                    <StatusBadge status={r.status} compact />
                  </div>
                  <p className="text-sm font-bold text-slate-900">{r.note?.title || 'Note'}</p>
                  <p className="text-xs text-slate-600">{r.student?.name || 'Student'}</p>
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="font-bold text-slate-900 tabular-nums">{formatINR(r.amount)}</span>
                    <span className="text-slate-400">{formatDateTime(r.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={ShoppingBag}
              title="No matching orders"
              description="Try clearing your search or status filter."
            />
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
