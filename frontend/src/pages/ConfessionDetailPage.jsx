import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ThumbsUp, ThumbsDown, Flag, Clock } from 'lucide-react';
import { confessionService } from '../services/api';
import { CATEGORY_STYLES } from '../constants/categories';
import CommentSection from '../components/CommentSection';
import ReportModal from '../components/ReportModal';

export default function ConfessionDetailPage() {
  const { id } = useParams();
  const [confession, setConfession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reacting, setReacting] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    confessionService
      .getById(id)
      .then((data) => {
        if (active) setConfession(data.confession);
      })
      .catch(() => {
        if (active) setError('This confession does not exist or has not been approved.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleReaction(type) {
    if (!confession || reacting) return;
    setReacting(true);
    try {
      const data = await confessionService.react(confession.id, type);
      setConfession((prev) => ({
        ...prev,
        likesCount: data.likesCount,
        dislikesCount: data.dislikesCount,
        userReaction: data.userReaction,
      }));
    } finally {
      setReacting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="glass-card animate-pulse p-8">
          <div className="h-5 w-36 rounded bg-white/10" />
          <div className="mt-6 space-y-3">
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-5/6 rounded bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !confession) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="glass-card p-8">
          <h1 className="font-display text-xl font-bold text-white">Confession Unavailable</h1>
          <p className="mt-2 text-sm text-zinc-400">{error}</p>
          <Link to="/explore" className="btn-primary mt-6 text-sm">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const badgeStyle = CATEGORY_STYLES[confession.category] || CATEGORY_STYLES.Other;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition-colors hover:text-purple-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to feed
      </Link>

      <article className="glass-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 text-sm font-bold text-purple-200 ring-1 ring-purple-500/40">
              {confession.anonLabel?.slice(0, 1) || 'A'}
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{confession.anonLabel}</p>
              <p className="flex items-center gap-1 text-xs text-zinc-500">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {new Date(confession.createdAt).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <span className={`rounded-full border px-3.5 py-1 text-xs font-medium ${badgeStyle}`}>
            {confession.category}
          </span>
        </div>

        <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-zinc-100 sm:text-lg">
          {confession.content}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleReaction('like')}
              disabled={reacting}
              aria-pressed={confession.userReaction === 'like'}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                confession.userReaction === 'like'
                  ? 'bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/50'
                  : 'bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <ThumbsUp className="h-4 w-4" aria-hidden="true" />
              <span>{confession.likesCount}</span>
            </button>

            <button
              type="button"
              onClick={() => handleReaction('dislike')}
              disabled={reacting}
              aria-pressed={confession.userReaction === 'dislike'}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                confession.userReaction === 'dislike'
                  ? 'bg-pink-500/25 text-pink-200 ring-1 ring-pink-400/50'
                  : 'bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <ThumbsDown className="h-4 w-4" aria-hidden="true" />
              <span>{confession.dislikesCount}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setReportTarget({ type: 'confession', id: confession.id })}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            Report Confession
          </button>
        </div>
      </article>

      <CommentSection
        confessionId={confession.id}
        onReportComment={(commentId) => setReportTarget({ type: 'comment', id: commentId })}
      />

      <ReportModal
        target={reportTarget}
        confessionId={confession.id}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
