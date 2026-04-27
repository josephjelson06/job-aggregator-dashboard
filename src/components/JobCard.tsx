import { MapPin, Globe, Clock, Building2, Bookmark, CheckCircle, ExternalLink, BookmarkCheck, Bot } from 'lucide-react';
import { Job } from '../data';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';

interface JobCardProps {
  key?: string;
  job: Job;
  compact?: boolean;
}

export function JobCard({ job, compact = false }: JobCardProps) {
  const { toggleSave, applyJob, isJobSaved, isJobApplied, getJobColumn, setIsAiPanelOpen, setSelectedJobForAi } = useApp();
  const saved = isJobSaved(job.id);
  const applied = isJobApplied(job.id);
  const column = getJobColumn(job.id);
  const fallbackLogo = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(job.company)}`;

  function handleAsk() {
    setSelectedJobForAi(job);
    setIsAiPanelOpen(true);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card shadow-sm hover:bg-white/[0.03] transition-colors rounded-xl p-5 group"
    >
      <div className="flex items-start justify-between">
        <div className="flex gap-4">
          <img
            src={job.logoUrl || fallbackLogo}
            alt={job.company}
            onError={(e) => { e.currentTarget.src = fallbackLogo; }}
            className="w-14 h-14 rounded-lg bg-secondary shrink-0 border border-white/5"
          />
          <div>
            <h3 className="text-base font-semibold text-white group-hover:text-primary transition-colors mb-1">
              {job.title}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3 flex-wrap">
              <span className="flex items-center gap-1 font-medium">
                <Building2 className="w-4 h-4" /> {job.company}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" /> {job.location}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" /> {job.postedAt}
              </span>
            </div>

            {!compact && (
              <div className="flex flex-wrap gap-2 mb-1">
                {job.tags.map((tag) => (
                  <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/80">
                    {tag}
                  </span>
                ))}
                {job.remote && (
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded-full text-[9px] font-medium border border-blue-500/20 flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Remote
                  </span>
                )}
                {job.salary && (
                  <span className="px-2 py-0.5 bg-[#10b981]/10 text-[#10b981] rounded-full text-[9px] font-medium border border-[#10b981]/20">
                    {job.salary}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 items-end shrink-0 ml-2">
          <div className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-full border border-border/50 text-xs font-semibold text-muted-foreground">
            From {job.source}
          </div>
          {column && (
            <span className={cn(
              'text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border',
              column === 'Saved' && 'bg-blue-500/10 text-blue-400 border-blue-500/20',
              column === 'Applied' && 'bg-purple-500/10 text-purple-400 border-purple-500/20',
              column === 'Interview' && 'bg-orange-500/10 text-orange-400 border-orange-500/20',
              column === 'Offered' && 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/20',
              column === 'Rejected' && 'bg-red-500/10 text-red-500 border-red-500/20',
            )}>
              {column}
            </span>
          )}
          {!column && <span className="inline-flex w-2 h-2 rounded-full bg-primary" />}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-white/5 mt-3 flex-wrap">
        <button
          onClick={() => toggleSave(job)}
          className={cn(
            'flex items-center gap-2 px-4 py-1.5 text-[11px] font-medium rounded-lg transition-colors border',
            saved
              ? 'bg-primary/10 text-primary border-primary/30'
              : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80',
          )}
        >
          {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          {saved ? 'SAVED' : 'SAVE'}
        </button>

        <button
          onClick={() => applyJob(job)}
          disabled={applied}
          className={cn(
            'flex items-center gap-2 px-4 py-1.5 text-[11px] font-medium rounded-lg transition-colors border',
            applied
              ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/20'
              : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80',
          )}
        >
          <CheckCircle className={cn('w-3.5 h-3.5', !applied && 'opacity-50')} />
          {applied ? 'APPLIED' : 'MARK APPLIED'}
        </button>

        <button
          onClick={handleAsk}
          className="flex items-center gap-2 px-4 py-1.5 text-[11px] font-medium rounded-lg transition-colors border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary"
        >
          <Bot className="w-3.5 h-3.5" /> Ask AI
        </button>

        <button
          onClick={() => job.applyUrl && window.open(job.applyUrl, '_blank', 'noopener,noreferrer')}
          disabled={!job.applyUrl}
          className="flex items-center gap-2 px-4 py-1.5 text-[11px] font-bold uppercase tracking-tight bg-primary text-black hover:bg-primary/90 rounded-lg transition-colors shadow-sm ml-auto disabled:opacity-40 disabled:cursor-not-allowed"
        >
          View Job <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
