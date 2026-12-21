import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { NoteCard } from '../components/notes/NoteCard';
import { EmptyState } from '../components/ui/EmptyState';
import { SUBJECTS } from '../data/seedData';
import { useApp } from '../context/AppContext';

export function CatalogPage() {
  const { enabledNotes } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [subject, setSubject] = useState(searchParams.get('subject') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [maxPrice, setMaxPrice] = useState('all');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
    const s = searchParams.get('subject');
    if (s) setSubject(s);
    const so = searchParams.get('sort');
    if (so) setSort(so);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = enabledNotes.filter((n) => {
      if (subject !== 'All' && n.subject !== subject) return false;
      if (maxPrice !== 'all' && n.price > Number(maxPrice)) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.examLevel.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        (n.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sort === 'popular') {
      list = [...list].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
    } else if (sort === 'latest') {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === 'price_asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else {
      list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.salesCount - a.salesCount);
    }
    return list;
  }, [enabledNotes, query, subject, sort, maxPrice]);

  const clearFilters = () => {
    setQuery('');
    setSubject('All');
    setSort('featured');
    setMaxPrice('all');
    setSearchParams({});
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-[32px] font-extrabold text-slate-950">
            All Study Notes
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter by subject, price, or search keywords. Free sample PDF on every note.
          </p>
        </div>

        {/* Clean Filter Surface */}
        <div className="rounded-[22px] surface-card p-4 space-y-3.5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, exam, chapter..."
                className="h-10 w-full rounded-full border border-slate-200/90 bg-slate-50/80 pl-10 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                aria-label="Filter by price"
                className="h-10 w-full rounded-full border border-slate-200/90 bg-slate-50/80 px-4 text-sm font-medium text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none transition"
              >
                <option value="all">Any price</option>
                <option value="199">Under ₹200</option>
                <option value="250">Up to ₹250</option>
                <option value="300">Up to ₹300</option>
              </select>
            </div>

            <div className="md:col-span-3 relative">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort notes"
                className="h-10 w-full rounded-full border border-slate-200/90 bg-slate-50/80 pl-9 pr-4 text-sm font-medium text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none transition"
              >
                <option value="featured">Featured</option>
                <option value="popular">Most popular</option>
                <option value="latest">Latest</option>
                <option value="price_asc">Price: Low to high</option>
                <option value="price_desc">Price: High to low</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
            {['All', ...SUBJECTS].map((subj) => (
              <button
                type="button"
                key={subj}
                onClick={() => setSubject(subj)}
                className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-medium transition-all duration-200 ${
                  subject === subj
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-950'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>

        {/* Results Meta */}
        <div className="mt-5 mb-4 flex items-center justify-between text-xs sm:text-[13px] text-slate-500">
          <span>
            <strong className="text-slate-900 tabular-nums">{filtered.length}</strong>{' '}
            {filtered.length === 1 ? 'note' : 'notes'}
          </span>
          {(query || subject !== 'All' || maxPrice !== 'all') && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-[#254EDB] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {filtered.length ? (
          <div
            key={`${subject}-${sort}-${maxPrice}`}
            className="animate-page-in grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filtered.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No matching study notes"
            description="Try clearing your search or picking a different subject."
            action={
              <button
                type="button"
                onClick={clearFilters}
                className="h-9 px-5 rounded-full bg-slate-950 text-xs sm:text-sm font-semibold text-white hover:bg-[#254EDB] transition"
              >
                Show all notes
              </button>
            }
          />
        )}
      </div>
    </StudentLayout>
  );
}
