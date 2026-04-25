export type JobSource = 'LinkedIn' | 'Indeed' | 'Naukri' | 'Wellfound' | 'Internshala' | 'Arbeitnow';

export type JobStatus = 'New' | 'Saved' | 'Applied' | 'Interview' | 'Rejected';

export type JobRole = 'Frontend' | 'Backend' | 'Fullstack' | 'AI/ML' | 'Design' | 'Product';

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
  status: JobStatus;
  role: JobRole;
  experience: ExperienceLevel;
  salary?: string;
  applyUrl?: string;
  description?: string;
  matchScore: number;
}

export const DUMMY_JOBS: Job[] = [
  {
    id: 'j1',
    title: 'Senior React Developer',
    company: 'TechCorp Solutions',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TC',
    location: 'San Francisco, CA',
    remote: true,
    source: 'LinkedIn',
    postedAt: '2 hours ago',
    tags: ['React', 'TypeScript', 'Tailwind CSS'],
    status: 'New',
    role: 'Frontend',
    experience: 'Senior',
    salary: '$130k - $160k',
    matchScore: 98,
  },
  {
    id: 'j2',
    title: 'Machine Learning Engineer',
    company: 'OpenAlgo AI',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=OA',
    location: 'New York, NY',
    remote: false,
    source: 'Wellfound',
    postedAt: '5 hours ago',
    tags: ['Python', 'PyTorch', 'AWS'],
    status: 'New',
    role: 'AI/ML',
    experience: 'Mid-level',
    salary: '$140k - $180k',
    matchScore: 92,
  },
  {
    id: 'j3',
    title: 'Frontend Intern',
    company: 'Startup.inc',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SI',
    location: 'Remote',
    remote: true,
    source: 'Internshala',
    postedAt: '1 day ago',
    tags: ['HTML', 'CSS', 'JavaScript'],
    status: 'Applied',
    role: 'Frontend',
    experience: 'Internship',
    salary: '$20/hr',
    matchScore: 75,
  },
  {
    id: 'j4',
    title: 'Full Stack Engineer',
    company: 'Fintech Giant',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FG',
    location: 'Chicago, IL',
    remote: true,
    source: 'Indeed',
    postedAt: '2 days ago',
    tags: ['Next.js', 'Node.js', 'PostgreSQL'],
    status: 'Saved',
    role: 'Fullstack',
    experience: 'Mid-level',
    salary: '$110k - $140k',
    matchScore: 88,
  },
  {
    id: 'j5',
    title: 'Product Designer',
    company: 'Creative Studio',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=CS',
    location: 'London, UK',
    remote: false,
    source: 'LinkedIn',
    postedAt: '3 days ago',
    tags: ['Figma', 'UI/UX', 'Prototyping'],
    status: 'Interview',
    role: 'Design',
    experience: 'Mid-level',
    salary: '£60k - £80k',
    matchScore: 85,
  },
  {
    id: 'j6',
    title: 'Backend Developer (Go)',
    company: 'CloudScale',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=CS',
    location: 'Seattle, WA',
    remote: true,
    source: 'Naukri',
    postedAt: '4 hours ago',
    tags: ['Golang', 'Kubernetes', 'Microservices'],
    status: 'New',
    role: 'Backend',
    experience: 'Senior',
    matchScore: 65,
  },
  {
    id: 'j7',
    title: 'Junior React Dev',
    company: 'Agency XYZ',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AX',
    location: 'Austin, TX',
    remote: false,
    source: 'LinkedIn',
    postedAt: '1 week ago',
    tags: ['React', 'CSS', 'REST APIs'],
    status: 'Rejected',
    role: 'Frontend',
    experience: 'Entry-level',
    matchScore: 50,
  },
  {
    id: 'j8',
    title: 'AI Research Scientist',
    company: 'Deep Minds',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=DM',
    location: 'Boston, MA',
    remote: true,
    source: 'Wellfound',
    postedAt: '12 hours ago',
    tags: ['Python', 'TensorFlow', 'NLP'],
    status: 'Saved',
    role: 'AI/ML',
    experience: 'Senior',
    salary: '$160k - $210k',
    matchScore: 96,
  }
];

export const MOCK_STATS = {
  totalJobsFetched: 1248,
  newJobsToday: 35,
  savedJobs: 12,
  appliedJobs: 28,
  interviews: 2
};
