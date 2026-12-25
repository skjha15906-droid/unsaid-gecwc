import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, MessageSquare, Flag, Clock, ArrowUpRight } from 'lucide-react';
import { CATEGORY_STYLES } from '../constants/categories';
import { confessionService } from '../services/api';

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ConfessionCard({ confession, onReport, compact = false }) {
  const [likes, setLikes] = useState(confession.likesCount || 0);
  const [dislikes, setDislikes] = useState(confession.dislikesCount || 0);
  const [userReaction, setUserReaction] = useState(confession.userReaction || null);
  const [reacting, setReacting] = useState(false);

  const badgeStyle = CATEGORY_STYLES[confession.category] || CATEGORY_STYLES.Other;

  async function handleReaction(type) {
    if (reacting) return;
    setReacting(true);
    try {
      const data = await confessionService.react(confession.id, type);
      setLikes(data.likesCount);
      setDislikes(data.dislikesCount);
      setUserReaction(data.userReaction);
    } catch {
      // Silently ignore rate-limit or transient errors
    } finally {
      setReacting(false);
    }
  }

  return (
    <article className="glass-card-hover group flex flex-col justify-between p-5 sm:p-6">
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/25 to-pink-500/25 text-xs font-bold text-purple-200 ring-1 ring-purple-500/30">
              {confession.anonLabel?.slice(0, 1) || 'A'}
            </span>
            <div>
              <p className="text-sm font-medium text-zinc-200">{confession.anonLabel}</p>
              <p className="flex items-center gap-1 text-xs text-zinc-500">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <time dateTime={confession.createdAt}>{formatDate(confession.createdAt)}</time>
              </p>
            </div>
          </div>

          <span className={`rounded-full border px-3 py-1 text-xs font-medium ${badgeStyle}`}>
            {confession.category}
          </span>
        </div>

        {/* Body */}
        <Link to={`/confessions/${confession.id}`} className="mt-4 block">
          <p
            className={`whitespace-pre-line text-[15px] leading-relaxed text-zinc-200 transition-colors group-hover:text-white ${
              compact ? 'line-clamp-4' : ''
            }`}
          >
            {confession.content}
          </p>
        </Link>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleReaction('like')}
            disabled={reacting}
            aria-pressed={userReaction === 'like'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
              userReaction === 'like'
                ? 'bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/50'
                : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{likes}</span>
          </button>

          <button
            type="button"
            onClick={() => handleReaction('dislike')}
            disabled={reacting}
            aria-pressed={userReaction === 'dislike'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
              userReaction === 'dislike'
                ? 'bg-pink-500/25 text-pink-200 ring-1 ring-pink-400/50'
                : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dislikes}</span>
          </button>

          <Link
            to={`/confessions/${confession.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-200"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{confession.commentsCount || 0}</span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          {onReport && (
            <button
              type="button"
              onClick={() => onReport({ type: 'confession', id: confession.id })}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
              title="Report confession"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Report</span>
            </button>
          )}
          <Link
            to={`/confessions/${confession.id}`}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-purple-300 transition-colors hover:bg-purple-500/10"
          >
            <span>Open</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
