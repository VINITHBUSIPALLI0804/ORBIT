'use client';

import Sidebar from '@/components/ui/Sidebar';
import ThemeToggle from '@/components/theme/ThemeToggle';
import HelpMenu from '@/components/explain/HelpMenu';
import { useWalkthrough } from '@/components/explain/Walkthrough';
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
}: {
  title?: string;
  scenarioContext?: string;
  children: React.ReactNode;
  atmosphere?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('orbit-sidebar-collapsed') === '1';
    } catch {
      return false;
    }
  });

  const { startWalkthrough, hasCompleted } = useWalkthrough();

  return (
    <div className={`min-h-screen text-orbit-ink selection:bg-orbit-amber selection:text-orbit-bg ${
      atmosphere ? 'orbit-atmosphere' : 'bg-orbit-bg'
    } flex`}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col">
        <header className="sticky top-0 z-40 border-b border-orbit-border bg-orbit-panel px-4 py-2.5">
          <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-display font-semibold">{/* page title placeholder */}</h1>
              {scenarioContext && <div className="text-xs text-orbit-ink-faint">{scenarioContext}</div>}
            </div>

            <div className="flex items-center gap-3">
              <HelpMenu />
              {!hasCompleted && (
                <button
                  type="button"
                  onClick={startWalkthrough}
                  className="border border-orbit-border bg-orbit-panel px-2.5 py-1.5 text-xs text-orbit-ink-dim transition-colors hover:border-orbit-amber hover:text-orbit-amber"
                >
                  Tour
                </button>
              )}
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
