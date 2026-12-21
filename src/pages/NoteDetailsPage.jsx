import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Star,
  FileText,
  HardDrive,
  Globe,
  Calendar,
  UserCheck,
  ShieldCheck,
  Download,
  Clock,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { NoteCover } from '../components/ui/NoteCover';
import { NoteCard } from '../components/notes/NoteCard';
import { PdfSamplePreview } from '../components/notes/PdfSamplePreview';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { formatINR, formatFileSize, discountPercent, formatDate } from '../utils/formatters';

export function NoteDetailsPage() {
  const { id } = useParams();
  const {
    notes,
    currentUser,
    getNoteAccessState,
    downloadSamplePdf,
    downloadFullPdf,
    orders,
  } = useApp();

  const note = notes.find((n) => n.id === id);
  const accessState = note ? getNoteAccessState(note.id) : 'none';
  const isUnlocked = accessState === 'approved' || accessState === 'admin';

  const latestRejectedOrder = useMemo(() => {
    if (!currentUser || !note) return null;
    return orders
      .filter((o) => o.studentId === currentUser.id && o.noteId === note.id && o.status === 'rejected')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  }, [currentUser, note, orders]);

  const related = useMemo(() => {
    if (!note) return [];
    return notes
      .filter((n) => n.isEnabled && n.id !== note.id && n.subject === note.subject)
      .slice(0, 4);
  }, [notes, note]);

  if (!note) {
    return (
      <StudentLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            icon={BookOpen}
            title="Study note not found"
            description="This note may have been removed or the link is incorrect."
            action={
              <Link
                to="/notes"
                className="inline-flex h-10 items-center px-5 rounded-full bg-slate-950 text-sm font-semibold text-white"
              >
                Browse notes
              </Link>
            }
          />
        </div>
      </StudentLayout>
    );
  }

  const off = discountPercent(note.price, note.mrp);

  const renderPrimaryCta = () => {
    const base =
      'w-full inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-semibold transition-all duration-200 shadow-xs';
    if (isUnlocked) {
      return (
        <button
          type="button"
          onClick={() => downloadFullPdf(note, false)}
          className={`${base} bg-emerald-600 text-white hover:bg-emerald-700`}
        >
          <Download className="h-4 w-4" />
          Download full PDF
        </button>
      );
    }
    if (accessState === 'pending') {
      return (
        <Link
          to="/student?tab=pending"
          className={`${base} bg-amber-50 ring-1 ring-inset ring-amber-500/25 text-amber-900 hover:bg-amber-100`}
        >
          <Clock className="h-4 w-4 text-amber-600" />
          Pending verification
        </Link>
      );
    }
    if (accessState === 'rejected') {
      return (
        <Link
          to={`/checkout/${note.id}`}
          className={`${base} bg-rose-600 text-white hover:bg-rose-700`}
        >
          <RotateCcw className="h-4 w-4" />
          Resubmit proof
        </Link>
      );
    }
    return (
      <Link
        to={`/checkout/${note.id}`}
        className={`${base} bg-slate-950 text-white hover:bg-[#254EDB]`}
      >
        Buy now · {formatINR(note.price)}
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-5 flex-wrap">
          <Link to="/" className="hover:text-slate-900 transition">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/notes" className="hover:text-slate-900 transition">Notes</Link>
          <ChevronRight className="h-3 w-3" />
          <Link
            to={`/notes?subject=${encodeURIComponent(note.subject)}`}
            className="hover:text-slate-900 transition"
          >
            {note.subject}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-slate-700 font-medium truncate max-w-[180px] sm:max-w-xs">
            {note.title}
          </span>
        </nav>

        <div className="grid gap-7 lg:grid-cols-12 items-start">
          {/* Left Main Content */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-[24px] surface-card p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                  {note.subject}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-medium text-slate-600">
                  {note.examLevel}
                </span>
                {!note.isEnabled && (
                  <span className="rounded-full bg-rose-50 ring-1 ring-rose-500/20 px-3 py-0.5 text-[11px] font-semibold text-rose-700">
                    Hidden from store
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-[32px] font-extrabold text-slate-950 leading-[1.15]">
                {note.title}
              </h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-slate-500">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(note.rating || 4.8).toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {note.salesCount}+ students
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Updated {formatDate(note.updatedAt)}
                </span>
              </div>

              <p className="mt-4 text-sm sm:text-[15.5px] text-slate-600 leading-relaxed">
                {note.description}
              </p>

              {accessState === 'approved' && (
                <div className="mt-5 rounded-2xl bg-emerald-50/80 ring-1 ring-inset ring-emerald-500/20 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-950">
                    <p className="font-semibold">Unlocked in your library</p>
                    <p className="text-xs text-emerald-800/80 mt-0.5">
                      Download the full PDF anytime from here or My Library.
                    </p>
                  </div>
                </div>
              )}

              {accessState === 'rejected' && latestRejectedOrder && (
                <div className="mt-5 rounded-2xl bg-rose-50/80 ring-1 ring-inset ring-rose-500/20 p-4 text-sm text-rose-950">
                  <p className="font-semibold">Previous submission rejected</p>
                  <p className="text-xs text-rose-800/80 mt-0.5">
                    Please resubmit a valid demo transaction ID and receipt image.
                  </p>
                </div>
              )}

              {note.tags?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {note.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-slate-100/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-500"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <section>
              <h2 className="font-display text-lg font-bold text-slate-950 mb-3">
                Sample preview
              </h2>
              <PdfSamplePreview
                note={note}
                isUnlocked={isUnlocked}
                onOpenSample={() => downloadSamplePdf(note, true)}
                onDownloadSample={() => downloadSamplePdf(note, false)}
                onDownloadFull={() => downloadFullPdf(note, false)}
              />
            </section>

            <section className="rounded-[24px] surface-card p-5 sm:p-6">
              <h2 className="font-display text-base font-bold text-slate-950 mb-4">
                File details
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: FileText, label: 'Format', value: 'PDF' },
                  { icon: BookOpen, label: 'Length', value: `${note.pages} pages` },
                  { icon: HardDrive, label: 'Size', value: formatFileSize(note.fileSizeBytes) },
                  { icon: Globe, label: 'Language', value: note.language || 'English' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-2xl bg-slate-50/90 p-3.5">
                    <Icon className="h-4 w-4 text-slate-400 mb-2" />
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                      {label}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">{value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Protected delivery — private PDFs stream via authenticated Cloudflare R2 Workers in production.
              </p>
            </section>
          </div>

          {/* Right Sticky Purchase Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-[24px] surface-elevated p-5">
              <NoteCover note={note} className="aspect-[16/10] w-full mb-4" />

              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
                  {formatINR(note.price)}
                </span>
                {off > 0 && (
                  <>
                    <span className="text-sm text-slate-400 line-through tabular-nums">
                      {formatINR(note.mrp)}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {off}% off
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                One-time demo purchase · Lifetime library access
              </p>

              <div className="mt-5 space-y-2.5">
                {renderPrimaryCta()}
                <button
                  type="button"
                  onClick={() => downloadSamplePdf(note, false)}
                  className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download free sample
                </button>
              </div>

              <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs sm:text-[13px] text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  By {note.author}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  Unlocks right after admin approval
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  Clean mobile &amp; printable A4 PDF
                </li>
              </ul>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-xl font-bold text-slate-950 mb-5">
              More in {note.subject}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((n) => (
                <NoteCard key={n.id} note={n} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StudentLayout>
  );
}
