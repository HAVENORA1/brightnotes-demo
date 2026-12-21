import React from 'react';
import { BookOpen } from 'lucide-react';

export function Logo({ size = 'md', subtitle = null, light = false }) {
  const box = size === 'sm' ? 'h-8 w-8 rounded-[10px]' : 'h-9 w-9 rounded-[11px]';
  const icon = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';
  const title = size === 'sm' ? 'text-[15px]' : 'text-[17px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`${box} inline-flex items-center justify-center bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-[#254EDB] text-white shadow-[0_2px_10px_-2px_rgba(37,78,219,0.45)] ring-1 ring-white/20 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]`}
      >
        <BookOpen className={icon} strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${title} font-extrabold tracking-[-0.03em] ${
            light ? 'text-white' : 'text-slate-950'
          }`}
        >
          Bright<span className={light ? 'text-indigo-200' : 'text-[#254EDB]'}>Notes</span>
        </span>
        {subtitle && (
          <span
            className={`mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
              light ? 'text-indigo-200/80' : 'text-slate-400'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
