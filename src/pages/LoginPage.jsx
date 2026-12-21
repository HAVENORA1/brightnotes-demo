import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, GraduationCap, AlertCircle, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');
  const roleHint = searchParams.get('role');

  const [email, setEmail] = useState(roleHint === 'admin' ? 'admin@demo.com' : '');
  const [password, setPassword] = useState(roleHint === 'admin' ? 'Demo12345' : '');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const navigateAfterLogin = (user) => {
    if (redirect && redirect.startsWith('/')) {
      if (redirect.startsWith('/admin') && user.role !== 'admin') {
        navigate('/student', { replace: true });
        return;
      }
      navigate(redirect, { replace: true });
      return;
    }
    navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = login(email, password);
      navigateAfterLogin(user);
    } catch (err) {
      setError(err.message || 'Could not sign in.');
    }
  };

  const handleQuickDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    try {
      const user = login(demoEmail, demoPassword);
      navigateAfterLogin(user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="grid md:grid-cols-12 rounded-[28px] surface-elevated overflow-hidden">
          {/* Left Form */}
          <div className="md:col-span-7 p-6 sm:p-9">
            <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-slate-950">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to your library or switch into the teacher admin studio.
            </p>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-50 ring-1 ring-inset ring-rose-500/20 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-rose-700 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-10 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 transition"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-full bg-slate-950 text-sm font-semibold text-white hover:bg-[#254EDB] transition inline-flex items-center justify-center gap-2"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 text-[13px] text-slate-500">
              New student?{' '}
              <Link
                to={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'}
                className="font-semibold text-[#254EDB] hover:underline"
              >
                Create a demo account
              </Link>
            </p>
          </div>

          {/* Right Quick Demo Panel */}
          <div className="md:col-span-5 bg-gradient-to-br from-slate-950 via-[#172554] to-[#1E3A8A] p-6 sm:p-8 text-white flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-indigo-100">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                One-tap demo
              </span>
              <h2 className="mt-4 font-display text-xl font-bold">
                Preview both views
              </h2>
              <p className="mt-1.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Jump straight in with pre-filled sample credentials.
              </p>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('student@demo.com', 'Demo12345')}
                  className="w-full rounded-2xl bg-white/[0.08] ring-1 ring-white/15 hover:bg-white/[0.15] p-4 text-left transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-sm">
                      <GraduationCap className="h-4 w-4 text-amber-300" />
                      Student demo
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/60" />
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-300">
                    student@demo.com · Demo12345
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin@demo.com', 'Demo12345')}
                  className="w-full rounded-2xl bg-white/[0.08] ring-1 ring-white/15 hover:bg-white/[0.15] p-4 text-left transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-sm">
                      <ShieldCheck className="h-4 w-4 text-emerald-300" />
                      Admin / Teacher
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/60" />
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-300">
                    admin@demo.com · Demo12345
                  </p>
                </button>
              </div>
            </div>

            <p className="mt-6 text-[11px] text-slate-400 leading-relaxed">
              Local browser auth for demo preview only — not production-secure.
            </p>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
