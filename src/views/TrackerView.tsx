import { DUMMY_JOBS, Job, JobStatus } from "../data";
import { motion } from "motion/react";
import { Plus } from "lucide-react";

const COLUMNS: { id: JobStatus; label: string; color: string }[] = [
  { id: "Saved", label: "Saved", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  { id: "Applied", label: "Applied", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  { id: "Interview", label: "Interview", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  { id: "Rejected", label: "Rejected", color: "bg-red-500/10 text-red-500 border-red-500/20" },
];

function KanbanCard({ job }: { key?: string; job: Job }) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card p-3 rounded-lg cursor-grab active:cursor-grabbing hover:bg-white/[0.03] transition-colors"
    >
      <div className="flex items-start gap-3 mb-2">
         <img src={job.logoUrl} alt={job.company} className="w-8 h-8 rounded shrink-0 border border-white/5" />
         <div>
            <h4 className="text-sm font-semibold leading-tight line-clamp-1">{job.title}</h4>
            <p className="text-xs text-muted-foreground">{job.company}</p>
         </div>
      </div>
      <div className="flex items-center justify-between mt-3">
         <span className="text-[9px] uppercase font-bold tracking-wider text-white/40 px-1.5 py-0.5 bg-white/5 border border-white/10 rounded">
           {job.source}
         </span>
         <span className="text-xs text-muted-foreground">
           {job.postedAt}
         </span>
      </div>
    </motion.div>
  );
}

export function TrackerView() {
  return (
    <div className="p-8 max-w-[1600px] mx-auto h-full flex flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-1 serif-title text-white">Job Tracker</h2>
          <p className="text-muted-foreground text-sm">Manage your application pipeline.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-1.5 bg-primary text-black rounded-lg text-[11px] font-bold tracking-tight uppercase hover:bg-primary/90 transition-colors shadow-sm cursor-not-allowed opacity-80">
          <Plus className="w-4 h-4" /> Add Manual Entry
        </button>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-4 h-full min-w-max items-start">
          {COLUMNS.map((col) => {
            const columnJobs = DUMMY_JOBS.filter(j => j.status === col.id);
            return (
              <div key={col.id} className="w-80 flex flex-col max-h-full">
                <div className="flex items-center justify-between mb-3">
                  <div className={`px-2.5 py-1 rounded-md border text-xs font-bold uppercase tracking-wider ${col.color}`}>
                    {col.label}
                  </div>
                  <span className="text-sm font-medium text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
                    {columnJobs.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto bg-black/20 rounded-xl border border-white/5 p-2 space-y-2 min-h-[200px] custom-scrollbar">
                  {columnJobs.map(job => (
                    <KanbanCard key={job.id} job={job} />
                  ))}
                  {columnJobs.length === 0 && (
                    <div className="h-full flex items-center justify-center text-sm text-white/30 italic border border-dashed border-white/10 rounded-lg p-4 text-center">
                      No jobs in this column
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
