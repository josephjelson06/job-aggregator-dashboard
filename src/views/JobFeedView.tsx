import { Job, DUMMY_JOBS, ExperienceLevel, JobRole } from "../data";
import { JobCard } from "../components/JobCard";
import { SlidersHorizontal, List, Grid, Bell, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "../lib/utils";

const ARBEITNOW_API_BASE = "https://www.arbeitnow.com/api/job-board-api";
const SEEN_JOB_STORAGE_KEY = "job-aggregator-seen-arbeitnow-ids";
const POLL_INTERVAL_MS = 15 * 60 * 1000;

type ArbeitnowJob = {
  slug: string;
  company_name: string;
  title: string;
  description?: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number;
};

type ArbeitnowResponse = {
  data: ArbeitnowJob[];
};

const DEFAULT_FALLBACK_JOBS = DUMMY_JOBS;

function getRelativeTimeFromEpoch(createdAt: number): string {
  const nowMs = Date.now();
  const createdMs = createdAt * 1000;
  const diffMs = Math.max(0, nowMs - createdMs);
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) {
    return "just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;
  }

  if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  }

  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}

function inferRole(title: string, tags: string[]): JobRole {
  const text = `${title} ${tags.join(" ")}`.toLowerCase();

  if (/frontend|react|ui|javascript|typescript|angular|vue/.test(text)) {
    return "Frontend";
  }

  if (/backend|golang|java|spring|node|api|django|flask/.test(text)) {
    return "Backend";
  }

  if (/machine learning|ai|data science|ml|nlp|llm/.test(text)) {
    return "AI/ML";
  }

  if (/design|ux|ui designer|product designer|figma/.test(text)) {
    return "Design";
  }

  if (/product manager|product owner/.test(text)) {
    return "Product";
  }

  return "Fullstack";
}

function inferExperience(title: string, jobTypes: string[]): ExperienceLevel {
  const text = `${title} ${jobTypes.join(" ")}`.toLowerCase();

  if (/intern|working student|student/.test(text)) {
    return "Internship";
  }

  if (/junior|entry|associate|berufseinstieg/.test(text)) {
    return "Entry-level";
  }

  if (/senior|lead|staff|principal|manager|head/.test(text)) {
    return "Senior";
  }

  return "Mid-level";
}

function normalizeArbeitnowJobs(rawJobs: ArbeitnowJob[]): Job[] {
  return rawJobs.map((rawJob) => {
    const role = inferRole(rawJob.title, rawJob.tags || []);
    const experience = inferExperience(rawJob.title, rawJob.job_types || []);
    const tags = (rawJob.tags || []).slice(0, 5);

    return {
      id: `arbeitnow:${rawJob.slug}`,
      externalId: rawJob.slug,
      title: rawJob.title,
      company: rawJob.company_name,
      logoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(rawJob.company_name)}`,
      location: rawJob.location || (rawJob.remote ? "Remote" : "Unknown"),
      remote: rawJob.remote,
      source: "Arbeitnow",
      postedAt: getRelativeTimeFromEpoch(rawJob.created_at),
      tags,
      status: "New",
      role,
      experience,
      applyUrl: rawJob.url,
      description: rawJob.description,
      matchScore: rawJob.remote ? 90 : 82,
    };
  });
}

function readSeenIds(): Set<string> {
  const rawValue = localStorage.getItem(SEEN_JOB_STORAGE_KEY);

  if (!rawValue) {
    return new Set<string>();
  }

  try {
    const parsed = JSON.parse(rawValue) as string[];
    return new Set(parsed);
  } catch {
    return new Set<string>();
  }
}

function writeSeenIds(ids: Set<string>) {
  const limited = Array.from(ids).slice(-3000);
  localStorage.setItem(SEEN_JOB_STORAGE_KEY, JSON.stringify(limited));
}

export function JobFeedView() {
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [jobs, setJobs] = useState<Job[]>(DEFAULT_FALLBACK_JOBS);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newJobsCount, setNewJobsCount] = useState(0);
  const [lastSyncLabel, setLastSyncLabel] = useState("Not synced");

  const [selectedRole, setSelectedRole] = useState<string>("All");
  const [selectedExperience, setSelectedExperience] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedSource, setSelectedSource] = useState<string>("All");

  const roleOptions = ["All", "Frontend", "Backend", "Fullstack", "AI/ML", "Design", "Product"];
  const experienceOptions = ["All", "Internship", "Entry-level", "Mid-level", "Senior"];
  const locationOptions = ["All", "Remote", "On-site"];
  const sourceOptions = useMemo(() => {
    const sources = new Set(jobs.map((job) => job.source));
    return ["All", ...Array.from(sources)];
  }, [jobs]);

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      return;
    }

    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  };

  const notifyForNewJobs = (jobsToNotify: Job[]) => {
    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    const preview = jobsToNotify.slice(0, 3).map((job) => `${job.title} at ${job.company}`).join("\n");

    const body = jobsToNotify.length > 3
      ? `${preview}\n+${jobsToNotify.length - 3} more`
      : preview;

    new Notification(`${jobsToNotify.length} new jobs found`, {
      body,
      tag: "job-aggregator-new-jobs",
    });
  };

  const fetchJobs = async (options?: { isInitial?: boolean; notify?: boolean }) => {
    const isInitial = options?.isInitial ?? false;
    const notify = options?.notify ?? false;

    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const response = await fetch(`${ARBEITNOW_API_BASE}?page=1`);

      if (!response.ok) {
        throw new Error(`Arbeitnow API request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as ArbeitnowResponse;
      const normalizedJobs = normalizeArbeitnowJobs(payload.data || []);

      if (normalizedJobs.length === 0) {
        throw new Error("Arbeitnow returned no jobs.");
      }

      const seenIds = readSeenIds();
      const unseenJobs = normalizedJobs.filter((job) => !seenIds.has(job.id));

      setJobs(normalizedJobs);
      setError(null);

      if (isInitial && seenIds.size === 0) {
        normalizedJobs.forEach((job) => seenIds.add(job.id));
        writeSeenIds(seenIds);
        setNewJobsCount(0);
      } else {
        unseenJobs.forEach((job) => seenIds.add(job.id));
        writeSeenIds(seenIds);
        setNewJobsCount(unseenJobs.length);

        if (notify && unseenJobs.length > 0) {
          notifyForNewJobs(unseenJobs);
        }
      }

      setLastSyncLabel(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unknown error while fetching jobs.";
      setError(message);

      if (isInitial) {
        setJobs(DEFAULT_FALLBACK_JOBS);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchJobs({ isInitial: true, notify: false });

    const interval = window.setInterval(() => {
      void fetchJobs({ notify: true });
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const roleMatches = selectedRole === "All" || job.role === selectedRole;
      const experienceMatches = selectedExperience === "All" || job.experience === selectedExperience;
      const locationMatches =
        selectedLocation === "All" ||
        (selectedLocation === "Remote" && job.remote) ||
        (selectedLocation === "On-site" && !job.remote);
      const sourceMatches = selectedSource === "All" || job.source === selectedSource;

      return roleMatches && experienceMatches && locationMatches && sourceMatches;
    });
  }, [jobs, selectedRole, selectedExperience, selectedLocation, selectedSource]);

  return (
    <div className="p-8 max-w-[1400px] mx-auto h-full flex flex-col">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-1 serif-title text-white">Job Feed</h2>
          <p className="text-muted-foreground text-sm">Live jobs from Arbeitnow API, refreshed every 15 minutes.</p>
        </div>

        <div className="flex gap-3 items-center text-[10px] text-white/40">
          <button
            onClick={() => void requestNotificationPermission()}
            className="cursor-pointer transition-colors flex items-center gap-1 hover:text-white"
          >
            <Bell className="w-3 h-3" /> Enable Alerts
          </button>
          <button
            onClick={() => void fetchJobs({ notify: true })}
            className="cursor-pointer transition-colors flex items-center gap-1 hover:text-white"
            disabled={isRefreshing}
          >
            <RefreshCw className={cn("w-3 h-3", isRefreshing && "animate-spin")} /> Refresh
          </button>
          <span className="text-white/30">Last sync: {lastSyncLabel}</span>
          <button 
            onClick={() => setViewMode('list')}
            className={cn("cursor-pointer transition-colors flex items-center gap-1", viewMode === 'list' ? 'text-primary' : 'hover:text-white')}
          >
            <List className="w-3 h-3" /> List View
          </button>
          <span>/</span>
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("cursor-pointer transition-colors flex items-center gap-1", viewMode === 'grid' ? 'text-primary' : 'hover:text-white')}
          >
            <Grid className="w-3 h-3" /> Grid View
          </button>
        </div>
      </div>

      {newJobsCount > 0 && (
        <div className="mb-4 rounded-xl border border-[#10b981]/30 bg-[#10b981]/10 px-4 py-3 text-sm text-[#8af0c5]">
          {newJobsCount} new job{newJobsCount === 1 ? "" : "s"} detected since the last sync.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          Live API unavailable: {error} Showing fallback mock jobs.
        </div>
      )}

      <div className="mb-4 text-xs text-white/50">
        Showing {filteredJobs.length} of {jobs.length} jobs
      </div>

      <div className="flex gap-8 flex-1 items-start">
        {/* Filters Panel */}
        <div className="w-64 shrink-0 space-y-6 sticky top-8 hidden lg:block">
          <div className="flex items-center gap-2 font-semibold border-b border-white/5 pb-2 text-white/40 text-[10px] uppercase tracking-widest">
            <SlidersHorizontal className="w-3 h-3" /> Filters
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <h4 className="text-[11px] text-white/60 mb-1.5">Role</h4>
              <div className="space-y-1.5">
                {roleOptions.map((option) => (
                  <label key={option} className="flex items-center gap-2 text-xs opacity-70 hover:opacity-100 cursor-pointer group text-white">
                    <div className="w-3 h-3 rounded border border-white/10 group-hover:border-primary flex items-center justify-center transition-colors bg-white/5">
                      {selectedRole === option && <div className="w-1.5 h-1.5 bg-primary rounded-sm" />}
                    </div>
                    <input type="radio" className="hidden" name="role" checked={selectedRole === option} onChange={() => setSelectedRole(option)} />
                    {option}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] text-white/60 mb-1.5">Experience</h4>
              <div className="space-y-1.5">
                {experienceOptions.map((option) => (
                  <label key={option} className="flex items-center gap-2 text-xs opacity-70 hover:opacity-100 cursor-pointer group text-white">
                    <div className="w-3 h-3 rounded border border-white/10 group-hover:border-primary flex items-center justify-center transition-colors bg-white/5">
                      {selectedExperience === option && <div className="w-1.5 h-1.5 bg-primary rounded-sm" />}
                    </div>
                    <input type="radio" className="hidden" name="experience" checked={selectedExperience === option} onChange={() => setSelectedExperience(option)} />
                    {option}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] text-white/60 mb-1.5">Location</h4>
              <div className="space-y-1.5">
                {locationOptions.map((option) => (
                  <label key={option} className="flex items-center gap-2 text-xs opacity-70 hover:opacity-100 cursor-pointer group text-white">
                    <div className="w-3 h-3 rounded border border-white/10 group-hover:border-primary flex items-center justify-center transition-colors bg-white/5">
                      {selectedLocation === option && <div className="w-1.5 h-1.5 bg-primary rounded-sm" />}
                    </div>
                    <input type="radio" className="hidden" name="location" checked={selectedLocation === option} onChange={() => setSelectedLocation(option)} />
                    {option}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] text-white/60 mb-1.5">Source</h4>
              <div className="space-y-1.5">
                {sourceOptions.map((option) => (
                  <label key={option} className="flex items-center gap-2 text-xs opacity-70 hover:opacity-100 cursor-pointer group text-white">
                    <div className="w-3 h-3 rounded border border-white/10 group-hover:border-primary flex items-center justify-center transition-colors bg-white/5">
                      {selectedSource === option && <div className="w-1.5 h-1.5 bg-primary rounded-sm" />}
                    </div>
                    <input type="radio" className="hidden" name="source" checked={selectedSource === option} onChange={() => setSelectedSource(option)} />
                    {option}
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedRole("All");
                setSelectedExperience("All");
                setSelectedLocation("All");
                setSelectedSource("All");
              }}
              className="w-full mt-2 rounded-lg border border-white/10 bg-white/5 py-2 text-xs text-white/80 hover:bg-white/10"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Feed List */}
        <div className={cn(
          "flex-1",
          viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4' : 'space-y-4'
        )}>
          {isLoading && <div className="text-sm text-white/60">Loading jobs from API...</div>}

          {!isLoading && filteredJobs.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 text-sm text-white/60">
              No jobs match your current filters.
            </div>
          )}

          {!isLoading && filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </div>
  );
}
