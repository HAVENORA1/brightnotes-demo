import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { useApp } from '../context/AppContext';

export function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    examTarget: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      register(form);
      if (redirect && redirect.startsWith('/')) {
        navigate(redirect, { replace: true });
      } else {
        navigate('/student', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-md px-4 sm:px-6 py-10 sm:py-16">
        <div className="rounded-[26px] surface-elevated p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[10.5px] font-semibold text-slate-600 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Demo account
          </span>
          <h1 className="font-display text-2xl font-extrabold text-slate-950">
            Create student account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Saved locally in your browser to test checkout and unlocking.
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-rose-50 ring-1 ring-inset ring-rose-500/20 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-rose-700 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Aanya Gupta"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email address *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="aanya@example.com"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Class / Exam
                </label>
                <input
                  type="text"
                  value={form.examTarget}
                  onChange={(e) => setForm({ ...form, examTarget: e.target.value })}
                  placeholder="NEET 2027"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password (min 6 chars) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Choose a password"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-slate-950 text-sm font-semibold text-white hover:bg-[#254EDB] transition inline-flex items-center justify-center gap-2"
            >
              Create account
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-[13px] text-slate-500 text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#254EDB] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </StudentLayout>
  );
}
