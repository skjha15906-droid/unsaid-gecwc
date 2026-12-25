import { useEffect, useState } from 'react';
import { MessageSquare, Send, Flag, Clock, CheckCircle2 } from 'lucide-react';
import { confessionService } from '../services/api';

export default function CommentSection({ confessionId, onReportComment }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    confessionService
      .getComments(confessionId)
      .then((data) => {
        if (active) setComments(data.comments || []);
      })
      .catch(() => {
        if (active) setComments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [confessionId]);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed.length < 2) {
      setError('Comment must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    setError('');
    setStatusMsg('');
    try {
      const res = await confessionService.addComment(confessionId, trimmed);
      setContent('');
      setStatusMsg(res.message || 'Your comment has been submitted for moderation.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit comment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="glass-card p-5 sm:p-6" aria-labelledby="comments-heading">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-purple-400" aria-hidden="true" />
        <h2 id="comments-heading" className="font-display text-lg font-semibold text-white">
          Anonymous Comments ({comments.length})
        </h2>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div>
          <label htmlFor="comment-input" className="sr-only">
            Write an anonymous comment
          </label>
          <textarea
            id="comment-input"
            name="content"
            rows={3}
            minLength={2}
            maxLength={500}
            required
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (error) setError('');
            }}
            placeholder="Share a supportive or witty anonymous reply (moderated before display)..."
            className="w-full rounded-xl border border-white/10 bg-[#0b0813] px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-zinc-500">
            <span>All comments are reviewed by moderators before appearing.</span>
            <span>{content.length}/500</span>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        {statusMsg && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={submitting} className="btn-primary text-sm">
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Submitting...' : 'Post Anonymous Comment'}
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="mt-6 space-y-3 border-t border-white/5 pt-5">
        {loading ? (
          <p className="text-sm text-zinc-400">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No approved comments yet. Be the first to leave a kind or funny reply!
          </p>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-colors hover:border-purple-500/20"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-purple-300">{c.anonLabel}</span>
                  <span className="text-zinc-600">•</span>
                  <span className="flex items-center gap-1 text-zinc-500">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {new Date(c.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
                {onReportComment && (
                  <button
                    type="button"
                    onClick={() => onReportComment(c.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-zinc-500 hover:bg-rose-500/10 hover:text-rose-300"
                    title="Report comment"
                  >
                    <Flag className="h-3 w-3" aria-hidden="true" />
                    Report
                  </button>
                )}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                {c.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
