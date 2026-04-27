import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ExperienceLevel, Job, JobRole, JobStatus, TrackerEntry } from '../data';

// ─── Constants ────────────────────────────────────────────────────────────────
const TRACKER_KEY = 'job-aggregator-tracker-v3';
const SEEN_KEY = 'job-aggregator-seen-ids-v3';
const ARBEITNOW_URL = 'https://www.arbeitnow.com/api/job-board-api';
const POLL_MS = 15 * 60 * 1000;

// ─── Arbeitnow raw types ───────────────────────────────────────────────────────
interface RawJob {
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
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function relativeTime(epoch: number): string {
  const diff = Math.max(0, Date.now() - epoch * 1000);
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  return `${days}d ago`;
}

function inferRole(title: string, tags: string[]): JobRole {
  const t = `${title} ${tags.join(' ')}`.toLowerCase();
  if (/frontend|react|ui|javascript|typescript|angular|vue|css/.test(t)) return 'Frontend';
  if (/backend|golang|java|spring|node|api|django|flask|ruby|php/.test(t)) return 'Backend';
  if (/machine learning|ai|data science|ml|nlp|llm|deep learning/.test(t)) return 'AI/ML';
  if (/design|ux|ui designer|product designer|figma/.test(t)) return 'Design';
  if (/product manager|product owner|pm /.test(t)) return 'Product';
  if (/full.?stack|fullstack/.test(t)) return 'Fullstack';
  return 'Other';
}

function inferExp(title: string, types: string[]): ExperienceLevel {
  const t = `${title} ${types.join(' ')}`.toLowerCase();
  if (/intern|working student|student|praktikum/.test(t)) return 'Internship';
  if (/junior|entry|associate|berufseinstieg|graduate/.test(t)) return 'Entry-level';
  if (/senior|lead|staff|principal|manager|head/.test(t)) return 'Senior';
  return 'Mid-level';
}

function normalize(raw: RawJob): Job {
  const role = inferRole(raw.title, raw.tags ?? []);
  const experience = inferExp(raw.title, raw.job_types ?? []);
  return {
    id: `arbeitnow:${raw.slug}`,
    externalId: raw.slug,
    title: raw.title,
    company: raw.company_name,
    logoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(raw.company_name)}`,
    location: raw.location || (raw.remote ? 'Remote' : 'Unknown'),
    remote: raw.remote,
    source: 'Arbeitnow',
    postedAt: relativeTime(raw.created_at),
    tags: (raw.tags ?? []).slice(0, 5),
    role,
    experience,
    applyUrl: raw.url,
    description: raw.description,
    matchScore: raw.remote ? 90 : 80,
  };
}

function loadSeenIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function saveSeenIds(ids: Set<string>) {
  localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(ids).slice(-5000)));
}

function loadTracker(): TrackerEntry[] {
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TrackerEntry[];
  } catch {
    return [];
  }
}

function saveTracker(entries: TrackerEntry[]) {
  localStorage.setItem(TRACKER_KEY, JSON.stringify(entries));
}

// ─── Context shape ────────────────────────────────────────────────────────────
interface AppContextValue {
  // Feed
  feedJobs: Job[];
  isLoadingFeed: boolean;
  isRefreshing: boolean;
  feedError: string | null;
  lastSyncLabel: string;
  newJobsCount: number;
  refreshFeed: () => void;
  dismissNewCount: () => void;

  // Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Tracker
  trackerEntries: TrackerEntry[];
  saveJob: (job: Job) => void;
  toggleSave: (job: Job) => void;
  applyJob: (job: Job) => void;
  moveJob: (jobId: string, newColumn: JobStatus) => void;
  removeFromTracker: (entryId: string) => void;
  addManualEntry: (entry: Omit<TrackerEntry, 'id' | 'addedAt'>) => void;
  isJobSaved: (jobId: string) => boolean;
  isJobApplied: (jobId: string) => boolean;
  getJobColumn: (jobId: string) => JobStatus | null;

  // Stats (computed)
  stats: {
    totalFetched: number;
    newToday: number;
    saved: number;
    applied: number;
    interviews: number;
    offered: number;
    rejected: number;
  };

  // AI panel
  isAiPanelOpen: boolean;
  setIsAiPanelOpen: (open: boolean) => void;
  selectedJobForAi: Job | null;
  setSelectedJobForAi: (job: Job | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [feedJobs, setFeedJobs] = useState<Job[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [lastSyncLabel, setLastSyncLabel] = useState('—');
  const [newJobsCount, setNewJobsCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const [trackerEntries, setTrackerEntriesState] = useState<TrackerEntry[]>(loadTracker);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [selectedJobForAi, setSelectedJobForAi] = useState<Job | null>(null);

  // keep tracker synced to localStorage
  function setTrackerEntries(next: TrackerEntry[] | ((prev: TrackerEntry[]) => TrackerEntry[])) {
    setTrackerEntriesState((prev) => {
      const updated = typeof next === 'function' ? next(prev) : next;
      saveTracker(updated);
      return updated;
    });
  }

  // ── Feed fetch ─────────────────────────────────────────────────────────────
  const fetchFeed = useCallback(async (opts?: { initial?: boolean; notify?: boolean }) => {
    const isInitial = opts?.initial ?? false;
    if (isInitial) setIsLoadingFeed(true);
    else setIsRefreshing(true);

    try {
      const res = await fetch(`${ARBEITNOW_URL}?page=1`);
      if (!res.ok) throw new Error(`Arbeitnow API returned ${res.status}`);
      const payload = await res.json() as { data: RawJob[] };
      const jobs = (payload.data ?? []).map(normalize);
      if (jobs.length === 0) throw new Error('No jobs returned from API.');

      const seenIds = loadSeenIds();
      const unseen = jobs.filter((j) => !seenIds.has(j.id));

      setFeedJobs(jobs);
      setFeedError(null);

      if (isInitial && seenIds.size === 0) {
        jobs.forEach((j) => seenIds.add(j.id));
        saveSeenIds(seenIds);
        setNewJobsCount(0);
      } else {
        unseen.forEach((j) => seenIds.add(j.id));
        saveSeenIds(seenIds);
        setNewJobsCount(unseen.length);

        if (opts?.notify && unseen.length > 0 && 'Notification' in window && Notification.permission === 'granted') {
          const preview = unseen
            .slice(0, 3)
            .map((j) => `${j.title} @ ${j.company}`)
            .join('\n');
          new Notification(`${unseen.length} new job${unseen.length > 1 ? 's' : ''} found`, {
            body: unseen.length > 3 ? `${preview}\n+${unseen.length - 3} more` : preview,
            tag: 'job-aggregator-new-jobs',
          });
        }
      }

      setLastSyncLabel(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      setFeedError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoadingFeed(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchFeed({ initial: true });
    const interval = window.setInterval(() => void fetchFeed({ notify: true }), POLL_MS);
    return () => window.clearInterval(interval);
  }, [fetchFeed]);

  // ── Tracker actions ────────────────────────────────────────────────────────
  const isJobSaved = useCallback(
    (jobId: string) => trackerEntries.some((e) => e.job.id === jobId),
    [trackerEntries],
  );

  const isJobApplied = useCallback(
    (jobId: string) =>
      trackerEntries.some(
        (e) => e.job.id === jobId && ['Applied', 'Interview', 'Offered'].includes(e.column),
      ),
    [trackerEntries],
  );

  const getJobColumn = useCallback(
    (jobId: string): JobStatus | null =>
      trackerEntries.find((e) => e.job.id === jobId)?.column ?? null,
    [trackerEntries],
  );

  const saveJob = useCallback((job: Job) => {
    setTrackerEntries((prev) => {
      if (prev.some((e) => e.job.id === job.id)) return prev;
      return [
        { id: `te-${Date.now()}`, job, column: 'Saved', addedAt: new Date().toISOString() },
        ...prev,
      ];
    });
  }, []);

  const toggleSave = useCallback((job: Job) => {
    setTrackerEntries((prev) => {
      const existing = prev.find((e) => e.job.id === job.id);
      if (existing) return prev.filter((e) => e.job.id !== job.id);
      return [
        { id: `te-${Date.now()}`, job, column: 'Saved', addedAt: new Date().toISOString() },
        ...prev,
      ];
    });
  }, []);

  const applyJob = useCallback((job: Job) => {
    setTrackerEntries((prev) => {
      const existing = prev.find((e) => e.job.id === job.id);
      if (existing) {
        return prev.map((e) =>
          e.job.id === job.id ? { ...e, column: 'Applied' as JobStatus } : e,
        );
      }
      return [
        { id: `te-${Date.now()}`, job, column: 'Applied', addedAt: new Date().toISOString() },
        ...prev,
      ];
    });
  }, []);

  const moveJob = useCallback((jobId: string, newColumn: JobStatus) => {
    setTrackerEntries((prev) =>
      prev.map((e) => (e.job.id === jobId ? { ...e, column: newColumn } : e)),
    );
  }, []);

  const removeFromTracker = useCallback((entryId: string) => {
    setTrackerEntries((prev) => prev.filter((e) => e.id !== entryId));
  }, []);

  const addManualEntry = useCallback((entry: Omit<TrackerEntry, 'id' | 'addedAt'>) => {
    setTrackerEntries((prev) => [
      { ...entry, id: `te-manual-${Date.now()}`, addedAt: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  // ── Computed stats ─────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newToday = feedJobs.filter((j) => {
      // jobs posted within last 24h (postedAt is a string like "2h ago")
      return j.postedAt.includes('m ago') || j.postedAt.includes('h ago') || j.postedAt === 'just now';
    }).length;

    return {
      totalFetched: feedJobs.length,
      newToday,
      saved: trackerEntries.filter((e) => e.column === 'Saved').length,
      applied: trackerEntries.filter((e) => e.column === 'Applied').length,
      interviews: trackerEntries.filter((e) => e.column === 'Interview').length,
      offered: trackerEntries.filter((e) => e.column === 'Offered').length,
      rejected: trackerEntries.filter((e) => e.column === 'Rejected').length,
    };
  }, [feedJobs, trackerEntries]);

  const dismissNewCount = useCallback(() => setNewJobsCount(0), []);

  const value: AppContextValue = {
    feedJobs,
    isLoadingFeed,
    isRefreshing,
    feedError,
    lastSyncLabel,
    newJobsCount,
    refreshFeed: () => void fetchFeed({ notify: true }),
    dismissNewCount,
    searchQuery,
    setSearchQuery,
    trackerEntries,
    saveJob,
    toggleSave,
    applyJob,
    moveJob,
    removeFromTracker,
    addManualEntry,
    isJobSaved,
    isJobApplied,
    getJobColumn,
    stats,
    isAiPanelOpen,
    setIsAiPanelOpen,
    selectedJobForAi,
    setSelectedJobForAi,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
