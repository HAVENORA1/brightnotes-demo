import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';

export function NotFoundPage() {
  return (
    <StudentLayout>
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-white ring-1 ring-slate-900/[0.07] shadow-xs text-[#254EDB] flex items-center justify-center">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold text-slate-950">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          This route doesn&apos;t exist in the BrightNotes demo.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <Link
            to="/"
            className="h-10 inline-flex items-center rounded-full bg-slate-950 px-5 text-[13px] font-semibold text-white hover:bg-[#254EDB] transition"
          >
            Go home
          </Link>
          <Link
            to="/notes"
            className="h-10 inline-flex items-center rounded-full bg-white ring-1 ring-slate-900/[0.08] px-5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Browse notes
          </Link>
        </div>
      </div>
    </StudentLayout>
  );
}
