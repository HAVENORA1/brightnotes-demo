import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Upload,
  Unlock,
  CheckCircle2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { NoteCard } from '../components/notes/NoteCard';
import { NoteCover } from '../components/ui/NoteCover';
import { SUBJECTS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';

const SORT_TABS = [
  { id: 'featured', label: 'Featured' },
  { id: 'popular', label: 'Popular' },
  { id: 'latest', label: 'Latest' },
  { id: 'all', label: 'All' },
];

export function HomePage() {
  const { enabledNotes } = useApp();
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [sortTab, setSortTab] = useState('featured');
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const spotlight = useMemo(
    () => enabledNotes.find((n) => n.isFeatured) || enabledNotes[0],
    [enabledNotes]
  );

  const visibleNotes = useMemo(() => {
    let list =
      selectedSubject === 'All'
        ? [...enabledNotes]
        : enabledNotes.filter((n) => n.subject === selectedSubject);

    if (sortTab === 'featured' && selectedSubject === 'All') {
      list = list.filter((n) => n.isFeatured);
    } else if (sortTab === 'popular') {
      list.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
    } else if (sortTab === 'latest') {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || (b.salesCount || 0) - (a.salesCount || 0));
    }
    return list.slice(0, 8);
  }, [enabledNotes, selectedSubject, sortTab]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/notes?q=${encodeURIComponent(q)}` : '/notes');
  };

  return (
    <StudentLayout>
      {/* Minimal Modern Hero */}
      <section className="hero-mesh border-b border-slate-900/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 ring-1 ring-slate-900/[0.08] px-3 py-1 text-[11.5px] font-medium text-slate-700 shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#254EDB]" />
              Study Notes Store · WhatsApp Community Portal
            </span>

            <h1 className="mt-5 font-display text-[32px] sm:text-[48px] lg:text-[54px] font-extrabold tracking-[-0.035em] text-slate-950 leading-[1.06]">
              Study notes,{' '}
              <span className="text-[#254EDB]">verified &amp; unlocked</span>{' '}
              without the chat chaos.
            </h1>

            <p className="mt-4 text-[15px] sm:text-[17px] text-slate-500 max-w-xl leading-relaxed">
              Browse exam-ready PDFs, preview sample pages free, submit simulated payment proof, and access every unlocked note inside one clean library.
            </p>

            {/* Sleek Pill Search */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex items-center gap-2 max-w-xl rounded-full bg-white p-1.5 ring-1 ring-slate-900/[0.09] shadow-[0_8px_28px_-12px_rgba(15,23,42,0.12)] focus-within:ring-2 focus-within:ring-indigo-500/30 transition-all"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search notes or subjects..."
                  className="h-10 sm:h-11 w-full rounded-full bg-transparent pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-10 sm:h-11 inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 px-5 text-[13px] font-semibold text-white hover:bg-[#254EDB] transition-colors shrink-0"
              >
                Search
                <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />
              </button>
            </form>

            {/* Calm Trust Line */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {enabledNotes.length} curated PDF packs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#254EDB]" />
                Gated downloads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Instant unlock on approval
              </span>
            </div>
          </div>

          {/* Clean Spotlight Card */}
          {spotlight && (
            <div className="lg:col-span-5 hidden sm:block">
              <Link
                to={`/notes/${spotlight.id}`}
                className="group block mx-auto max-w-[400px] rounded-[24px] surface-elevated p-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_48px_-18px_rgba(15,23,42,0.18)]"
              >
                <NoteCover note={spotlight} className="aspect-[16/10] w-full" />
                <div className="px-1 pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#254EDB]">
                        Featured pick
                      </p>
                      <h3 className="mt-1 font-display text-[17px] font-bold text-slate-950 line-clamp-1">
                        {spotlight.title}
                      </h3>
                    </div>
                    <span className="font-display text-xl font-extrabold text-slate-950 tabular-nums shrink-0">
                      {formatINR(spotlight.price)}
                    </span>
                  </div>
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <FileText className="h-3.5 w-3.5 text-slate-400" />
                      {spotlight.pages} pages · Free sample
                    </span>
                    <span className="font-semibold text-slate-900 group-hover:text-[#254EDB] transition inline-flex items-center gap-1">
                      Preview <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Unified Interactive Collection (no duplicate rows) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-slate-950">
              Explore notes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter by subject or switch view — every note includes a free sample PDF.
            </p>
          </div>

          {/* Segmented Sort Control */}
          <div className="inline-flex self-start sm:self-auto items-center gap-0.5 rounded-full bg-slate-200/60 p-1">
            {SORT_TABS.map((tab) => {
              const active = sortTab === tab.id;
              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setSortTab(tab.id)}
                  className={`h-8 rounded-full px-3.5 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Subject Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-6">
          {['All', ...SUBJECTS].map((subject) => {
            const active = selectedSubject === subject;
            return (
              <button
                type="button"
                key={subject}
                onClick={() => setSelectedSubject(subject)}
                className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'bg-white text-slate-600 ring-1 ring-slate-900/[0.08] hover:text-slate-950 hover:ring-slate-900/20'
                }`}
              >
                {subject}
              </button>
            );
          })}
        </div>

        {visibleNotes.length ? (
          <div
            key={`${selectedSubject}-${sortTab}`}
            className="animate-page-in grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 p-10 text-center text-sm text-slate-500">
            No active notes in {selectedSubject} right now.
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <Link
            to="/notes"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[13px] font-semibold text-slate-800 ring-1 ring-slate-900/[0.09] hover:ring-slate-900/20 hover:bg-slate-50 transition shadow-xs"
          >
            Browse full catalog ({enabledNotes.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Clean 3-Step Workflow */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="rounded-[28px] surface-card p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-lg">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#254EDB]">
                How it works
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-[28px] font-extrabold text-slate-950">
                Three simple steps from preview to PDF
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/login?role=admin"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200/80 transition"
              >
                Try admin panel
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: Search,
                title: 'Preview before buying',
                desc: 'Read the chapter list and open a watermarked sample PDF on any subject note.',
              },
              {
                step: '02',
                icon: Upload,
                title: 'Submit demo proof',
                desc: 'Enter a demo transaction ID and receipt image — or tap Quick Fill to test in one click.',
              },
              {
                step: '03',
                icon: Unlock,
                title: 'Approve & auto-unlock',
                desc: 'Teacher approves inside Admin Studio, instantly unlocking the full PDF in My Library.',
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div
                key={step}
                className="rounded-2xl bg-slate-50/80 ring-1 ring-slate-900/[0.04] p-5 transition-colors hover:bg-slate-100/70"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="h-9 w-9 rounded-xl bg-white ring-1 ring-slate-900/[0.06] text-[#254EDB] inline-flex items-center justify-center shadow-xs">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    {step}
                  </span>
                </div>
                <h3 className="font-display text-[15px] font-bold text-slate-950">{title}</h3>
                <p className="mt-1.5 text-[13px] text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </StudentLayout>
  );
}
