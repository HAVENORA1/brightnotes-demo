import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Library,
  Clock,
  CreditCard,
  Download,
  User,
  Eye,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { NoteCover } from '../components/ui/NoteCover';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { formatINR, formatDate, formatDateTime, formatFileSize, getInitials } from '../utils/formatters';

const TABS = [
  { id: 'library', label: 'My Purchased Notes', short: 'Library', icon: Library },
  { id: 'pending', label: 'Pending Orders', short: 'Pending', icon: Clock },
  { id: 'payments', label: 'Payment History', short: 'Payments', icon: CreditCard },
  { id: 'downloads', label: 'Download History', short: 'Downloads', icon: Download },
  { id: 'profile', label: 'Profile', short: 'Profile', icon: User },
];

export function StudentDashboardPage() {
  const {
    currentUser,
    notes,
    orders,
    payments,
    downloadLogs,
    downloadFullPdf,
    updateProfile,
    logout,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialTab = searchParams.get('tab') || 'library';
  const [activeTab, setActiveTab] = useState(TABS.some((t) => t.id === initialTab) ? initialTab : 'library');
  const [receiptModal, setReceiptModal] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    examTarget: currentUser?.examTarget || '',
  });

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && TABS.some((item) => item.id === t)) setActiveTab(t);
  }, [searchParams]);

  useEffect(() => {
    setProfileForm({
      name: currentUser?.name || '',
      phone: currentUser?.phone || '',
      examTarget: currentUser?.examTarget || '',
    });
  }, [currentUser]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const myOrders = useMemo(
    () =>
      orders
        .filter((o) => o.studentId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [orders, currentUser]
  );

  const myPayments = useMemo(
    () =>
      payments
        .filter((p) => p.studentId === currentUser?.id)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    [payments, currentUser]
  );

  const myDownloads = useMemo(
    () =>
      downloadLogs
        .filter((d) => d.studentId === currentUser?.id)
        .sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt)),
    [downloadLogs, currentUser]
  );

  const purchasedItems = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const order of myOrders) {
      if (order.status === 'approved' && !seen.has(order.noteId)) {
        const note = notes.find((n) => n.id === order.noteId);
        if (note) {
          seen.add(order.noteId);
          list.push({ order, note });
        }
      }
    }
    return list;
  }, [myOrders, notes]);

  const pendingAndRejectedOrders = useMemo(
    () => myOrders.filter((o) => o.status === 'pending' || o.status === 'rejected'),
    [myOrders]
  );

  const pendingCount = myOrders.filter((o) => o.status === 'pending').length;
  const totalSpent = myOrders
    .filter((o) => o.status === 'approved')
    .reduce((acc, o) => acc + (Number(o.amount) || 0), 0);

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile(profileForm);
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Sleek Welcome Header */}
        <div className="rounded-[26px] bg-gradient-to-br from-slate-950 via-[#172554] to-[#1E3A8A] p-6 sm:p-7 text-white shadow-[0_14px_36px_-14px_rgba(15,23,42,0.3)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="h-13 w-13 rounded-2xl bg-white/12 ring-1 ring-white/20 text-white font-display text-lg font-bold inline-flex items-center justify-center shrink-0">
                {getInitials(currentUser?.name)}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-indigo-200">
                  Student Library
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-extrabold truncate">
                  {currentUser?.name}
                </h1>
                <p className="text-xs sm:text-[13px] text-slate-300 truncate">
                  {currentUser?.examTarget || 'BrightNotes Learner'} · {currentUser?.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {currentUser?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-amber-400 px-4 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Studio
                </Link>
              )}
              <Link
                to="/notes"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 ring-1 ring-white/20 px-4 text-xs font-semibold text-white hover:bg-white/20 transition"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Browse notes
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Unlocked notes', value: purchasedItems.length },
              { label: 'Pending review', value: pendingCount },
              { label: 'Demo spent', value: formatINR(totalSpent) },
              { label: 'Downloads', value: myDownloads.length },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl bg-white/[0.08] ring-1 ring-white/10 px-4 py-3"
              >
                <p className="text-[11px] font-medium text-slate-300">{s.label}</p>
                <p className="mt-1 font-display text-xl sm:text-2xl font-extrabold tabular-nums">
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Pill Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map(({ id, label, short, icon: Icon }) => {
            const active = activeTab === id;
            const badge = id === 'pending' && pendingCount > 0 ? pendingCount : null;
            return (
              <button
                type="button"
                key={id}
                onClick={() => switchTab(id)}
                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'bg-white text-slate-600 ring-1 ring-slate-900/[0.08] hover:text-slate-950 hover:ring-slate-900/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{short}</span>
                {badge && (
                  <span
                    className={`rounded-full px-1.5 py-0 text-[10px] font-bold tabular-nums ${
                      active ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div key={activeTab} className="mt-6 animate-page-in">
          {/* 1. My Library */}
          {activeTab === 'library' && (
            purchasedItems.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {purchasedItems.map(({ order, note }) => {
                  const dlCount = myDownloads.filter((d) => d.noteId === note.id).length;
                  return (
                    <article
                      key={note.id}
                      className="group flex flex-col rounded-[20px] surface-card p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-14px_rgba(15,23,42,0.14)]"
                    >
                      <NoteCover note={note} className="aspect-[16/9] w-full" />
                      <div className="mt-3.5 flex items-center justify-between gap-2">
                        <StatusBadge status="approved" labelOverride="Unlocked" compact />
                        <span className="text-[11px] font-medium text-slate-500">
                          {formatDate(order.updatedAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-slate-900 line-clamp-2">
                        {note.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Order: <span className="font-mono">{order.id}</span> • {note.pages} pages • {dlCount}{' '}
                        {dlCount === 1 ? 'download' : 'downloads'}
                      </p>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadFullPdf(note, false)}
                          className="flex-1 h-9 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 text-xs sm:text-[13px] font-semibold text-white hover:bg-emerald-700 transition"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadFullPdf(note, true)}
                          title="Open PDF in new tab"
                          className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Library}
                title="No unlocked study notes yet"
                description="Once the admin approves your demo payment, purchased PDF notes appear automatically right here."
                action={
                  <Link
                    to="/notes"
                    className="inline-flex h-10 items-center rounded-xl bg-[#254EDB] px-5 text-sm font-semibold text-white"
                  >
                    Explore Study Notes
                  </Link>
                }
              />
            )
          )}

          {/* 2. Pending & Rejected Orders */}
          {activeTab === 'pending' && (
            pendingAndRejectedOrders.length ? (
              <div className="space-y-3.5">
                {pendingAndRejectedOrders.map((order) => {
                  const note = notes.find((n) => n.id === order.noteId);
                  const payment = myPayments.find((p) => p.orderId === order.id);
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex gap-3.5 min-w-0">
                        {note && <NoteCover note={note} compact className="w-20 shrink-0 hidden sm:block" />}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <StatusBadge status={order.status} compact />
                            <span className="font-mono text-xs text-slate-500">{order.id}</span>
                          </div>
                          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                            {note?.title || 'Study Note'}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            Amount: <strong className="text-slate-800">{formatINR(order.amount)}</strong> • TXN:{' '}
                            <span className="font-mono">{payment?.transactionId || '—'}</span> •{' '}
                            {formatDateTime(order.createdAt)}
                          </p>
                          {order.status === 'rejected' && payment?.rejectionReason && (
                            <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                              <span>
                                <strong>Reason:</strong> {payment.rejectionReason}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {payment?.screenshotUrl && (
                          <button
                            type="button"
                            onClick={() => setReceiptModal({ payment, note })}
                            className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                          >
                            <Eye className="h-3.5 w-3.5" /> Receipt
                          </button>
                        )}
                        {order.status === 'rejected' && note && (
                          <Link
                            to={`/checkout/${note.id}`}
                            className="h-9 px-3.5 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 inline-flex items-center gap-1.5"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Resubmit
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="All caught up!"
                description="You have no pending verification requests or rejected orders."
              />
            )
          )}

          {/* 3. Payment History */}
          {activeTab === 'payments' && (
            myPayments.length ? (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left hidden md:table">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Order / TXN</th>
                        <th className="px-4 py-3">Study Note</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Proof</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {myPayments.map((p) => {
                        const note = notes.find((n) => n.id === p.noteId);
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3.5">
                              <p className="font-mono text-xs font-bold text-slate-900">{p.orderId}</p>
                              <p className="font-mono text-[11px] text-slate-500">{p.transactionId}</p>
                            </td>
                            <td className="px-4 py-3.5 font-medium text-slate-800 max-w-xs truncate">
                              {note?.title || 'Deleted Note'}
                            </td>
                            <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                              {formatINR(p.amount)}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                              {formatDate(p.submittedAt)}
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={p.status} compact />
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setReceiptModal({ payment: p, note })}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                <Eye className="h-3.5 w-3.5" /> View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {myPayments.map((p) => {
                    const note = notes.find((n) => n.id === p.noteId);
                    return (
                      <div key={p.id} className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900">{p.orderId}</span>
                          <StatusBadge status={p.status} compact />
                        </div>
                        <p className="text-sm font-semibold text-slate-900">{note?.title || 'Study Note'}</p>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-bold text-slate-800 tabular-nums">{formatINR(p.amount)}</span>
                          <span>{formatDate(p.submittedAt)}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-mono text-[11px] text-slate-500 truncate max-w-[65%]">
                            {p.transactionId}
                          </span>
                          <button
                            type="button"
                            onClick={() => setReceiptModal({ payment: p, note })}
                            className="text-xs font-bold text-[#254EDB]"
                          >
                            View Receipt
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <EmptyState
                icon={CreditCard}
                title="No payments submitted yet"
                description="Your demo checkout history and receipts will appear here."
              />
            )
          )}

          {/* 4. Download History */}
          {activeTab === 'downloads' && (
            myDownloads.length ? (
              <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-sm">
                {myDownloads.map((log) => {
                  const note = notes.find((n) => n.id === log.noteId);
                  return (
                    <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{log.noteTitle}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Downloaded {formatDateTime(log.downloadedAt)} • Ed. {log.fileVersion} •{' '}
                          {formatFileSize(log.fileSizeBytes)}
                        </p>
                      </div>
                      {note && (
                        <button
                          type="button"
                          onClick={() => downloadFullPdf(note, false)}
                          className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                        >
                          <Download className="h-3.5 w-3.5" /> Download Again
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Download}
                title="No downloads logged yet"
                description="Download any unlocked note from My Library and it will be recorded here."
              />
            )
          )}

          {/* 5. Profile Information */}
          {activeTab === 'profile' && (
            <div className="max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Profile Information
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Keep your WhatsApp contact up to date for payment verification notes.
              </p>

              <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Email (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    value={currentUser?.email || ''}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-500 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">WhatsApp / Phone</label>
                  <input
                    type="tel"
                    required
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Class / Target Exam</label>
                  <input
                    type="text"
                    value={profileForm.examTarget}
                    onChange={(e) => setProfileForm({ ...profileForm, examTarget: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-[#254EDB] text-sm font-bold text-white hover:bg-[#1D3DB5] transition"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    className="h-10 px-4 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100 inline-flex items-center gap-1.5"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Lightbox */}
      <Modal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title="Submitted Payment Proof (Demo)"
        subtitle={receiptModal ? `${receiptModal.payment.orderId} • ${receiptModal.payment.transactionId}` : ''}
        size="sm"
      >
        {receiptModal && (
          <div className="space-y-3 text-center">
            <img
              src={receiptModal.payment.screenshotUrl}
              alt="Payment receipt"
              className="mx-auto max-h-[60vh] w-auto rounded-xl border border-slate-200 shadow-sm"
            />
            <div className="text-xs text-slate-600">
              <StatusBadge status={receiptModal.payment.status} compact />
            </div>
          </div>
        )}
      </Modal>
    </StudentLayout>
  );
}
