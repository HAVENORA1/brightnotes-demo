import React, { useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Copy,
  Check,
  Upload,
  FlaskConical,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
  X,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { NoteCover } from '../components/ui/NoteCover';
import { DemoQrGraphic } from '../components/ui/DemoQrGraphic';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useApp } from '../context/AppContext';
import { DEMO_PAYMENT_CONFIG } from '../services/payment';
import { formatINR, generateDemoTxnId } from '../utils/formatters';
import { generateDemoReceiptDataUrl, readAndCompressImage } from '../utils/receiptGenerator';

export function CheckoutPage() {
  const { id } = useParams();
  const {
    notes,
    currentUser,
    getNoteAccessState,
    submitDemoPayment,
    showToast,
  } = useApp();

  const note = notes.find((n) => n.id === id);
  const accessState = note ? getNoteAccessState(note.id) : 'none';

  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [transactionId, setTransactionId] = useState('');
  const [studentNote, setStudentNote] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotFileName, setScreenshotFileName] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const fileRef = useRef(null);

  if (!note) {
    return (
      <StudentLayout>
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">Note not found</h1>
          <Link to="/notes" className="mt-4 inline-flex h-11 items-center rounded-xl bg-[#254EDB] px-5 text-sm font-semibold text-white">
            Back to Catalog
          </Link>
        </div>
      </StudentLayout>
    );
  }

  if (submittedOrder) {
    return (
      <StudentLayout>
        <div className="mx-auto max-w-xl px-4 py-12">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Clock className="h-7 w-7" />
            </div>
            <div className="mt-4 flex justify-center">
              <StatusBadge status="pending" />
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
              Demo Payment Request Submitted!
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Your simulated payment request for <strong>{note.title}</strong> is waiting for admin verification. No real money was charged.
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-left space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Order ID</span>
                <span className="font-mono font-bold text-slate-900">{submittedOrder.order.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Demo Transaction ID</span>
                <span className="font-mono font-semibold text-[#254EDB] break-all text-right">
                  {submittedOrder.payment.transactionId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Amount (Demo)</span>
                <span className="font-bold text-slate-900 tabular-nums">{formatINR(note.price)}</span>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-indigo-50 border border-indigo-200 p-3.5 text-xs text-indigo-900 text-left">
              <strong>Want to test unlocking now?</strong> Sign in as Admin (<span className="font-mono">admin@demo.com</span> / <span className="font-mono">Demo12345</span>), open <strong>Payments</strong>, and click <strong>Approve</strong>. Then return here to download the full PDF!
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
              <Link
                to="/student?tab=pending"
                className="h-10 inline-flex items-center justify-center rounded-full bg-slate-950 px-5 text-[13px] font-semibold text-white hover:bg-[#254EDB] transition"
              >
                View pending orders
              </Link>
              <Link
                to="/notes"
                className="h-10 inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Browse more notes
              </Link>
            </div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(DEMO_PAYMENT_CONFIG.demoUpiId).catch(() => {});
    setCopied(true);
    showToast('Copied placeholder demo UPI ID.', 'info');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Screenshot image must be under 5 MB.');
      return;
    }
    setError('');
    try {
      const compressed = await readAndCompressImage(file);
      setScreenshotUrl(compressed);
      setScreenshotFileName(file.name);
    } catch (err) {
      setError(err.message || 'Could not read image.');
    }
  };

  const handleQuickFillDemo = () => {
    const txn = transactionId.trim() || generateDemoTxnId();
    setTransactionId(txn);
    const receipt = generateDemoReceiptDataUrl({
      orderId: 'PENDING-ASSIGN',
      transactionId: txn,
      amount: note.price,
      studentName: currentUser?.name || 'Demo Student',
      noteTitle: note.title,
      submittedAt: new Date().toISOString(),
      statusLabel: 'DEMO PROOF ATTACHED',
    });
    setScreenshotUrl(receipt);
    setScreenshotFileName(`demo-receipt-${txn.slice(-6).toLowerCase()}.svg`);
    setError('');
    showToast('Filled demo transaction ID and generated a sample receipt!', 'success');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (transactionId.trim().length < 6) {
      setError('Enter a valid demo transaction ID (at least 6 characters).');
      return;
    }
    if (!screenshotUrl) {
      setError('Please upload a payment screenshot or tap "Quick Fill Demo Receipt".');
      return;
    }
    if (!phone.trim()) {
      setError('Please confirm your WhatsApp / phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const result = submitDemoPayment({
        noteId: note.id,
        transactionId: transactionId.trim(),
        contactPhone: phone.trim(),
        contactEmail: email.trim() || currentUser.email,
        studentNote,
        screenshotUrl,
        screenshotFileName,
      });
      setSubmittedOrder(result);
    } catch (err) {
      setError(err.message || 'Could not submit payment request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <Link
          to={`/notes/${note.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#254EDB] mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Note Details
        </Link>

        {/* Calm honest Demo Payment Notice */}
        <div className="mb-6 rounded-2xl bg-amber-50/70 ring-1 ring-inset ring-amber-500/20 px-4 py-3.5 flex items-start gap-3">
          <FlaskConical className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-[13px] text-amber-950">
            <p className="font-semibold">
              Demo checkout — do not transfer real money
            </p>
            <p className="mt-0.5 text-amber-900/80">
              Simulated UPI flow only. Tap Quick Fill below to generate a sample transaction ID and receipt.
            </p>
          </div>
        </div>

        {accessState === 'approved' ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900">
              You Already Own This Note
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Open My Library to download the unlocked full PDF anytime.
            </p>
            <Link
              to="/student?tab=library"
              className="mt-5 inline-flex h-11 items-center rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Go to My Library
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left: Demo UPI Payment & Submission Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Simulated UPI Section */}
              <section className="rounded-[24px] surface-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-950">
                    1. Simulated UPI payment
                  </h2>
                  <span className="rounded-full bg-amber-50 ring-1 ring-inset ring-amber-500/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800">
                    Demo only
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 items-center">
                  <DemoQrGraphic amountLabel={formatINR(note.price)} />

                  <div className="space-y-4">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Placeholder UPI ID (Fake)
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <code className="text-xs sm:text-sm font-bold text-slate-900 break-all">
                          {DEMO_PAYMENT_CONFIG.demoUpiId}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 shrink-0"
                        >
                          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-500">
                        Payee label: {DEMO_PAYMENT_CONFIG.payeeName}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleQuickFillDemo}
                      className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-full bg-indigo-50 ring-1 ring-inset ring-indigo-500/15 text-xs sm:text-[13px] font-semibold text-[#1E3A8A] hover:bg-indigo-100 transition"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#254EDB]" />
                      Quick Fill Demo TXN &amp; Receipt
                    </button>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Skip manual typing — generates a fake <span className="font-mono">DEMO-UTR-*</span> reference and attaches a labeled demo receipt image automatically.
                    </p>
                  </div>
                </div>
              </section>

              {/* Step 2: Submission Form */}
              <form
                onSubmit={handleSubmit}
                className="rounded-[24px] surface-card p-5 sm:p-6 space-y-4"
              >
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-950">
                  2. Submit verification details
                </h2>

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-rose-700 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="+91 98765 43210"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Student Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Demo Transaction / UTR ID *
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    required
                    placeholder="e.g. DEMO-UTR-123456789012"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Payment Screenshot (PNG / JPG / Demo Receipt) *
                  </label>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {screenshotUrl ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center gap-3">
                      <img
                        src={screenshotUrl}
                        alt="Uploaded demo payment proof preview"
                        className="h-20 w-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                          <ImageIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                          {screenshotFileName || 'payment-proof.png'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Ready to submit for admin verification
                        </p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="text-xs font-semibold text-[#254EDB] hover:underline"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScreenshotUrl('');
                              setScreenshotFileName('');
                            }}
                            className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-0.5"
                          >
                            <X className="h-3 w-3" /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#254EDB] hover:bg-indigo-50/40 px-4 py-6 text-center transition"
                    >
                      <Upload className="h-6 w-6 text-slate-400 mx-auto" />
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        Tap to upload payment screenshot
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        PNG, JPG, WEBP up to 5 MB (never upload sensitive real bank data in demo)
                      </p>
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Message to Teacher (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={studentNote}
                    onChange={(e) => setStudentNote(e.target.value)}
                    placeholder="e.g. Preparing for next week's mock test"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-full bg-slate-950 text-[13.5px] font-semibold text-white hover:bg-[#254EDB] disabled:opacity-60 transition"
                >
                  {submitting ? 'Submitting...' : `Submit demo payment (${formatINR(note.price)})`}
                </button>
              </form>
            </div>

            {/* Right: Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="rounded-[24px] surface-elevated p-5">
                <h2 className="font-display text-base font-bold text-slate-950 mb-4">
                  Order summary
                </h2>
                <div className="flex gap-3.5 items-start pb-4 border-b border-slate-100">
                  <NoteCover note={note} compact className="w-24 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#254EDB]">
                      {note.subject}
                    </span>
                    <h3 className="font-display text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {note.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {note.pages} Pages • {note.examLevel}
                    </p>
                  </div>
                </div>

                <div className="py-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>MRP</span>
                    <span className="line-through tabular-nums">{formatINR(note.mrp)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Community Discount</span>
                    <span className="text-emerald-700 font-semibold tabular-nums">
                      -{formatINR(Math.max(0, note.mrp - note.price))}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Platform Fee (Demo)</span>
                    <span className="tabular-nums">₹0</span>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="font-bold text-slate-900">Total Payable (Demo)</span>
                    <span className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                      {formatINR(note.price)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#254EDB] shrink-0 mt-0.5" />
                  <span>
                    Future production architecture supports <strong>Razorpay Checkout &amp; webhook verification</strong> via Cloudflare Workers.
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
