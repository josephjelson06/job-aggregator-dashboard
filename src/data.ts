// ─── Domain types ─────────────────────────────────────────────────────────────
export type JobSource =
  | 'LinkedIn'
  | 'Indeed'
  | 'Naukri'
  | 'Wellfound'
  | 'Internshala'
  | 'Arbeitnow';

export type JobStatus = 'Saved' | 'Applied' | 'Interview' | 'Offered' | 'Rejected';

export type JobRole =
  | 'Frontend'
  | 'Backend'
  | 'Fullstack'
  | 'AI/ML'
  | 'Design'
  | 'Product'
  | 'Other';

export type ExperienceLevel = 'Internship' | 'Entry-level' | 'Mid-level' | 'Senior';

export interface Job {
  id: string;
  externalId?: string;
  title: string;
  company: string;
  logoUrl?: string;
  location: string;
  remote: boolean;
  source: JobSource;
  postedAt: string;
  tags: string[];
  role: JobRole;
  experience: ExperienceLevel;
  salary?: string;
  applyUrl?: string;
  description?: string;
  matchScore: number;
}

export interface TrackerEntry {
  id: string;           // unique entry id
  job: Job;             // snapshot of the job at the time of saving
  column: JobStatus;
  addedAt: string;      // ISO timestamp
  notes?: string;
}
