import { Bell, Search, Bot, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export function Topbar() {
  const { searchQuery, setSearchQuery, lastSyncLabel, newJobsCount, dismissNewCount, isRefreshing, refreshFeed, setIsAiPanelOpen, isAiPanelOpen } = useApp();

  async function handleNotificationToggle() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  return (
    <header className="h-16 border-b border-border bg-[#0A0A0B]/80 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-10">
      {/* Search */}
      <div className="flex-1 flex items-center max-w-xl">
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            id="global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, companies, or keywords..."
            className="w-full pl-10 pr-4 py-2 bg-secondary border border-border rounded-full text-xs text-foreground focus:outline-none focus:border-primary/40 transition-all font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-5 ml-4">
        {/* Sync info */}
        <div className="text-right">
          <p className="text-[11px] text-muted-foreground uppercase">Last Sync</p>
          <p className="text-xs text-foreground/80 flex items-center gap-1">
            {lastSyncLabel}
            <button onClick={refreshFeed} title="Refresh now" className="text-white/30 hover:text-primary transition-colors ml-1">
              <RefreshCw className={cn('w-3 h-3', isRefreshing && 'animate-spin')} />
            </button>
          </p>
        </div>

        {/* AI Assistant button */}
        <button
          onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all',
            isAiPanelOpen
              ? 'bg-primary/20 border-primary/40 text-primary'
              : 'bg-white/5 border-white/10 text-white/60 hover:border-primary/30 hover:text-primary',
          )}
        >
          <Bot className="w-3.5 h-3.5" />
          JobAI
        </button>

        {/* Notifications */}
        <button
          onClick={() => { void handleNotificationToggle(); dismissNewCount(); }}
          className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
          title="Enable job alerts"
        >
          <Bell className="w-4 h-4" />
          {newJobsCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-primary rounded-full border-2 border-background text-[9px] font-bold text-black flex items-center justify-center px-0.5">
              {newJobsCount > 99 ? '99+' : newJobsCount}
            </span>
          )}
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
          JD
        </div>
      </div>
    </header>
  );
}
