import React, { useState } from 'react';
import {
  RotateCcw,
  ShieldAlert,
  Database,
  Cloud,
  CreditCard,
  Lock,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { PAYMENT_PROVIDERS } from '../../services/payment';

export function AdminSettingsPage() {
  const { resetDemoData } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const stack = [
    {
      icon: Cloud,
      layer: 'Hosting & Edge Routing',
      demo: 'Vite Dev / Local Static Build',
      production: 'Cloudflare Pages (public/_redirects included)',
    },
    {
      icon: Database,
      layer: 'Relational Database',
      demo: 'Browser localStorage (brightnotes_demo_store_v1)',
      production: 'Cloudflare D1 (SQLite schema ready in docs/schema.sql)',
    },
    {
      icon: Lock,
      layer: 'Private PDFs & Receipts',
      demo: 'IndexedDB opaque keys + on-the-fly PDF generator',
      production: 'Cloudflare R2 private bucket streamed via authenticated Worker',
    },
    {
      icon: CreditCard,
      layer: 'Payment Gateway',
      demo: 'Simulated manual UPI proof (placeholder ID only)',
      production: 'Razorpay Checkout + HMAC-SHA256 webhook verification',
    },
  ];

  return (
    <AdminLayout
      title="Architecture & Demo Controls"
      subtitle="Future Cloudflare + Razorpay readiness checklist and demo reset control"
    >
      <div className="space-y-6">
        <div className="rounded-[22px] bg-amber-50/75 ring-1 ring-inset ring-amber-500/20 p-5 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950">
            <h2 className="font-display font-bold">Demo Security Boundary Notice</h2>
            <p className="mt-1 text-xs sm:text-sm text-amber-900 leading-relaxed">
              This demo runs 100% client-side in your browser using localStorage and IndexedDB. Do <strong>not</strong> deploy it as-is for real students or real payments. Connect the modular service layer in <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">src/services/api.js</code> to Cloudflare Workers before going live.
            </p>
          </div>
        </div>

        {/* Payment Providers Status */}
        <section className="rounded-[22px] surface-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-extrabold text-slate-900 mb-4">
            Payment Provider Architecture
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.values(PAYMENT_PROVIDERS).map((provider) => {
              const active = provider.status === 'active_demo';
              return (
                <div
                  key={provider.id}
                  className={`rounded-2xl border p-4 ${
                    active ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-sm font-bold text-slate-900">{provider.label}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {active ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {active ? 'ACTIVE (DEMO)' : 'PLANNED'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{provider.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cloudflare Migration Table */}
        <section className="rounded-[22px] surface-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-extrabold text-slate-900 mb-4">
            Demo → Cloudflare Production Mapping
          </h2>
          <div className="divide-y divide-slate-100">
            {stack.map(({ icon: Icon, layer, demo, production }) => (
              <div key={layer} className="py-3.5 grid gap-2 md:grid-cols-12 items-start">
                <div className="md:col-span-4 flex items-center gap-2.5 font-semibold text-sm text-slate-900">
                  <span className="h-8 w-8 rounded-lg bg-indigo-50 text-[#254EDB] inline-flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </span>
                  {layer}
                </div>
                <div className="md:col-span-4 text-xs text-slate-500">
                  <span className="font-bold text-slate-700 block md:hidden">Demo</span>
                  {demo}
                </div>
                <div className="md:col-span-4 text-xs font-medium text-emerald-800">
                  <span className="font-bold text-slate-700 block md:hidden">Production Target</span>
                  {production}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Reset Demo Data */}
        <section className="rounded-[22px] surface-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Reset Demo Store
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Restore the initial 10 sample notes, 5 sample students, orders, receipts, and download logs. Clears any uploaded demo PDFs from IndexedDB.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-9 px-4 rounded-full border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 inline-flex items-center justify-center gap-1.5 shrink-0 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset demo data
          </button>
        </section>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        tone="danger"
        title="Reset All Demo Data?"
        message="This will wipe local test orders, edits, and uploaded demo PDFs, restoring the original BrightNotes sample dataset."
        confirmLabel="Yes, Reset Data"
      />
    </AdminLayout>
  );
}
