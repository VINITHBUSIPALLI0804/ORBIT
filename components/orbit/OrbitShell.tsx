'use client';

import Sidebar from '@/components/ui/Sidebar';
import ThemeToggle from '@/components/theme/ThemeToggle';
import HelpMenu from '@/components/explain/HelpMenu';
import { useEffect, useState } from 'react';

export interface NavItem {
  href: string;
  label: string;
}

// Navigation is handled by the Sidebar component now.

export default function OrbitShell({
  scenarioContext,
  children,
  atmosphere = true,
  title,
}: {
  title?: string;
  scenarioContext?: string;
  children: React.ReactNode;
  atmosphere?: boolean;
}) {
  // Start with a deterministic server-safe value; read persisted preference after mount
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('orbit-sidebar-collapsed') : null;
      if (saved !== null) setCollapsed(saved === '1');
    } catch {
      // ignore
    }
  }, []);

  

  return (
    <div className={`min-h-screen text-orbit-ink selection:bg-orbit-amber selection:text-orbit-bg ${
      atmosphere ? 'orbit-atmosphere' : 'bg-orbit-bg'
    } flex`}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col">
        <header className="sticky top-0 z-40 border-b border-orbit-border bg-orbit-panel-raised/60 backdrop-blur-sm px-4 py-3 shadow-sm">
          <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-display font-semibold">{title ?? ''}</h1>
              {scenarioContext && <div className="text-xs text-orbit-ink-faint">{scenarioContext}</div>}
            </div>

            <div className="flex items-center gap-3">
              <HelpMenu />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
