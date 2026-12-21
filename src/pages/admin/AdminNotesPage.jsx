import React, { useMemo, useState, useRef } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Upload,
  FileText,
  Eye,
  Power,
  Sparkles,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { NoteCover } from '../../components/ui/NoteCover';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { SUBJECTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { formatINR, formatFileSize } from '../../utils/formatters';

const EMPTY_FORM = {
  id: '',
  title: '',
  subject: 'Physics',
  examLevel: 'Class 12 / JEE',
  shortDescription: '',
  description: '',
  price: 199,
  mrp: 349,
  pages: 32,
  language: 'English',
  edition: '2026-27',
  tags: '',
  chapters: '',
  isFeatured: false,
  isEnabled: true,
};

export function AdminNotesPage() {
  const { notes, saveNote, toggleNoteEnabled, deleteNote, downloadFullPdf, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pdfFile, setPdfFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const pdfInputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (subjectFilter !== 'All' && n.subject !== subjectFilter) return false;
      if (statusFilter === 'active' && !n.isEnabled) return false;
      if (statusFilter === 'disabled' && n.isEnabled) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.examLevel.toLowerCase().includes(q)
      );
    });
  }, [notes, query, subjectFilter, statusFilter]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setPdfFile(null);
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setForm({
      id: note.id,
      title: note.title,
      subject: note.subject,
      examLevel: note.examLevel || '',
      shortDescription: note.shortDescription || '',
      description: note.description || '',
      price: note.price,
      mrp: note.mrp,
      pages: note.pages,
      language: note.language || 'English',
      edition: note.edition || '2026-27',
      tags: (note.tags || []).join(', '),
      chapters: (note.chapters || []).join('\n'),
      isFeatured: Boolean(note.isFeatured),
      isEnabled: Boolean(note.isEnabled),
    });
    setPdfFile(null);
    setModalOpen(true);
  };

  const handlePdfPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Please select a valid PDF (.pdf) file.', 'error');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showToast('Demo PDF uploads must be under 20 MB.', 'error');
      return;
    }
    setPdfFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      showToast('Title and description are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveNote(form, pdfFile);
      setModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Could not save note.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Notes Management"
      subtitle="Upload PDF notes, edit pricing, toggle visibility, and manage catalog items"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-slate-950 px-4 text-xs font-semibold text-white hover:bg-[#254EDB] transition shadow-xs"
        >
          <Plus className="h-4 w-4" />
          Add note
        </button>
      }
    >
      {/* Filters */}
      <div className="rounded-[22px] surface-card p-4 grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes by title, subject, exam..."
            className="h-10 w-full rounded-full border border-slate-200/90 bg-slate-50/80 pl-10 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
          />
        </div>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="md:col-span-3 h-10 rounded-full border border-slate-200/90 bg-slate-50/80 px-4 text-sm font-medium text-slate-700"
        >
          <option value="All">All Subjects</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:col-span-3 h-10 rounded-full border border-slate-200/90 bg-slate-50/80 px-4 text-sm font-medium text-slate-700"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="disabled">Disabled Only</option>
        </select>
      </div>

      {/* Notes Grid */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.length ? (
          filtered.map((note) => (
            <article
              key={note.id}
              className={`group flex flex-col rounded-[22px] surface-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,23,42,0.12)] ${
                note.isEnabled ? '' : 'opacity-70'
              }`}
            >
              <div className="flex gap-3.5">
                <NoteCover note={note} compact className="w-24 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <StatusBadge status={note.isEnabled ? 'enabled' : 'disabled'} compact />
                    {note.isFeatured && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        <Sparkles className="h-2.5 w-2.5" /> Featured
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                    {note.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {note.subject} • {note.pages}p • {formatFileSize(note.fileSizeBytes)}
                  </p>
                </div>
              </div>

              <div className="mt-auto pt-3">
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                    {formatINR(note.price)}
                  </span>
                  {note.mrp > note.price && (
                    <span className="ml-1.5 text-slate-400 line-through tabular-nums">
                      {formatINR(note.mrp)}
                    </span>
                  )}
                </div>
                <span className="text-slate-500 font-medium tabular-nums">
                  {note.salesCount} buyers
                </span>
              </div>

              {note.hasUploadedPdf && (
                <p className="mt-2 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 truncate">
                  Custom PDF: {note.uploadedFileName}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(note)}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleNoteEnabled(note.id)}
                  className={`h-8 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition ${
                    note.isEnabled
                      ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {note.isEnabled ? 'Disable' : 'Enable'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFullPdf(note, true)}
                  title="Preview full PDF"
                  className="h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(note)}
                  title="Delete note"
                  className="h-8 w-8 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 inline-flex items-center justify-center ml-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              </div>
            </article>
          ))
        ) : (
          <div className="sm:col-span-2 xl:col-span-3">
            <EmptyState
              icon={FileText}
              title="No notes found"
              description="Adjust filters or create a new paid study note pack."
              action={
                <button
                  type="button"
                  onClick={openCreate}
                  className="h-10 px-5 rounded-xl bg-[#254EDB] text-sm font-bold text-white"
                >
                  + Add New Note
                </button>
              }
            />
          </div>
        )}
      </div>

      {/* Add / Edit Note Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Study Note' : 'Upload & Publish New Study Note'}
        subtitle="Uploaded PDFs are stored in browser IndexedDB under private opaque keys (demo R2 mirror)."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="note-form"
              disabled={saving}
              className="h-10 px-5 rounded-xl bg-[#254EDB] text-xs font-bold text-white hover:bg-[#1D3DB5] disabled:opacity-60"
            >
              {saving ? 'Saving...' : form.id ? 'Save Changes' : 'Publish Note'}
            </button>
          </>
        }
      >
        <form id="note-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Note Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Thermodynamics Complete Revision Notes"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Subject / Category *</label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Class / Exam Level</label>
              <input
                type="text"
                value={form.examLevel}
                onChange={(e) => setForm({ ...form, examLevel: e.target.value })}
                placeholder="Class 12 / JEE / NEET"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Selling Price (₹ INR) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Original MRP (₹ INR)</label>
              <input
                type="number"
                min={0}
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Page Count</label>
              <input
                type="number"
                min={1}
                value={form.pages}
                onChange={(e) => setForm({ ...form, pages: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Edition</label>
              <input
                type="text"
                value={form.edition}
                onChange={(e) => setForm({ ...form, edition: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Explain what topics, formulas, diagrams, and solved questions are covered..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Chapters / Topics (one per line)
              </label>
              <textarea
                rows={3}
                value={form.chapters}
                onChange={(e) => setForm({ ...form, chapters: e.target.value })}
                placeholder={'Introduction & Key Definitions\nDerivations & Formulas\nSolved Numericals'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#254EDB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Upload PDF File (Optional in Demo)
              </label>
              <input
                ref={pdfInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfPick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                className="w-full rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#254EDB] hover:bg-indigo-50/40 px-4 py-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 transition"
              >
                <Upload className="h-4 w-4 text-[#254EDB]" />
                {pdfFile
                  ? `${pdfFile.name} (${formatFileSize(pdfFile.size)})`
                  : 'Choose PDF file — or leave empty to auto-generate a demo study PDF'}
              </button>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#254EDB]"
                />
                Feature on Home Page
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isEnabled}
                  onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
                  className="h-4 w-4 rounded accent-emerald-600"
                />
                Enabled (Visible to students)
              </label>
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteNote(deleteTarget.id);
        }}
        tone="danger"
        title="Delete Study Note?"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" from the catalog? Consider disabling it instead if students already purchased it.`
            : ''
        }
        confirmLabel="Delete Note"
      />
    </AdminLayout>
  );
}
