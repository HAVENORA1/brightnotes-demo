import React from 'react';

const STATUS_MAP = {
  approved: {
    label: 'Approved',
    classes: 'bg-emerald-50/90 text-emerald-700 ring-emerald-600/15',
    dot: 'bg-emerald-500',
  },
  pending: {
    label: 'Pending',
    classes: 'bg-amber-50/90 text-amber-800 ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-rose-50/90 text-rose-700 ring-rose-600/15',
    dot: 'bg-rose-500',
  },
  enabled: {
    label: 'Active',
    classes: 'bg-emerald-50/90 text-emerald-700 ring-emerald-600/15',
    dot: 'bg-emerald-500',
  },
  disabled: {
    label: 'Hidden',
    classes: 'bg-slate-100/90 text-slate-600 ring-slate-500/15',
    dot: 'bg-slate-400',
  },
  featured: {
    label: 'Featured',
    classes: 'bg-indigo-50/90 text-indigo-700 ring-indigo-600/15',
    dot: 'bg-indigo-500',
  },
};

export function StatusBadge({ status, labelOverride, compact = false }) {
  const cfg = STATUS_MAP[status] || {
    label: status || 'Unknown',
    classes: 'bg-slate-100 text-slate-700 ring-slate-500/15',
    dot: 'bg-slate-400',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ring-1 ring-inset font-semibold whitespace-nowrap ${
        compact ? 'px-2.5 py-0.5 text-[10.5px]' : 'px-2.5 py-1 text-[11.5px]'
      } ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      <span>{labelOverride || cfg.label}</span>
    </span>
  );
}
