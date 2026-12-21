import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto z-[70] flex flex-col gap-2 pointer-events-none sm:w-[360px]">
      {toasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';
        const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;
        return (
          <div
            key={t.id}
            className="animate-toast-in pointer-events-auto flex items-start gap-2.5 rounded-2xl px-4 py-3 bg-slate-950/92 backdrop-blur-xl text-white shadow-[0_12px_36px_-10px_rgba(15,23,42,0.4)] ring-1 ring-white/10 text-[13px]"
          >
            <Icon
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                isSuccess ? 'text-emerald-400' : isError ? 'text-rose-400' : 'text-indigo-300'
              }`}
            />
            <span className="flex-1 font-medium leading-snug text-slate-100">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white p-0.5 shrink-0 transition"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
