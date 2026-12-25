import { useEffect, useState } from 'react';
import { Trash2, Search, ThumbsUp, MessageSquare, Flag } from 'lucide-react';
import { adminService } from '../services/api';
import { CATEGORY_STYLES } from '../constants/categories';

export default function AdminPublished() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  function loadPublished(q = '') {
    setLoading(true);
    adminService
      .getPublished(q)
      .then((d) => setItems(d.confessions || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadPublished();
  }, []);

  async function handleDelete(id) {
    setBusyId(id);
    try {
      await adminService.deleteConfession(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Published Confessions</h1>
          <p className="mt-1 text-sm text-zinc-400">
            View approved confessions and remove any inappropriate posts.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadPublished(search);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search published..."
              className="rounded-xl border border-white/10 bg-[#120d1d] py-2 pl-9 pr-3 text-sm text-zinc-100 focus:border-purple-500 focus:outline-none"
            />
          </div>
          <button type="submit" className="btn-secondary py-2 text-xs">
            Filter
          </button>
        </form>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading published confessions...</p>
      ) : items.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-zinc-400">
          No published confessions found.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="glass-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-200">{item.anonLabel}</span>
                  <span>•</span>
                  <span>{new Date(item.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                    CATEGORY_STYLES[item.category] || CATEGORY_STYLES.Other
                  }`}
                >
                  {item.category}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                {item.content}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-3">
                <div className="flex items-center gap-4 text-xs text-zinc-400">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" /> {item.likesCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" /> {item.commentsCount}
                  </span>
                  <span className="flex items-center gap-1 text-rose-300">
                    <Flag className="h-3.5 w-3.5" /> {item.reportsCount} reports
                  </span>
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 px-3 py-1.5 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-600/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Post
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
