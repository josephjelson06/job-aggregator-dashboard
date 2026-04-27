import { useApp } from '../context/AppContext';
import { JobCard } from '../components/JobCard';
import { SlidersHorizontal, List, Grid, Bell, RefreshCw, AlertCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '../lib/utils';

export function JobFeedView() {
  const {
    feedJobs,
    isLoadingFeed,
    isRefreshing,
    feedError,
    newJobsCount,
    lastSyncLabel,
    refreshFeed,
    dismissNewCount,
    searchQuery,
  } = useApp();

  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedExperience, setSelectedExperience] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedSource, setSelectedSource] = useState('All');

  const roleOptions = ['All', 'Frontend', 'Backend', 'Fullstack', 'AI/ML', 'Design', 'Product', 'Other'];
  const experienceOptions = ['All', 'Internship', 'Entry-level', 'Mid-level', 'Senior'];
  const locationOptions = ['All', 'Remote', 'On-site'];
  const sourceOptions = useMemo(() => {
    const sources = new Set(feedJobs.map((j) => j.source));
    return ['All', ...Array.from(sources)];
  }, [feedJobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return feedJobs.filter((job) => {
      const roleMatches = selectedRole === 'All' || job.role === selectedRole;
      const expMatches = selectedExperience === 'All' || job.experience === selectedExperience;
      const locMatches =
        selectedLocation === 'All' ||
        (selectedLocation === 'Remote' && job.remote) ||
        (selectedLocation === 'On-site' && !job.remote);
      const srcMatches = selectedSource === 'All' || job.source === selectedSource;
      const queryMatches =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.tags.some((t) => t.toLowerCase().includes(q)) ||
        job.location.toLowerCase().includes(q);

      return roleMatches && expMatches && locMatches && srcMatches && queryMatches;
    });
  }, [feedJobs, selectedRole, selectedExperience, selectedLocation, selectedSource, searchQuery]);

  function resetFilters() {
    setSelectedRole('All');
    setSelectedExperience('All');
    setSelectedLocation('All');
    setSelectedSource('All');
  }

  async function requestNotifications() {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  return (
    <div className="p-8 max-w-[1400px] mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-1 serif-title text-white">Job Feed</h2>
          <p className="text-muted-foreground text-sm">
            Live jobs from Arbeitnow · auto-refreshes every 15 min
          </p>
        </div>

        <div className="flex gap-3 items-center text-[10px] text-white/40">
          <button
            onClick={() => void requestNotifications()}
            className="cursor-pointer transition-colors flex items-center gap-1 hover:text-white"
          >
            <Bell className="w-3 h-3" /> Enable Alerts
          </button>
          <button
            onClick={refreshFeed}
            disabled={isRefreshing}
            className="cursor-pointer transition-colors flex items-center gap-1 hover:text-white"
          >
            <RefreshCw className={cn('w-3 h-3', isRefreshing && 'animate-spin')} /> Refresh
          </button>
          <span className="text-white/30">Last sync: {lastSyncLabel}</span>
          <button
            onClick={() => setViewMode('list')}
            className={cn('cursor-pointer flex items-center gap-1', viewMode === 'list' ? 'text-primary' : 'hover:text-white')}
          >
            <List className="w-3 h-3" /> List
          </button>
          <span>/</span>
          <button
            onClick={() => setViewMode('grid')}
            className={cn('cursor-pointer flex items-center gap-1', viewMode === 'grid' ? 'text-primary' : 'hover:text-white')}
          >
            <Grid className="w-3 h-3" /> Grid
          </button>
        </div>
      </div>

      {/* New jobs banner */}
      {newJobsCount > 0 && (
        <div
          className="mb-4 rounded-xl border border-[#10b981]/30 bg-[#10b981]/10 px-4 py-3 text-sm text-[#8af0c5] flex items-center justify-between cursor-pointer"
          onClick={dismissNewCount}
        >
          <span>{newJobsCount} new job{newJobsCount !== 1 ? 's' : ''} detected since last sync.</span>
          <span className="text-[10px] text-[#10b981]/50">click to dismiss</span>
        </div>
      )}

      {/* Error banner */}
      {feedError && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          API unavailable: {feedError}
        </div>
      )}

      {/* Count */}
      <div className="mb-4 text-xs text-white/50">
        {isLoadingFeed ? 'Loading…' : `Showing ${filteredJobs.length} of ${feedJobs.length} jobs`}
      </div>

      <div className="flex gap-8 flex-1 items-start">
        {/* Filter panel */}
        <div className="w-56 shrink-0 space-y-6 sticky top-24 hidden lg:block">
          <div className="flex items-center gap-2 font-semibold border-b border-white/5 pb-2 text-white/40 text-[10px] uppercase tracking-widest">
            <SlidersHorizontal className="w-3 h-3" /> Filters
          </div>

          <div className="space-y-5">
            {[
              { title: 'Role', options: roleOptions, value: selectedRole, set: setSelectedRole, name: 'role' },
              { title: 'Experience', options: experienceOptions, value: selectedExperience, set: setSelectedExperience, name: 'exp' },
              { title: 'Location', options: locationOptions, value: selectedLocation, set: setSelectedLocation, name: 'loc' },
              { title: 'Source', options: sourceOptions, value: selectedSource, set: setSelectedSource, name: 'src' },
            ].map(({ title, options, value, set, name }) => (
              <div key={name} className="space-y-2">
                <h4 className="text-[11px] text-white/60 mb-1.5">{title}</h4>
                <div className="space-y-1.5">
                  {options.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-xs opacity-70 hover:opacity-100 cursor-pointer group text-white">
                      <div className="w-3 h-3 rounded border border-white/10 group-hover:border-primary flex items-center justify-center transition-colors bg-white/5">
                        {value === opt && <div className="w-1.5 h-1.5 bg-primary rounded-sm" />}
                      </div>
                      <input type="radio" className="hidden" name={name} checked={value === opt} onChange={() => set(opt)} />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={resetFilters}
              className="w-full mt-2 rounded-lg border border-white/10 bg-white/5 py-2 text-xs text-white/80 hover:bg-white/10 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Job list */}
        <div className={cn(
          'flex-1',
          viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4',
        )}>
          {isLoadingFeed && (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="glass-card rounded-xl p-5 h-32 animate-pulse" />
              ))}
            </div>
          )}

          {!isLoadingFeed && filteredJobs.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-white/40">
              {feedError
                ? 'Could not load jobs from the API. Check your connection and retry.'
                : searchQuery
                  ? `No jobs match "${searchQuery}". Try different keywords.`
                  : 'No jobs match your current filters.'}
            </div>
          )}

          {!isLoadingFeed && filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </div>
  );
}
