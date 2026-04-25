import { MapPin, Globe, Clock, Building2, Bookmark, CheckCircle, ExternalLink, BookmarkCheck } from "lucide-react";
import { Job } from "../data";
import { cn } from "../lib/utils";
import { useState } from "react";
import { motion } from "motion/react";

interface JobCardProps {
  key?: string;
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  const [isSaved, setIsSaved] = useState(job.status === "Saved");
  const [isApplied, setIsApplied] = useState(job.status === "Applied" || job.status === "Interview");
  const fallbackLogo = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(job.company)}`;

  const handleViewJob = () => {
    if (!job.applyUrl) {
      return;
    }

    window.open(job.applyUrl, "_blank", "noopener,noreferrer");
  };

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
             onError={(event) => {
               event.currentTarget.src = fallbackLogo;
             }}
             className="w-14 h-14 rounded-lg bg-secondary shrink-0 border border-white/5"
           />
           <div>
             <h3 className="text-base font-semibold text-white group-hover:text-primary transition-colors mb-1">{job.title}</h3>
             <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
               <span className="flex items-center gap-1 font-medium"><Building2 className="w-4 h-4" /> {job.company}</span>
               <span>•</span>
               <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
               <span>•</span>
               <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {job.postedAt}</span>
             </div>
             
             <div className="flex flex-wrap gap-2 mb-4">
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
           </div>
        </div>

        <div className="flex flex-col gap-2 items-end">
           <div className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-full border border-border/50 text-xs font-semibold text-muted-foreground">
              From {job.source}
           </div>
           {job.status === "New" && !isSaved && !isApplied && (
             <span className="inline-flex w-2 h-2 rounded-full bg-primary" />
           )}
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-white/5 mt-2">
        <button 
          onClick={() => setIsSaved(!isSaved)}
          className={cn(
            "flex items-center gap-2 px-4 py-1.5 text-[11px] font-medium rounded-lg transition-colors border",
            isSaved 
              ? "bg-primary/10 text-primary border-primary/30" 
              : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
          )}
        >
          {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          {isSaved ? "SAVED" : "SAVE"}
        </button>

        <button 
          onClick={() => setIsApplied(!isApplied)}
          disabled={isApplied}
          className={cn(
            "flex items-center gap-2 px-4 py-1.5 text-[11px] font-medium rounded-lg transition-colors border",
            isApplied 
              ? "bg-[#10b981]/10 text-[#10b981] border-[#10b981]/20" 
              : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
          )}
        >
          {isApplied ? <CheckCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5 opacity-50" />}
          {isApplied ? "APPLIED" : "MARK APPLIED"}
        </button>

        <button
          onClick={handleViewJob}
          disabled={!job.applyUrl}
          className="flex items-center gap-2 px-4 py-1.5 text-[11px] font-bold uppercase tracking-tight bg-primary text-black hover:bg-primary/90 rounded-lg transition-colors shadow-sm ml-auto disabled:opacity-40 disabled:cursor-not-allowed"
        >
          View Job <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
