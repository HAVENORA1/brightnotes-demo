import React, { useState } from 'react';
import { formatINR } from '../../utils/formatters';

/**
 * Interactive 7-day Demo Revenue bar chart with silky mount animation.
 */
export function RevenueBarChart({ data = [] }) {
  const [hovered, setHovered] = useState(null);
  const maxVal = Math.max(400, ...data.map((d) => d.revenue));

  return (
    <div className="relative">
      <div className="flex items-end justify-between gap-2 sm:gap-3 h-[210px] pt-8 pb-2 px-1">
        {data.map((d, idx) => {
          const pct = Math.max(d.revenue > 0 ? 12 : 4, Math.round((d.revenue / maxVal) * 100));
          const isHovered = hovered === idx;
          return (
            <div
              key={d.label}
              className="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setHovered(isHovered ? null : idx)}
            >
              {isHovered && (
                <div className="animate-dropdown-in absolute -top-2 z-10 whitespace-nowrap rounded-xl bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg pointer-events-none">
                  <div className="tabular-nums">{formatINR(d.revenue)}</div>
                  <div className="text-[10px] text-slate-400 font-normal">
                    {d.count} {d.count === 1 ? 'order' : 'orders'}
                  </div>
                </div>
              )}

              <div className="w-full max-w-[40px] h-[160px] flex items-end rounded-xl bg-slate-100/80 overflow-hidden">
                <div
                  className={`animate-bar-grow w-full rounded-xl transition-colors duration-200 ${
                    d.revenue > 0
                      ? isHovered
                        ? 'bg-[#1E3A8A]'
                        : 'bg-gradient-to-t from-[#1E3A8A] to-[#4F6EF7]'
                      : 'bg-slate-200/80'
                  }`}
                  style={{
                    height: `${Math.min(100, pct)}%`,
                    animationDelay: `${idx * 45}ms`,
                  }}
                />
              </div>

              <span
                className={`mt-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  isHovered ? 'text-slate-950 font-semibold' : 'text-slate-400'
                }`}
              >
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Refined thin-ring Donut Chart for payment verification status breakdown.
 */
export function PaymentDonutChart({ approved = 0, pending = 0, rejected = 0 }) {
  const [active, setActive] = useState(null);
  const total = approved + pending + rejected;
  const safeTotal = total || 1;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { key: 'approved', label: 'Approved', value: approved, color: '#10B981', dot: 'bg-emerald-500' },
    { key: 'pending', label: 'Pending', value: pending, color: '#F59E0B', dot: 'bg-amber-500' },
    { key: 'rejected', label: 'Rejected', value: rejected, color: '#F43F5E', dot: 'bg-rose-500' },
  ];

  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
          <circle cx="75" cy="75" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="14" />
          {segments.map((seg) => {
            const len = (seg.value / safeTotal) * circumference;
            const dashOffset = -offset;
            offset += len;
            if (seg.value === 0) return null;
            return (
              <circle
                key={seg.key}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={active === seg.key ? 18 : 14}
                strokeLinecap="round"
                strokeDasharray={`${Math.max(2, len - 3)} ${circumference}`}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300 ease-out cursor-pointer"
                onMouseEnter={() => setActive(seg.key)}
                onMouseLeave={() => setActive(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-display text-2xl font-extrabold text-slate-950 tabular-nums">
            {active ? segments.find((s) => s.key === active)?.value : total}
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            {active ? segments.find((s) => s.key === active)?.label : 'Total orders'}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg) => {
          const pct = total ? Math.round((seg.value / total) * 100) : 0;
          const isActive = active === seg.key;
          return (
            <button
              type="button"
              key={seg.key}
              onMouseEnter={() => setActive(seg.key)}
              onMouseLeave={() => setActive(null)}
              className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-all duration-200 text-left ${
                isActive ? 'bg-slate-100 ring-1 ring-slate-200' : 'bg-slate-50/70 hover:bg-slate-100/80'
              }`}
            >
              <span className="flex items-center gap-2.5 text-[13px] font-medium text-slate-700">
                <span className={`h-2 w-2 rounded-full ${seg.dot}`} />
                {seg.label}
              </span>
              <span className="flex items-center gap-2 text-[13px] font-bold text-slate-950 tabular-nums">
                {seg.value}
                <span className="text-[11px] font-medium text-slate-400">{pct}%</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Horizontal bar chart showing approved demo revenue per subject.
 */
export function SubjectRevenueChart({ items = [] }) {
  const maxVal = Math.max(100, ...items.map((i) => i.revenue));

  if (!items.length) {
    return <p className="text-sm text-slate-400 py-6 text-center">No approved sales data yet.</p>;
  }

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const width = Math.max(6, Math.round((item.revenue / maxVal) * 100));
        return (
          <div key={item.subject}>
            <div className="flex items-center justify-between text-xs sm:text-[13px] mb-1.5">
              <span className="font-medium text-slate-700 truncate">{item.subject}</span>
              <span className="font-bold text-slate-950 tabular-nums shrink-0 ml-2">
                {formatINR(item.revenue)}{' '}
                <span className="font-normal text-slate-400">· {item.count}</span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#254EDB] to-indigo-400 transition-all duration-500 ease-out"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
