import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowUpRight, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { NoteCover } from '../ui/NoteCover';
import { formatINR, discountPercent } from '../../utils/formatters';
import { useApp } from '../../context/AppContext';

export function NoteCard({ note }) {
  const { getNoteAccessState } = useApp();
  const accessState = getNoteAccessState(note.id);
  const off = discountPercent(note.price, note.mrp);

  let actionButton;
  if (accessState === 'approved') {
    actionButton = (
      <Link
        to="/student?tab=library"
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-all duration-200 whitespace-nowrap"
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        Open PDF
      </Link>
    );
  } else if (accessState === 'pending') {
    actionButton = (
      <Link
        to="/student?tab=pending"
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-amber-50 ring-1 ring-inset ring-amber-500/25 px-3 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-all duration-200 whitespace-nowrap"
      >
        <Clock className="h-3.5 w-3.5" />
        Pending
      </Link>
    );
  } else if (accessState === 'rejected') {
    actionButton = (
      <Link
        to={`/checkout/${note.id}`}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-700 transition-all duration-200 whitespace-nowrap"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Retry
      </Link>
    );
  } else {
    actionButton = (
      <Link
        to={`/checkout/${note.id}`}
        className="inline-flex h-9 items-center justify-center gap-1 rounded-full bg-slate-950 px-3.5 text-xs font-semibold text-white hover:bg-[#254EDB] transition-all duration-200 whitespace-nowrap"
      >
        Buy
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    );
  }

  return (
    <article className="group flex flex-col rounded-[20px] surface-card p-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(15,23,42,0.14)]">
      <Link to={`/notes/${note.id}`} className="block relative">
        <NoteCover note={note} className="aspect-[16/10] w-full" />
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-3.5 pb-1">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
          <span className="truncate text-slate-500">{note.subject}</span>
          <span className="inline-flex items-center gap-1 text-slate-700 font-semibold tabular-nums shrink-0">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {Number(note.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <Link to={`/notes/${note.id}`} className="mt-1.5 block">
          <h3 className="font-display text-[15px] font-bold text-slate-950 group-hover:text-[#254EDB] transition-colors duration-200 line-clamp-2 leading-[1.3]">
            {note.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-[12.5px] text-slate-500 line-clamp-2 leading-relaxed">
          {note.shortDescription}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 leading-none">
            <span className="font-display text-[18px] font-extrabold text-slate-950 tabular-nums">
              {formatINR(note.price)}
            </span>
            {off > 0 && (
              <span className="text-[11.5px] text-slate-400 line-through tabular-nums">
                {formatINR(note.mrp)}
              </span>
            )}
          </div>
          {actionButton}
        </div>
      </div>
    </article>
  );
}
