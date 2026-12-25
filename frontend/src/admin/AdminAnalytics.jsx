import { useEffect, useState } from 'react';
import { BarChart3, Calendar } from 'lucide-react';
import { adminService } from '../services/api';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading analytics...</p>;
  }

  const categoryStats = data?.analytics?.categoryStats || [];
  const dailySubmissions = data?.analytics?.dailySubmissions || [];
  const maxCategoryCount = Math.max(1, ...categoryStats.map((c) => c.count));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Platform Analytics</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Genuine submission volume and engagement breakdown across categories.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category Breakdown */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-400" />
            <h2 className="font-display text-lg font-semibold text-white">
              Approved Confessions by Category
            </h2>
          </div>

          {categoryStats.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">No approved confessions yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {categoryStats.map((cat) => {
                const widthPct = Math.round((cat.count / maxCategoryCount) * 100);
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-200">{cat.category}</span>
                      <span className="text-zinc-400">
                        {cat.count} posts • {cat.likes} likes • {cat.comments} comments
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Last 7 Days Submissions */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-pink-400" />
            <h2 className="font-display text-lg font-semibold text-white">
              Submissions (Last 7 Days)
            </h2>
          </div>

          {dailySubmissions.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">No submissions in the last 7 days.</p>
          ) : (
            <div className="mt-5 space-y-2.5">
              {dailySubmissions.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-2.5 text-sm"
                >
                  <span className="font-mono text-xs text-zinc-300">{day.date}</span>
                  <span className="rounded-full bg-purple-500/15 px-3 py-0.5 text-xs font-semibold text-purple-300">
                    {day.submissions} submissions
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
