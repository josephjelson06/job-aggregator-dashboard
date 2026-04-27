import React, { useState } from 'react';
import { X, Briefcase, MapPin, Globe, Link, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Job, JobStatus, ExperienceLevel, JobRole } from '../data';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

interface AddJobModalProps {
  open: boolean;
  onClose: () => void;
}

const COLUMNS: { value: JobStatus; label: string }[] = [
  { value: 'Saved', label: 'Saved' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Offered', label: 'Offered' },
  { value: 'Rejected', label: 'Rejected' },
];

const ROLES: JobRole[] = ['Frontend', 'Backend', 'Fullstack', 'AI/ML', 'Design', 'Product', 'Other'];
const EXPERIENCE: ExperienceLevel[] = ['Internship', 'Entry-level', 'Mid-level', 'Senior'];

export function AddJobModal({ open, onClose }: AddJobModalProps) {
  const { addManualEntry } = useApp();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [remote, setRemote] = useState(false);
  const [applyUrl, setApplyUrl] = useState('');
  const [salary, setSalary] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [role, setRole] = useState<JobRole>('Fullstack');
  const [experience, setExperience] = useState<ExperienceLevel>('Mid-level');
  const [column, setColumn] = useState<JobStatus>('Saved');
  const [notes, setNotes] = useState('');

  function reset() {
    setTitle(''); setCompany(''); setLocation(''); setRemote(false);
    setApplyUrl(''); setSalary(''); setTagsRaw(''); setRole('Fullstack');
    setExperience('Mid-level'); setColumn('Saved'); setNotes('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !company.trim()) return;

    const job: Job = {
      id: `manual-${Date.now()}`,
      title: title.trim(),
      company: company.trim(),
      location: location.trim() || (remote ? 'Remote' : 'Unknown'),
      remote,
      source: 'LinkedIn', // default source for manual entries
      postedAt: 'just now',
      tags: tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
      role,
      experience,
      salary: salary.trim() || undefined,
      applyUrl: applyUrl.trim() || undefined,
      logoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(company.trim())}`,
      matchScore: 80,
    };

    addManualEntry({ job, column, notes: notes.trim() || undefined });
    reset();
    onClose();
  }

  const inputCls =
    'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-primary/40 transition-colors';

  const labelCls = 'block text-[10px] text-white/50 uppercase tracking-wider mb-1';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-lg bg-[#111113] border border-white/10 rounded-2xl shadow-2xl pointer-events-auto max-h-[90vh] overflow-y-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Add Job Manually</p>
                    <p className="text-[10px] text-white/40">Track a job from any source</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                {/* Title + Company */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Job Title *</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Senior React Developer"
                      required
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Company *</label>
                    <input
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Acme Corp"
                      required
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Location + Remote */}
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className={labelCls}>
                      <MapPin className="inline w-3 h-3 mr-1" />Location
                    </label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. San Francisco, CA"
                      className={inputCls}
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer pb-2">
                    <div
                      onClick={() => setRemote((r) => !r)}
                      className={cn(
                        'w-8 h-4 rounded-full transition-colors relative',
                        remote ? 'bg-primary' : 'bg-white/10',
                      )}
                    >
                      <div
                        className={cn(
                          'absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform',
                          remote ? 'translate-x-4' : 'translate-x-0.5',
                        )}
                      />
                    </div>
                    <span className="text-xs text-white/60 flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Remote
                    </span>
                  </label>
                </div>

                {/* Apply URL + Salary */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>
                      <Link className="inline w-3 h-3 mr-1" />Apply URL
                    </label>
                    <input
                      value={applyUrl}
                      onChange={(e) => setApplyUrl(e.target.value)}
                      placeholder="https://..."
                      type="url"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Salary / Compensation</label>
                    <input
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      placeholder="e.g. $100k - $120k"
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className={labelCls}>
                    <Tag className="inline w-3 h-3 mr-1" />Skills / Tags
                    <span className="text-white/20 ml-1 normal-case tracking-normal">(comma separated)</span>
                  </label>
                  <input
                    value={tagsRaw}
                    onChange={(e) => setTagsRaw(e.target.value)}
                    placeholder="React, TypeScript, Node.js"
                    className={inputCls}
                  />
                </div>

                {/* Role + Experience */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as JobRole)}
                      className={cn(inputCls, 'cursor-pointer')}
                    >
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Experience Level</label>
                    <select
                      value={experience}
                      onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                      className={cn(inputCls, 'cursor-pointer')}
                    >
                      {EXPERIENCE.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                </div>

                {/* Tracker Column */}
                <div>
                  <label className={labelCls}>Add to Column</label>
                  <div className="flex gap-2 flex-wrap">
                    {COLUMNS.map((col) => (
                      <button
                        key={col.value}
                        type="button"
                        onClick={() => setColumn(col.value)}
                        className={cn(
                          'px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors',
                          column === col.value
                            ? 'bg-primary/20 border-primary/40 text-primary'
                            : 'bg-white/5 border-white/10 text-white/50 hover:border-white/20',
                        )}
                      >
                        {col.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className={labelCls}>Notes (optional)</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any personal notes about this job..."
                    className={cn(inputCls, 'resize-none')}
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { reset(); onClose(); }}
                    className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs text-white/60 hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-lg bg-primary text-black text-xs font-bold hover:bg-primary/90 transition-colors"
                  >
                    Add to Tracker
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
