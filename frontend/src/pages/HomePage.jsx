import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PenLine,
  Flame,
  Sparkles,
  Search,
  ShieldAlert,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { confessionService } from '../services/api';
import ConfessionCard from '../components/ConfessionCard';
import CategoryFilter from '../components/CategoryFilter';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ReportModal from '../components/ReportModal';

const GUIDELINES = [
  'No bullying, harassment, or targeted intimidation of any student or faculty.',
  'No threats, hate speech, or discrimination of any kind.',
  'Never disclose personal information (names, phone numbers, hostel rooms, social handles).',
  'No defamation, false accusations, or character assassination.',
  'No impersonation of any individual or campus organization.',
  'No explicit, NSFW, or illegal content.',
];

export default function HomePage() {
  const [trending, setTrending] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingLatest, setLoadingLatest] = useState(true);
  const [category, setCategory] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, hasMore: false });
  const [reportTarget, setReportTarget] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingTrending(true);
    confessionService
      .getAll({ sort: 'trending', limit: 2, page: 1 })
      .then((data) => {
        if (active) setTrending(data.confessions || []);
      })
      .catch(() => {
        if (active) setTrending([]);
      })
      .finally(() => {
        if (active) setLoadingTrending(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingLatest(true);
    setError('');
    confessionService
      .getAll({
        sort: 'latest',
        category: category === 'All' ? undefined : category,
        search: searchQuery || undefined,
        page,
        limit: 6,
      })
      .then((data) => {
        if (active) {
          setLatest(data.confessions || []);
          setPagination(data.pagination || { totalPages: 1, hasMore: false });
        }
      })
      .catch(() => {
        if (active) setError('Failed to load confessions. Please try again.');
      })
      .finally(() => {
        if (active) setLoadingLatest(false);
      });
    return () => {
      active = false;
    };
  }, [category, searchQuery, page]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  }

  function handleCategoryChange(cat) {
    setCategory(cat);
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero Section */}
      <section className="relative py-14 text-center sm:py-20">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-medium text-purple-200">
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden="true" />
          Your Campus. Your Stories. Your Identity.
        </div>

        <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Some stories deserve to be{' '}
          <span className="gradient-text">heard.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          A moderated anonymous confession space for Government Engineering College West Champaran.
          Share campus moments, unspoken crushes, hostel chaos, and honest thoughts — without
          attaching your name.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/submit" className="btn-primary px-6 py-3 text-base">
            <PenLine className="h-4 w-4" aria-hidden="true" />
            Share Your Confession
          </Link>
          <Link to="/explore" className="btn-secondary px-6 py-3 text-base">
            Explore Feed
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-purple-400" aria-hidden="true" />
            No login or email required to post
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden="true" />
            Human-moderated before publishing
          </span>
        </div>
      </section>

      {/* Trending Confessions */}
      <section className="mt-4" aria-labelledby="trending-heading">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 id="trending-heading" className="font-display text-xl font-bold text-white sm:text-2xl">
              Trending on Campus
            </h2>
          </div>
          <Link
            to="/explore?sort=trending"
            className="text-xs font-medium text-purple-300 hover:text-purple-200"
          >
            View all trending →
          </Link>
        </div>

        {loadingTrending ? (
          <LoadingSkeleton count={2} />
        ) : trending.length === 0 ? (
          <EmptyState
            title="No trending confessions yet"
            description="Once approved confessions receive likes and comments, the top stories will appear here."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {trending.map((item) => (
              <ConfessionCard
                key={item.id}
                confession={item}
                compact
                onReport={setReportTarget}
              />
            ))}
          </div>
        )}
      </section>

      {/* Latest Approved Confessions */}
      <section className="mt-16" aria-labelledby="latest-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="latest-heading" className="font-display text-xl font-bold text-white sm:text-2xl">
              Latest Confessions
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Approved stories from across GECWC.
            </p>
          </div>

          <search>
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <label htmlFor="home-search" className="sr-only">
                Search confessions
              </label>
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="home-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search stories..."
                  className="w-full rounded-xl border border-white/10 bg-[#120d1d] py-2 pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-secondary py-2 text-sm">
                Search
              </button>
            </form>
          </search>
        </div>

        <div className="mt-5">
          <CategoryFilter selected={category} onChange={handleCategoryChange} />
        </div>

        <div className="mt-6">
          {error ? (
            <div className="glass-card p-6 text-center text-sm text-rose-300">{error}</div>
          ) : loadingLatest ? (
            <LoadingSkeleton count={4} />
          ) : latest.length === 0 ? (
            <EmptyState
              title="No matching confessions"
              description="Try clearing your search or switching categories, or submit your own story."
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {latest.map((item) => (
                  <ConfessionCard
                    key={item.id}
                    confession={item}
                    compact
                    onReport={setReportTarget}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary text-sm"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-zinc-400">
                    Page {page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={!pagination.hasMore}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-secondary text-sm"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Community Guidelines Section */}
      <section className="mt-20" aria-labelledby="guidelines-heading">
        <div className="glass-card relative overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-300">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Safety &amp; Respect First
              </div>
              <h2 id="guidelines-heading" className="mt-3 font-display text-2xl font-bold text-white">
                Community Guidelines
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Anonymity is for honest expression, never for harming others. Every confession and
                comment is reviewed before appearing publicly.
              </p>
            </div>
            <Link to="/about" className="btn-secondary shrink-0 text-sm">
              Read Full Policy
            </Link>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDELINES.map((rule) => (
              <li
                key={rule}
                className="flex items-start gap-2.5 rounded-xl border border-white/5 bg-white/[0.02] p-3.5 text-xs leading-relaxed text-zinc-300"
              >
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-purple-400 to-pink-400" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ReportModal
        target={reportTarget}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
