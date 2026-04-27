import { motion } from 'motion/react';
import { Briefcase, LayoutDashboard, SearchCode, Bot } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp } from '../context/AppContext';

export type NavItem = 'Dashboard' | 'Job Feed' | 'Tracker';

interface SidebarProps {
  currentNav: NavItem;
  setCurrentNav: (nav: NavItem) => void;
}

export function Sidebar({ currentNav, setCurrentNav }: SidebarProps) {
  const { stats, feedJobs } = useApp();

  const navs = [
    { name: 'Dashboard', icon: LayoutDashboard, badge: null },
    { name: 'Job Feed', icon: SearchCode, badge: feedJobs.length > 0 ? feedJobs.length : null },
    { name: 'Tracker', icon: Briefcase, badge: stats.saved + stats.applied + stats.interviews + stats.offered + stats.rejected || null },
  ] as const;

  return (
    <aside className="w-64 bg-[#0F0F11] border-r border-border flex flex-col h-full">
      <div className="p-6">
        <h1 className="text-xl font-bold serif-title text-primary tracking-tight">
          JobAggregator
        </h1>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">Career Aggregator</p>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navs.map((nav) => {
          const active = currentNav === nav.name;
          return (
            <button
              key={nav.name}
              onClick={() => setCurrentNav(nav.name as NavItem)}
              className={cn(
                'w-full p-3 flex items-center gap-3 rounded-lg text-sm font-medium transition-all relative cursor-pointer',
                active
                  ? 'text-foreground bg-white/5'
                  : 'text-muted-foreground hover:bg-white/5 hover:text-foreground',
              )}
            >
              {active && (
                <motion.div
                  layoutId="activeNav"
                  className="w-2 h-2 rounded-full bg-primary absolute left-3"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <div className={cn('flex items-center gap-3 flex-1 transition-transform', active ? 'ml-4' : '')}>
                <nav.icon className="w-4 h-4" />
                {nav.name}
                {nav.badge != null && (
                  <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/50 font-mono">
                    {nav.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Stats summary */}
      <div className="p-4 border-t border-border space-y-3">
        <div className="bg-secondary/50 rounded-xl p-4 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
            Pipeline
          </p>
          {[
            { label: 'Saved', value: stats.saved, color: 'bg-blue-400' },
            { label: 'Applied', value: stats.applied, color: 'bg-purple-400' },
            { label: 'Interview', value: stats.interviews, color: 'bg-orange-400' },
            { label: 'Offered', value: stats.offered, color: 'bg-[#10b981]' },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className={cn('w-1.5 h-1.5 rounded-full', color)} />
                {label}
              </div>
              <span className="font-mono text-foreground/70">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
