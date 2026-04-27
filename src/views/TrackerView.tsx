import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Job, JobStatus, TrackerEntry } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, ExternalLink, Bot, GripVertical } from 'lucide-react';
import { AddJobModal } from '../components/AddJobModal';
import { cn } from '../lib/utils';

const COLUMNS: { id: JobStatus; label: string; color: string; headerColor: string }[] = [
  { id: 'Saved',     label: 'Saved',     color: 'border-blue-500/20',   headerColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  { id: 'Applied',   label: 'Applied',   color: 'border-purple-500/20', headerColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  { id: 'Interview', label: 'Interview', color: 'border-orange-500/20', headerColor: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  { id: 'Offered',   label: 'Offered',   color: 'border-[#10b981]/20',  headerColor: 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/20' },
  { id: 'Rejected',  label: 'Rejected',  color: 'border-red-500/20',    headerColor: 'bg-red-500/10 text-red-500 border-red-500/20' },
];

function KanbanCard({
  entry,
  onDragStart,
  onRemove,
  onAsk,
}:  {
  entry: TrackerEntry;
  onDragStart: (id: string) => void;
  onRemove: (id: string) => void;
  onAsk: (job: Job) => void;
}) {

  const { job } = entry;
  const fallbackLogo = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(job.company)}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      draggable
      onDragStart={() => onDragStart(entry.job.id)}
      className="glass-card p-3 rounded-lg cursor-grab active:cursor-grabbing hover:bg-white/[0.04] transition-colors group"
    >
      <div className="flex items-start gap-2 mb-2">
        <GripVertical className="w-3 h-3 text-white/20 mt-1 shrink-0" />
        <img
          src={job.logoUrl || fallbackLogo}
          onError={(e) => { e.currentTarget.src = fallbackLogo; }}
          alt={job.company}
          className="w-8 h-8 rounded border border-white/5 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-semibold leading-tight line-clamp-2 text-white">{job.title}</h4>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{job.company}</p>
        </div>
      </div>

      {job.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2 ml-5">
          {job.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/8 text-white/50">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between ml-5 mt-2">
        <span className="text-[9px] text-white/30">{job.postedAt}</span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onAsk(job)}
            title="Ask AI about this job"
            className="p-1 rounded hover:bg-primary/10 text-primary/50 hover:text-primary transition-colors"
          >
            <Bot className="w-3 h-3" />
          </button>
          {job.applyUrl && (
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="View job"
              className="p-1 rounded hover:bg-white/5 text-white/30 hover:text-white transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            onClick={() => onRemove(entry.id)}
            title="Remove from tracker"
            className="p-1 rounded hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {entry.notes && (
        <p className="mt-2 ml-5 text-[9px] text-white/30 italic border-t border-white/5 pt-1.5 line-clamp-2">
          {entry.notes}
        </p>
      )}
    </motion.div>
  );
}

export function TrackerView() {
  const { trackerEntries, moveJob, removeFromTracker, setIsAiPanelOpen, setSelectedJobForAi } = useApp();
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<JobStatus | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  function handleDragStart(jobId: string) {
    setDraggedJobId(jobId);
  }

  function handleDragOver(e: React.DragEvent, col: JobStatus) {
    e.preventDefault();
    setDragOverCol(col);
  }

  function handleDrop(e: React.DragEvent, col: JobStatus) {
    e.preventDefault();
    if (draggedJobId) {
      moveJob(draggedJobId, col);
    }
    setDraggedJobId(null);
    setDragOverCol(null);
  }

  function handleDragEnd() {
    setDraggedJobId(null);
    setDragOverCol(null);
  }

  function handleAsk(job: Job) {
    setSelectedJobForAi(job);
    setIsAiPanelOpen(true);
  }

  const totalEntries = trackerEntries.length;

  return (
    <div className="p-8 max-w-[1800px] mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-1 serif-title text-white">Job Tracker</h2>
          <p className="text-muted-foreground text-sm">
            {totalEntries === 0
              ? 'Save or apply to jobs in the Job Feed to populate your tracker.'
              : `${totalEntries} job${totalEntries !== 1 ? 's' : ''} in your pipeline · drag cards to move between columns`}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-1.5 bg-primary text-black rounded-lg text-[11px] font-bold tracking-tight uppercase hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Manual Entry
        </button>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-4 h-full min-w-max items-start">
          {COLUMNS.map((col) => {
            const colEntries = trackerEntries.filter((e) => e.column === col.id);
            const isDragTarget = dragOverCol === col.id;

            return (
              <div
                key={col.id}
                className="w-72 flex flex-col"
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDrop={(e) => handleDrop(e, col.id)}
                onDragLeave={() => setDragOverCol(null)}
              >
                {/* Column header */}
                <div className="flex items-center justify-between mb-3">
                  <div className={cn('px-2.5 py-1 rounded-md border text-xs font-bold uppercase tracking-wider', col.headerColor)}>
                    {col.label}
                  </div>
                  <span className="text-sm font-medium text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
                    {colEntries.length}
                  </span>
                </div>

                {/* Column body */}
                <div
                  className={cn(
                    'flex-1 rounded-xl border p-2 space-y-2 min-h-[300px] transition-all custom-scrollbar overflow-y-auto',
                    isDragTarget
                      ? cn('bg-white/[0.04] border-dashed', col.color)
                      : 'bg-black/20 border-white/5',
                  )}
                >
                  <AnimatePresence>
                    {colEntries.map((entry) => (
                      <React.Fragment key={entry.id}>
                        <KanbanCard
                          entry={entry}
                          onDragStart={handleDragStart}
                          onRemove={removeFromTracker}
                          onAsk={handleAsk}
                        />
                      </React.Fragment>
                    ))}
                  </AnimatePresence>

                  {colEntries.length === 0 && (
                    <div className={cn(
                      'h-full min-h-[260px] flex items-center justify-center text-[11px] text-white/20 italic border border-dashed rounded-lg p-4 text-center transition-colors',
                      isDragTarget ? 'border-white/30 text-white/40' : 'border-white/8',
                    )}>
                      {isDragTarget ? 'Drop here' : 'No jobs yet'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AddJobModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
