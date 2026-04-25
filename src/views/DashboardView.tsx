import { Briefcase, Activity, Bookmark, Eye, Target } from "lucide-react";
import { MOCK_STATS, DUMMY_JOBS, Job } from "../data";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

function StatCard({ title, value, icon: Icon, trend, accent }: { title: string, value: string | number, icon: any, trend?: string, accent?: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("glass-card p-4 rounded-xl", accent && "accent-border")}
    >
      <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">{title}</p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-light text-white">{value}</h3>
        {trend && <span className="text-[10px] font-medium text-[#10b981]">{trend}</span>}
      </div>
    </motion.div>
  );
}

export function DashboardView() {
  const topMatches = DUMMY_JOBS.slice(0, 3);
  
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-1 serif-title text-white">Welcome back, Alex!</h2>
        <p className="text-muted-foreground text-sm">Here's what's happening with your job search today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Jobs Fetched" value={MOCK_STATS.totalJobsFetched} icon={Activity} />
        <StatCard title="New Jobs Today" value={MOCK_STATS.newJobsToday} icon={Briefcase} trend="+12" accent />
        <StatCard title="Saved Jobs" value={MOCK_STATS.savedJobs} icon={Bookmark} />
        <StatCard title="Applied Jobs" value={MOCK_STATS.appliedJobs} icon={Target} trend="+3" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="serif-title text-xl text-white/90 mb-4 flex items-center gap-2">
            Top Matches for You
          </h3>
          <div className="space-y-4">
            {topMatches.map((job, idx) => (
              <motion.div 
                key={job.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card hover:bg-white/[0.03] transition-colors p-5 rounded-xl shadow-sm flex items-start justify-between group"
              >
                <div className="flex items-start gap-4">
                  <img src={job.logoUrl} alt={job.company} className="w-12 h-12 rounded-lg bg-secondary shrink-0" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{job.title}</h4>
                      <span className="badge-emerald text-[9px] px-1.5 py-0.5 rounded">
                        Highly Relevant
                      </span>
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">{job.company}</p>
                    <p className="text-[10px] text-white/60 mt-1">{job.location} • {job.postedAt}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="badge-amber px-2 py-1 flex items-center justify-center text-[10px] font-bold rounded">
                    {job.matchScore}% Match
                  </div>
                  <button className="px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/80 text-[11px] mt-2">Review</button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="serif-title text-sm mb-4">Activity Alerts</h3>
          <div className="glass-card rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">5 new matches on LinkedIn</p>
                <p className="text-xs text-muted-foreground mt-0.5">2 hours ago based on your React preference.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Wellfound digest is ready</p>
                <p className="text-xs text-muted-foreground mt-0.5">We found 12 startups hiring heavily.</p>
              </div>
            </div>
             <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Application Viewed</p>
                <p className="text-xs text-muted-foreground mt-0.5">Startup.inc just viewed your application.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
