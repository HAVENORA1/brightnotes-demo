import React, { useMemo, useState } from 'react';
import { Search, Users, Mail, Phone, GraduationCap, Eye } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDate, getInitials } from '../../utils/formatters';

export function AdminStudentsPage() {
  const { students, orders, notes, downloadLogs } = useApp();
  const [query, setQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const enriched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .map((s) => {
        const stuOrders = orders.filter((o) => o.studentId === s.id);
        const approved = stuOrders.filter((o) => o.status === 'approved');
        const pending = stuOrders.filter((o) => o.status === 'pending');
        const spent = approved.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
        const downloads = downloadLogs.filter((d) => d.studentId === s.id).length;
        return {
          ...s,
          orders: stuOrders,
          approvedCount: approved.length,
          pendingCount: pending.length,
          spent,
          downloads,
        };
      })
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.phone || '').toLowerCase().includes(q) ||
          (s.examTarget || '').toLowerCase().includes(q)
        );
      });
  }, [students, orders, downloadLogs, query]);

  return (
    <AdminLayout
      title="Student Management"
      subtitle="Registered learners and their purchase, pending, and download history"
    >
      <div className="rounded-[22px] surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, phone, exam..."
            className="h-10 w-full rounded-full border border-slate-200/90 bg-slate-50/80 pl-10 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {enriched.length} registered {enriched.length === 1 ? 'student' : 'students'}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {enriched.length ? (
          enriched.map((s) => (
            <article key={s.id} className="rounded-[22px] surface-card p-5 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,23,42,0.12)]">
              <div className="flex items-start gap-3">
                <span className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-100 text-[#1E3A8A] font-display font-extrabold text-sm inline-flex items-center justify-center shrink-0">
                  {getInitials(s.name)}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-slate-900 truncate">{s.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                    <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    {s.examTarget || 'Student'}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2 truncate">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  {s.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  {s.phone}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
                <div>
                  <p className="font-display text-lg font-extrabold text-emerald-700 tabular-nums">
                    {s.approvedCount}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-500">Unlocked</p>
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold text-amber-600 tabular-nums">
                    {s.pendingCount}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-500">Pending</p>
                </div>
                <div>
                  <p className="font-display text-base font-extrabold text-slate-900 tabular-nums pt-0.5">
                    {formatINR(s.spent)}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-500">Spent</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-slate-400">Joined {formatDate(s.createdAt)}</span>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(s)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 font-semibold text-[#254EDB] hover:bg-indigo-50 transition"
                >
                  <Eye className="h-3.5 w-3.5" /> View Purchases
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="sm:col-span-2 xl:col-span-3">
            <EmptyState
              icon={Users}
              title="No students found"
              description="Try another search term."
            />
          </div>
        )}
      </div>

      {/* Student Purchase Drawer / Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || 'Student Purchases'}
        subtitle={selectedStudent ? `${selectedStudent.email} • ${selectedStudent.phone}` : ''}
        size="md"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                  {selectedStudent.orders.length}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">Orders</p>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                <p className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
                  {selectedStudent.approvedCount}
                </p>
                <p className="text-[11px] font-semibold text-emerald-700">Unlocked</p>
              </div>
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3">
                <p className="font-display text-xl font-extrabold text-[#1E3A8A] tabular-nums">
                  {selectedStudent.downloads}
                </p>
                <p className="text-[11px] font-semibold text-[#1E3A8A]">Downloads</p>
              </div>
            </div>

            {selectedStudent.orders.length ? (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {selectedStudent.orders.map((o) => {
                  const note = notes.find((n) => n.id === o.noteId);
                  return (
                    <div key={o.id} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {note?.title || 'Study Note'}
                        </p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono">{o.id}</span> • {formatDate(o.createdAt)} •{' '}
                          {formatINR(o.amount)}
                        </p>
                      </div>
                      <StatusBadge status={o.status} compact />
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-6">
                No orders placed by this student yet.
              </p>
            )}
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
