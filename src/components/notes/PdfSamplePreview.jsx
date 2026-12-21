import React, { useState } from 'react';
import { Eye, Download, Lock, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

export function PdfSamplePreview({ note, isUnlocked, onOpenSample, onDownloadSample, onDownloadFull }) {
  const sections = note.previewContent || [];
  const totalPreviewPages = Math.max(1, sections.length + 1);
  const [pageIdx, setPageIdx] = useState(0);

  const activeSection = pageIdx === 0 ? null : sections[pageIdx - 1];

  return (
    <div className="rounded-[22px] surface-card overflow-hidden">
      {/* Minimal Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-slate-50/70 border-b border-slate-100">
        <div className="flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-slate-700">
          <FileText className="h-4 w-4 text-[#254EDB]" />
          <span>{isUnlocked ? 'Unlocked preview' : 'Sample preview'}</span>
          <span className="rounded-full bg-white ring-1 ring-slate-200 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 tabular-nums">
            {pageIdx + 1} / {totalPreviewPages}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
            disabled={pageIdx === 0}
            className="h-8 w-8 rounded-full border border-slate-200 bg-white inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition"
            aria-label="Previous preview page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPageIdx((p) => Math.min(totalPreviewPages - 1, p + 1))}
            disabled={pageIdx >= totalPreviewPages - 1}
            className="h-8 w-8 rounded-full border border-slate-200 bg-white inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition"
            aria-label="Next preview page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Paper Sheet */}
      <div className="relative bg-slate-100/60 p-4 sm:p-6">
        <div
          key={pageIdx}
          className="animate-page-in relative mx-auto max-w-2xl rounded-2xl bg-white p-5 sm:p-8 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/[0.05] overflow-hidden min-h-[320px]"
        >
          {!isUnlocked && (
            <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="-rotate-24 text-3xl sm:text-5xl font-extrabold tracking-[0.22em] text-slate-200/70 uppercase">
                Sample
              </span>
            </div>
          )}

          <div className="relative flex items-center justify-between pb-3 mb-5 border-b border-slate-200">
            <span className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#1E3A8A]">
              BrightNotes · {note.subject}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              {isUnlocked ? 'Licensed Copy' : `Page ${pageIdx + 1}`}
            </span>
          </div>

          {pageIdx === 0 ? (
            <div className="relative space-y-5">
              <div className="rounded-xl bg-indigo-50/60 border-l-3 border-[#254EDB] p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#254EDB]">
                  {note.examLevel} · Edition {note.edition}
                </p>
                <h4 className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-950">
                  {note.title}
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  {note.author} · {note.pages} Total Pages
                </p>
              </div>

              <div>
                <h5 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Contents
                </h5>
                <ul className="divide-y divide-slate-100">
                  {(note.chapters || []).map((ch, i) => (
                    <li
                      key={ch}
                      className="flex items-center justify-between gap-2 text-xs sm:text-sm text-slate-700 py-2"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                          0{i + 1}
                        </span>
                        <span className="truncate font-medium">{ch}</span>
                      </span>
                      {!isUnlocked && i >= 1 && (
                        <Lock className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="relative space-y-4">
              <h4 className="font-display text-lg font-bold text-slate-950">
                {activeSection.heading}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeSection.body}
              </p>

              {activeSection.formula && (
                <div className="rounded-xl bg-amber-50/80 ring-1 ring-inset ring-amber-500/20 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Key Formula
                  </p>
                  <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-amber-950 break-words">
                    {activeSection.formula}
                  </p>
                </div>
              )}

              {activeSection.bullets?.length > 0 && (
                <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {activeSection.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}

              {!isUnlocked && (
                <div className="mt-4 rounded-xl bg-indigo-50/60 ring-1 ring-inset ring-indigo-500/15 p-3.5 flex items-center gap-2.5 text-xs text-indigo-900">
                  <Lock className="h-4 w-4 text-[#254EDB] shrink-0" />
                  <span>
                    Remaining {Math.max(1, note.pages - 2)} pages unlock automatically after approval.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-white">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenSample}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Eye className="h-3.5 w-3.5" />
            Open Sample
          </button>
          <button
            type="button"
            onClick={onDownloadSample}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Sample PDF
          </button>
        </div>

        {isUnlocked && onDownloadFull && (
          <button
            type="button"
            onClick={onDownloadFull}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Full PDF
          </button>
        )}
      </div>
    </div>
  );
}
