import React from 'react';
import { QrCode, ShieldAlert } from 'lucide-react';

/**
 * Intentionally NON-SCANNABLE placeholder payment graphic.
 * Never generates a real UPI QR code so nobody can accidentally transfer real money.
 */
export function DemoQrGraphic({ amountLabel }) {
  const cells = [];
  for (let r = 0; r < 11; r += 1) {
    for (let c = 0; c < 11; c += 1) {
      const hash = ((r * 31 + c * 17 + r * c * 7) % 11);
      if (hash > 4) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={16 + c * 12}
            y={16 + r * 12}
            width="9"
            height="9"
            rx="2.5"
            fill="#0F172A"
            fillOpacity="0.18"
          />
        );
      }
    }
  }

  return (
    <div className="relative flex flex-col items-center rounded-2xl bg-slate-50/90 ring-1 ring-inset ring-slate-200/80 p-4">
      <div className="relative rounded-2xl bg-white p-2.5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/[0.06]">
        <svg
          width="156"
          height="156"
          viewBox="0 0 164 164"
          role="img"
          aria-label="Non-scannable demo payment placeholder graphic"
          className="block"
        >
          <rect width="164" height="164" rx="12" fill="#F8FAFC" />
          {cells}
          <rect x="26" y="59" width="112" height="46" rx="12" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
          <text
            x="82"
            y="79"
            textAnchor="middle"
            fill="#92400E"
            fontFamily="Inter, Arial, sans-serif"
            fontSize="11.5"
            fontWeight="800"
            letterSpacing="1"
          >
            DEMO ONLY
          </text>
          <text
            x="82"
            y="95"
            textAnchor="middle"
            fill="#B45309"
            fontFamily="Inter, Arial, sans-serif"
            fontSize="8.5"
            fontWeight="700"
          >
            NON-SCANNABLE
          </text>
        </svg>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
        <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0" />
        <span>Placeholder ({amountLabel}) — No real payment</span>
      </div>
      <p className="mt-1 text-[11px] text-slate-500 text-center max-w-[220px]">
        <QrCode className="inline h-3 w-3 mr-1 -mt-0.5 text-slate-400" />
        Connect Razorpay or real UPI QR in production.
      </p>
    </div>
  );
}
