import { useEffect, useState } from 'react';
import { ShieldAlert, Trash2, CheckCircle2 } from 'lucide-react';
import { adminService } from '../services/api';

export default function AdminReports() {
  const [statusFilter, setStatusFilter] = useState('open');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    setLoading(true);
    adminService
      .getReports(statusFilter)
      .then((d) => setReports(d.reports || []))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  async function handleResolve(id, action) {
    setBusyId(id);
    try {
      await adminService.resolveReport(id, action);
      setReports((prev) => prev.filter((r) => r.id !== id));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Reports Queue</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Inspect flagged confessions and comments and take moderation action.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-[#120d1d] p-1">
          {['open', 'resolved', 'dismissed'].map((s) => (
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
        <p className="text-sm text-zinc-400">Loading reports...</p>
      ) : reports.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-zinc-400">
          No {statusFilter} reports.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="glass-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <span className="text-sm font-semibold text-rose-300">{r.reason}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] uppercase text-zinc-400">
                    {r.targetType}
                  </span>
                </div>
                <span className="text-xs text-zinc-500">
                  {new Date(r.createdAt).toLocaleString('en-IN')}
                </span>
              </div>

              {r.details && (
                <p className="mt-2 text-xs text-zinc-400">Reporter note: {r.details}</p>
              )}

              <div className="mt-3 rounded-xl border border-white/5 bg-[#0b0813] p-3.5 text-sm text-zinc-200">
                {r.target ? r.target.content : <span className="text-zinc-500">Target removed</span>}
              </div>

              {statusFilter === 'open' && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleResolve(r.id, 'remove_target')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 px-3.5 py-2 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-600/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Content &amp; Resolve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleResolve(r.id, 'dismiss')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Dismiss Report
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
