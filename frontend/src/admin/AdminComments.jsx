import { useEffect, useState } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import { adminService } from '../services/api';

export default function AdminComments() {
  const [statusFilter, setStatusFilter] = useState('pending');
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    setLoading(true);
    adminService
      .getComments(statusFilter)
      .then((d) => setComments(d.comments || []))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  async function handleAction(id, action) {
    setBusyId(id);
    try {
      if (action === 'approve') await adminService.approveComment(id);
      if (action === 'reject') await adminService.rejectComment(id);
      if (action === 'delete') await adminService.deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Comments Moderation</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Approve or reject anonymous comments before they are visible to the campus.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-[#120d1d] p-1">
          {['pending', 'approved', 'rejected'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                statusFilter === s ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-zinc-400">
          No {statusFilter} comments found.
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c.id} className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold text-purple-300">{c.anonLabel}</span>
                <span>{new Date(c.createdAt).toLocaleString('en-IN')}</span>
              </div>

              <p className="mt-2.5 text-sm text-zinc-100">{c.content}</p>

              {c.confession && (
                <p className="mt-2 rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-zinc-400">
                  On confession ({c.confession.category}): &ldquo;{c.confession.content}...&rdquo;
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {statusFilter !== 'approved' && (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => handleAction(c.id, 'approve')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/20 px-3 py-1.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-600/30"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {statusFilter !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => handleAction(c.id, 'reject')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600/20 px-3 py-1.5 text-xs font-medium text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-600/30"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === c.id}
                  onClick={() => handleAction(c.id, 'delete')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 px-3 py-1.5 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-600/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
