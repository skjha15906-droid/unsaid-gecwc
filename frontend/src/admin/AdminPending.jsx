import { useEffect, useState } from 'react';
import { Check, X, Trash2, Clock } from 'lucide-react';
import { adminService } from '../services/api';
import { CATEGORY_STYLES } from '../constants/categories';

export default function AdminPending() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  function loadPending() {
    setLoading(true);
    adminService
      .getPending()
      .then((d) => setItems(d.confessions || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadPending();
  }, []);

  async function handleAction(id, action) {
    setBusyId(id);
    try {
      if (action === 'approve') await adminService.approveConfession(id);
      if (action === 'reject') await adminService.rejectConfession(id);
      if (action === 'delete') await adminService.deleteConfession(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Pending Confessions</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Review every submission before it appears on the public feed.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading pending queue...</p>
      ) : items.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-zinc-400">
          All caught up! No pending confessions in the queue.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="glass-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-200">{item.anonLabel}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(item.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                    CATEGORY_STYLES[item.category] || CATEGORY_STYLES.Other
                  }`}
                >
                  {item.category}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-100">
                {item.content}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/5 pt-4">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleAction(item.id, 'approve')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/20 px-3.5 py-2 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-600/30"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleAction(item.id, 'reject')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600/20 px-3.5 py-2 text-xs font-medium text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-600/30"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleAction(item.id, 'delete')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 px-3.5 py-2 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-600/30"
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
