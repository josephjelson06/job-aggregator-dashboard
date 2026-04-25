import { motion } from "motion/react";
import { Briefcase, LayoutDashboard, Bookmark, CheckCircle, Search, Filter, SearchCode } from "lucide-react";
import { cn } from "../lib/utils";

export type NavItem = "Dashboard" | "Job Feed" | "Tracker";

interface SidebarProps {
  currentNav: NavItem;
  setCurrentNav: (nav: NavItem) => void;
}

export function Sidebar({ currentNav, setCurrentNav }: SidebarProps) {
  const navs = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Job Feed", icon: SearchCode },
    { name: "Tracker", icon: Briefcase },
  ];

  return (
    <aside className="w-64 bg-[#0F0F11] border-r border-border flex flex-col h-full">
      <div className="p-6">
        <h1 className="text-xl font-bold serif-title text-primary tracking-tight flex items-center gap-2">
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
                "w-full p-3 flex items-center gap-3 rounded-lg text-sm font-medium transition-all relative cursor-pointer",
                active ? "text-foreground bg-white/5" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              {active && (
                <motion.div
                  layoutId="activeNav"
                  className="w-2 h-2 rounded-full bg-primary absolute left-3"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={cn("flex items-center gap-3 transition-transform", active ? "ml-4" : "")}>
                <nav.icon className="w-4 h-4" />
                {nav.name}
              </div>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="bg-secondary/50 rounded-xl p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Daily Quota</p>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium">Auto-fetches</span>
            <span className="text-xs">45/100</span>
          </div>
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary w-[45%]" />
          </div>
        </div>
      </div>
    </aside>
  );
}
