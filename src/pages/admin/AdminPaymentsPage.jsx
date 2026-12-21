import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Phone,
  Mail,
  FlaskConical,
  Image as ImageIcon,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDateTime } from '../../utils/formatters';

export function AdminPaymentsPage() {
  const { payments, users, notes, approvePayment, rejectPayment } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [query, setQuery] = useState('');

  const [screenshotModal, setScreenshotModal] = useState(null);
  const [detailsModal, setDetailsModal] = useState(null);
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const s = searchParams.get('status');
    if (s) setStatusFilter(s);
    const focus = searchParams.get('focus');
    if (focus) {
      const target = payments.find((p) => p.id === focus);
      if (target) setDetailsModal(target);
    }
  }, [searchParams, payments]);

  const counts = useMemo(
    () => ({
      all: payments.length,
      pending: payments.filter((p) => p.status === 'pending').length,
      approved: payments.filter((p) => p.status === 'approved').length,
      rejected: payments.filter((p) => p.status === 'rejected').length,
    }),
    [payments]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...payments]
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      .filter((p) => {
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        if (!q) return true;
        const student = users.find((u) => u.id === p.studentId);
        const note = notes.find((n) => n.id === p.noteId);
        return (
          p.orderId.toLowerCase().includes(q) ||
          p.transactionId.toLowerCase().includes(q) ||
          (p.contactEmail || '').toLowerCase().includes(q) ||
          (p.contactPhone || '').toLowerCase().includes(q) ||
          (student?.name || '').toLowerCase().includes(q) ||
          (note?.title || '').toLowerCase().includes(q)
        );
      });
  }, [payments, statusFilter, query, users, notes]);

  const changeFilter = (key) => {
    setStatusFilter(key);
    setSearchParams(key === 'all' ? {} : { status: key });
  };

  const openRejectModal = (payment) => {
    setRejectReason('Transaction ID did not match or screenshot was unclear. Please resubmit.');
    setRejectTarget(payment);
  };

  const confirmReject = () => {
    if (!rejectTarget) return;
    rejectPayment(rejectTarget.id, rejectReason);
    setRejectTarget(null);
    setDetailsModal(null);
  };

  return (
    <AdminLayout
      title="Payment Verification"
      subtitle="Review student-submitted demo receipts & transaction IDs to approve or reject access"
    >
      {/* Filters & Search */}
      <div className="rounded-[22px] surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { key: 'all', label: 'All', count: counts.all },
            { key: 'pending', label: 'Pending', count: counts.pending },
            { key: 'approved', label: 'Approved', count: counts.approved },
            { key: 'rejected', label: 'Rejected', count: counts.rejected },
          ].map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => changeFilter(tab.key)}
              className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-200 ${
                statusFilter === tab.key
                  ? 'bg-slate-950 text-white shadow-xs'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-950'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0 text-[10px] tabular-nums ${
                  statusFilter === tab.key ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student, order, TXN ID..."
            className="h-9 w-full rounded-full border border-slate-200/90 bg-slate-50/80 pl-9 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
          />
        </div>
      </div>

      {/* Submission Cards */}
      <div className="mt-5 space-y-4">
        {filtered.length ? (
          filtered.map((p) => {
            const student = users.find((u) => u.id === p.studentId);
            const note = notes.find((n) => n.id === p.noteId);
            return (
              <article
                key={p.id}
                className={`rounded-[22px] surface-card p-4 sm:p-5 transition-all duration-200 hover:shadow-[0_14px_32px_-16px_rgba(15,23,42,0.12)] ${
                  p.status === 'pending' ? 'ring-1 ring-amber-400/35' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Screenshot Thumbnail */}
                  <button
                    type="button"
                    onClick={() => setScreenshotModal(p)}
                    className="group relative w-full md:w-28 h-40 md:h-36 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0"
                  >
                    {p.screenshotUrl ? (
                      <img
                        src={p.screenshotUrl}
                        alt={`Payment proof for ${p.orderId}`}
                        className="h-full w-full object-cover group-hover:scale-105 transition"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 py-1 text-[10px] font-bold text-white inline-flex items-center justify-center gap-1">
                      <Eye className="h-3 w-3" /> View Proof
                    </span>
                  </button>

                  {/* Payment Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={p.status} compact />
                          <span className="font-mono text-xs font-bold text-slate-700">{p.orderId}</span>
                          <span className="text-[11px] text-slate-400">
                            • {formatDateTime(p.submittedAt)}
                          </span>
                        </div>
                        <span className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                          {formatINR(p.amount)}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                        {student?.name || 'Student'}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {p.contactEmail || student?.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {p.contactPhone || student?.phone}
                        </span>
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                        <div>
                          <span className="text-slate-400 font-semibold block">Study Note</span>
                          <span className="font-semibold text-slate-800">{note?.title || 'Deleted Note'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold block">Demo Transaction ID</span>
                          <span className="font-mono font-bold text-[#254EDB] break-all">
                            {p.transactionId}
                          </span>
                        </div>
                      </div>

                      {p.status === 'rejected' && p.rejectionReason && (
                        <p className="mt-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
                          <strong>Rejection reason:</strong> {p.rejectionReason}
                        </p>
                      )}
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setScreenshotModal(p)}
                        className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                      >
                        <ImageIcon className="h-3.5 w-3.5" /> View Screenshot
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailsModal(p)}
                        className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                      >
                        <FileText className="h-3.5 w-3.5" /> Order Details
                      </button>

                      {p.status === 'pending' && (
                        <div className="flex items-center gap-2 sm:ml-auto">
                          <button
                            type="button"
                            onClick={() => openRejectModal(p)}
                            className="h-9 px-3.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100 inline-flex items-center gap-1.5 transition"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => setApproveTarget(p)}
                            className="h-9 px-4 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 shadow-sm transition"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Unlock
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <EmptyState
            icon={CheckCircle2}
            title="No payment submissions match"
            description="Switch status filters or clear your search query to see other submissions."
          />
        )}
      </div>

      {/* Screenshot Lightbox Modal */}
      <Modal
        open={Boolean(screenshotModal)}
        onClose={() => setScreenshotModal(null)}
        title="Payment Screenshot Proof"
        subtitle={screenshotModal ? `${screenshotModal.orderId} • TXN: ${screenshotModal.transactionId}` : ''}
        size="md"
        footer={
          screenshotModal?.status === 'pending' && (
            <>
              <button
                type="button"
                onClick={() => {
                  const target = screenshotModal;
                  setScreenshotModal(null);
                  openRejectModal(target);
                }}
                className="h-10 px-4 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                Reject Payment
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = screenshotModal;
                  setScreenshotModal(null);
                  setApproveTarget(target);
                }}
                className="h-10 px-4 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Approve &amp; Unlock Note
              </button>
            </>
          )
        }
      >
        {screenshotModal && (
          <div className="space-y-3 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-800">
              <FlaskConical className="h-3.5 w-3.5" /> Demo Verification Preview
            </div>
            <img
              src={screenshotModal.screenshotUrl}
              alt="Student submitted payment screenshot"
              className="mx-auto max-h-[58vh] w-auto rounded-2xl border border-slate-200 shadow-sm bg-white"
            />
            <p className="text-xs text-slate-500">
              File: {screenshotModal.screenshotFileName || 'screenshot'} • Amount: {formatINR(screenshotModal.amount)}
            </p>
          </div>
        )}
      </Modal>

      {/* Order Details Modal */}
      <Modal
        open={Boolean(detailsModal)}
        onClose={() => setDetailsModal(null)}
        title="Order & Payment Details"
        subtitle={detailsModal?.orderId}
        size="md"
        footer={
          detailsModal?.status === 'pending' ? (
            <>
              <button
                type="button"
                onClick={() => openRejectModal(detailsModal)}
                className="h-10 px-4 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  approvePayment(detailsModal.id);
                  setDetailsModal(null);
                }}
                className="h-10 px-4 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Approve &amp; Unlock
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setDetailsModal(null)}
              className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              Close
            </button>
          )
        }
      >
        {detailsModal && (() => {
          const stu = users.find((u) => u.id === detailsModal.studentId);
          const note = notes.find((n) => n.id === detailsModal.noteId);
          return (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <StatusBadge status={detailsModal.status} />
                <span className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                  {formatINR(detailsModal.amount)}
                </span>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs">
                <div>
                  <dt className="text-slate-400 font-semibold">Student</dt>
                  <dd className="font-bold text-slate-900 mt-0.5">{stu?.name || 'Student'}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">WhatsApp / Phone</dt>
                  <dd className="font-semibold text-slate-800 mt-0.5">{detailsModal.contactPhone}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">Email</dt>
                  <dd className="font-semibold text-slate-800 mt-0.5 break-all">{detailsModal.contactEmail}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">Demo Transaction ID</dt>
                  <dd className="font-mono font-bold text-[#254EDB] mt-0.5 break-all">
                    {detailsModal.transactionId}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-400 font-semibold">Purchased Study Note</dt>
                  <dd className="font-bold text-slate-900 mt-0.5">{note?.title || 'Note'}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">Submitted</dt>
                  <dd className="text-slate-700 mt-0.5">{formatDateTime(detailsModal.submittedAt)}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">Verified</dt>
                  <dd className="text-slate-700 mt-0.5">
                    {detailsModal.verifiedAt ? formatDateTime(detailsModal.verifiedAt) : 'Not verified yet'}
                  </dd>
                </div>
              </dl>

              {detailsModal.studentNote && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-xs text-indigo-900">
                  <strong>Student message:</strong> {detailsModal.studentNote}
                </div>
              )}

              {detailsModal.rejectionReason && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                  <strong>Rejection reason:</strong> {detailsModal.rejectionReason}
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* Approve Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        onConfirm={() => {
          if (approveTarget) approvePayment(approveTarget.id);
        }}
        tone="success"
        title="Approve Demo Payment & Unlock Note?"
        message={
          approveTarget
            ? `Approving order ${approveTarget.orderId} (${formatINR(approveTarget.amount)}) will immediately unlock the full PDF inside the student's My Library.`
            : ''
        }
        confirmLabel="Approve & Unlock"
      />

      {/* Reject Reason Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Payment Submission"
        subtitle={rejectTarget ? `${rejectTarget.orderId} • ${rejectTarget.transactionId}` : ''}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmReject}
              className="h-10 px-4 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
            >
              Confirm Rejection
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Provide a helpful reason shown to the student so they can resubmit accurate payment proof.
          </p>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-rose-400 focus:bg-white focus:outline-none"
          />
        </div>
      </Modal>
    </AdminLayout>
  );
}
