import React from 'react';
import { SUBJECT_THEMES } from '../../data/seedData';
import { FileText, Atom, FlaskConical, Sigma, Dna, Code2, TrendingUp, BookOpenText, BrainCircuit } from 'lucide-react';

const SUBJECT_ICONS = {
  Physics: Atom,
  Chemistry: FlaskConical,
  Mathematics: Sigma,
  Biology: Dna,
  'Computer Science': Code2,
  Economics: TrendingUp,
  English: BookOpenText,
  'General Studies': BrainCircuit,
};

/**
 * Clean editorial academic PDF cover tailored to each subject.
 * Pure vector gradients — ultra-crisp on every screen size with zero image lag.
 */
export function NoteCover({ note, compact = false, className = '' }) {
  const theme = SUBJECT_THEMES[note.subject] || SUBJECT_THEMES.Physics;
  const Icon = SUBJECT_ICONS[note.subject] || FileText;

  return (
    <div
      className={`relative overflow-hidden select-none ring-1 ring-inset ring-white/15 ${
        compact ? 'rounded-xl p-3' : 'rounded-[14px] p-4 sm:p-[18px]'
      } ${className}`}
      style={{
        background: `radial-gradient(circle at 88% 14%, rgba(255,255,255,0.22) 0%, transparent 48%), linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
      }}
    >
      {/* Subtle architectural arc & watermark */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-white/15" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
      <div className="pointer-events-none absolute right-2.5 bottom-2 opacity-[0.14] text-white transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3">
        <Icon className={compact ? 'h-11 w-11' : 'h-[76px] w-[76px]'} strokeWidth={1.25} />
      </div>

      <div className="relative flex flex-col justify-between h-full text-white">
        <div className="flex items-center justify-between gap-1.5">
          <span className="inline-flex items-center rounded-full bg-white/18 backdrop-blur-sm px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.09em] whitespace-nowrap">
            {compact ? theme.code : `${theme.code} · PDF`}
          </span>
          <span className="text-[10px] font-medium text-white/85 tabular-nums whitespace-nowrap">
            {note.pages}p
          </span>
        </div>

        <div className={compact ? 'mt-4' : 'mt-5'}>
          <p
            className={`font-display font-bold tracking-[-0.02em] leading-[1.2] line-clamp-2 ${
              compact ? 'text-[11.5px]' : 'text-[15px] sm:text-[16.5px]'
            }`}
          >
            {note.title}
          </p>
          {!compact && (
            <p className="mt-1.5 text-[11px] font-medium text-white/75 truncate">
              {note.examLevel} · Ed. {note.edition}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
