import { Briefcase, Activity, Bookmark, Target, TrendingUp, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { JobCard } from '../components/JobCard';

function StatCard({
  title, value, icon: Icon, trend, accent, subtitle,
}: {
  title: string;
  value: string | number;
  icon: any;
  trend?: string;
  accent?: boolean;
  subtitle?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('glass-card p-4 rounded-xl', accent && 'accent-border')}
    >
      <div className="flex items-start justify-between mb-2">
        <p className="text-[10px] text-white/40 uppercase tracking-wider">{title}</p>
        <Icon className="w-3.5 h-3.5 text-white/20" />
      </div>
      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-light text-white">{value}</h3>
        {trend && <span className="text-[10px] font-medium text-[#10b981]">{trend}</span>}
      </div>
      {subtitle && <p className="text-[10px] text-white/30 mt-1">{subtitle}</p>}
    </motion.div>
  );
}

export function DashboardView() {
  const { feedJobs, trackerEntries, stats, isLoadingFeed, feedError } = useApp();

  // Top matches = highest matchScore from feed (not already rejected)
  const rejectedIds = new Set(trackerEntries.filter((e) => e.column === 'Rejected').map((e) => e.job.id));
  const topMatches = feedJobs
    .filter((j) => !rejectedIds.has(j.id))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  // Recent activity from tracker
  const recentActivity = [...trackerEntries]
    .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
    .slice(0, 5);

  const conversionRate =
    stats.applied > 0 ? Math.round((stats.interviews / stats.applied) * 100) : 0;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-1 serif-title text-white">
          Welcome back!
        </h2>
        <p className="text-muted-foreground text-sm">
          Here's your live job search dashboard.
          {feedError && (
            <span className="ml-2 text-amber-400 flex items-center gap-1 inline-flex">
              <AlertCircle className="w-3 h-3" /> API unavailable — some data may be stale.
            </span>
          )}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Live Jobs"
          value={isLoadingFeed ? '…' : stats.totalFetched}
          icon={Activity}
          subtitle="from Arbeitnow API"
        />
        <StatCard
          title="New Today"
          value={isLoadingFeed ? '…' : stats.newToday}
          icon={TrendingUp}
          trend={stats.newToday > 0 ? `+${stats.newToday}` : undefined}
          accent
        />
        <StatCard
          title="Saved"
          value={stats.saved}
          icon={Bookmark}
          subtitle="in your tracker"
        />
        <StatCard
          title="Applied"
          value={stats.applied}
          icon={Target}
          trend={stats.interviews > 0 ? `${conversionRate}% → interview` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top matches */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="serif-title text-xl text-white/90 flex items-center gap-2">
            Top Matches
          </h3>

          {isLoadingFeed ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-xl p-5 animate-pulse h-24" />
              ))}
            </div>
          ) : topMatches.length === 0 ? (
            <div className="glass-card rounded-xl p-6 text-sm text-white/40 italic">
              No jobs loaded yet. Check your Job Feed.
            </div>
          ) : (
            <div className="space-y-4">
              {topMatches.map((job, idx) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <JobCard job={job} compact />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Recent tracker activity */}
        <div className="space-y-4">
          <h3 className="serif-title text-sm mb-4">Recent Tracker Activity</h3>
          <div className="glass-card rounded-xl p-5 space-y-4 shadow-sm">
            {recentActivity.length === 0 ? (
              <p className="text-xs text-white/30 italic">
                No tracker activity yet. Save or apply to jobs to see them here.
              </p>
            ) : (
              recentActivity.map((entry) => {
                const colorMap: Record<string, string> = {
                  Saved: 'bg-blue-500',
                  Applied: 'bg-purple-500',
                  Interview: 'bg-orange-500',
                  Offered: 'bg-[#10b981]',
                  Rejected: 'bg-red-500',
                };
                return (
                  <div key={entry.id} className="flex gap-3">
                    <div className={cn('w-2 h-2 rounded-full mt-1.5 shrink-0', colorMap[entry.column] ?? 'bg-white/20')} />
                    <div>
                      <p className="text-sm font-medium text-foreground line-clamp-1">{entry.job.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {entry.column} · {entry.job.company}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pipeline mini-chart */}
          {(stats.saved + stats.applied + stats.interviews) > 0 && (
            <div className="glass-card rounded-xl p-5">
              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-3">Pipeline</p>
              {[
                { label: 'Saved', value: stats.saved, color: 'bg-blue-500' },
                { label: 'Applied', value: stats.applied, color: 'bg-purple-500' },
                { label: 'Interview', value: stats.interviews, color: 'bg-orange-500' },
                { label: 'Offered', value: stats.offered, color: 'bg-[#10b981]' },
              ].map(({ label, value, color }) => {
                const total = stats.saved + stats.applied + stats.interviews + stats.offered;
                const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                return (
                  <div key={label} className="mb-2">
                    <div className="flex justify-between text-[10px] text-white/40 mb-1">
                      <span>{label}</span>
                      <span>{value}</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
