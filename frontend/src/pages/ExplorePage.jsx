import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Flame, Clock } from 'lucide-react';
import { confessionService } from '../services/api';
import ConfessionCard from '../components/ConfessionCard';
import CategoryFilter from '../components/CategoryFilter';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ReportModal from '../components/ReportModal';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSort = searchParams.get('sort') === 'trending' ? 'trending' : 'latest';

  const [sort, setSort] = useState(initialSort);
  const [category, setCategory] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [confessions, setConfessions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportTarget, setReportTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    confessionService
      .getAll({
        sort,
        category: category === 'All' ? undefined : category,
        search: searchQuery || undefined,
        page,
        limit: 10,
      })
      .then((data) => {
        if (active) {
          setConfessions(data.confessions || []);
          setPagination(data.pagination || { total: 0, totalPages: 1, hasMore: false });
        }
      })
      .catch(() => {
        if (active) setError('Unable to load confessions right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sort, category, searchQuery, page]);

  function handleSortChange(nextSort) {
    setSort(nextSort);
    setPage(1);
    setSearchParams(nextSort === 'trending' ? { sort: 'trending' } : {});
  }

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Explore Confessions</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Browse {pagination.total} approved stories from GECWC.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sort Switch */}
          <div className="inline-flex rounded-xl border border-white/10 bg-[#120d1d] p-1">
            <button
              type="button"
              onClick={() => handleSortChange('latest')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                sort === 'latest'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Latest
            </button>
            <button
              type="button"
              onClick={() => handleSortChange('trending')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                sort === 'trending'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Trending
            </button>
          </div>

          <search>
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <label htmlFor="explore-search" className="sr-only">
                Search confessions
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="explore-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search keyword..."
                  className="w-48 rounded-xl border border-white/10 bg-[#120d1d] py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none sm:w-60"
                />
              </div>
              <button type="submit" className="btn-secondary py-2 text-sm">
                Go
              </button>
            </form>
          </search>
        </div>
      </div>

      <div className="mt-6">
        <CategoryFilter
          selected={category}
          onChange={(cat) => {
            setCategory(cat);
            setPage(1);
          }}
        />
      </div>

      <div className="mt-8">
        {error ? (
          <div className="glass-card p-6 text-center text-sm text-rose-300">{error}</div>
        ) : loading ? (
          <LoadingSkeleton count={6} />
        ) : confessions.length === 0 ? (
          <EmptyState
            title="No confessions match your filters"
            description="Try selecting a different category or clearing your search query."
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {confessions.map((item) => (
                <ConfessionCard
                  key={item.id}
                  confession={item}
                  onReport={setReportTarget}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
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

      <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} />
    </div>
  );
}
