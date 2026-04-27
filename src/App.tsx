import { useState } from 'react';
import { Sidebar, NavItem } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './views/DashboardView';
import { JobFeedView } from './views/JobFeedView';
import { TrackerView } from './views/TrackerView';
import { AppProvider } from './context/AppContext';
import { AiPanel } from './components/AiPanel';

export default function App() {
  const [currentNav, setCurrentNav] = useState<NavItem>('Dashboard');

  return (
    <AppProvider>
      <div className="flex h-screen bg-background overflow-hidden font-sans">
        <Sidebar currentNav={currentNav} setCurrentNav={setCurrentNav} />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <Topbar />

          <main className="flex-1 overflow-y-auto">
            {currentNav === 'Dashboard' && <DashboardView />}
            {currentNav === 'Job Feed' && <JobFeedView />}
            {currentNav === 'Tracker' && <TrackerView />}
          </main>

          <footer className="border-t border-border px-8 py-3 text-[11px] text-white/50">
            Copyright Jelson Joseph 2026. All rights reserved.
          </footer>
        </div>

        {/* Global AI panel (slide-in from right) */}
        <AiPanel />
      </div>
    </AppProvider>
  );
}
