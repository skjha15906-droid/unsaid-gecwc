import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle, Flag, MessageSquare, Heart } from 'lucide-react';
import { adminService } from '../services/api';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading dashboard overview...</p>;
  }

  const stats = data?.stats || {};
  const cards = [
    {
      label: 'Total Approved',
      value: stats.totalApproved ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/15',
      to: '/admin/published',
    },
    {
      label: 'Pending Submissions',
      value: stats.totalPending ?? 0,
      icon: Clock,
      color: 'text-amber-400 bg-amber-500/15',
      to: '/admin/pending',
    },
    {
      label: 'Rejected Submissions',
      value: stats.totalRejected ?? 0,
      icon: XCircle,
      color: 'text-rose-400 bg-rose-500/15',
      to: '/admin/analytics',
    },
    {
      label: 'Total Reports (Open)',
      value: `${stats.totalReports ?? 0} (${stats.openReports ?? 0} open)`,
      icon: Flag,
      color: 'text-pink-400 bg-pink-500/15',
      to: '/admin/reports',
    },
    {
      label: 'Pending Comments',
      value: stats.pendingComments ?? 0,
      icon: MessageSquare,
      color: 'text-purple-400 bg-purple-500/15',
      to: '/admin/comments',
    },
    {
      label: 'Total Reactions',
      value: stats.totalReactions ?? 0,
      icon: Heart,
      color: 'text-fuchsia-400 bg-fuchsia-500/15',
      to: '/admin/analytics',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Moderation Overview</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Real-time queue status and recent moderation activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="glass-card-hover flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.color}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-400">{c.label}</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-white">{c.value}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-white">Recent Moderation Logs</h2>
        {!data?.recentLogs?.length ? (
          <p className="mt-3 text-sm text-zinc-500">No moderation actions recorded yet.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {data.recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-purple-500/15 px-2 py-0.5 font-mono text-[11px] text-purple-300">
                    {log.action}
                  </span>
                  <span className="text-zinc-300">
                    {log.adminName} • #{log.targetPublicId}
                  </span>
                  {log.note && <span className="text-zinc-500">({log.note})</span>}
                </div>
                <span className="text-zinc-500">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
