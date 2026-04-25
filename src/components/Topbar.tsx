import { Bell, Moon, Sun, Filter, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../lib/utils";

interface TopbarProps {}

export function Topbar({}: TopbarProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <header className="h-16 border-b border-border bg-[#0A0A0B]/80 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex-1 flex items-center max-w-xl">
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search titles, companies, or keywords..." 
            className="w-full pl-10 pr-4 py-2 bg-secondary border border-border rounded-full text-xs text-foreground focus:outline-none focus:border-primary/40 transition-all font-sans"
          />
        </div>
      </div>

      <div className="flex items-center gap-6 ml-4">
        <div className="text-right">
          <p className="text-[11px] text-muted-foreground uppercase">Last Sync</p>
          <p className="text-xs text-foreground/80">Just now</p>
        </div>

        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-background" />
        </button>

        <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
          JD
        </div>
      </div>
    </header>
  );
}
