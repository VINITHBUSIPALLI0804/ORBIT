'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from '@/components/theme/ThemeToggle';
import HelpMenu from '@/components/explain/HelpMenu';
import { useWalkthrough } from '@/components/explain/Walkthrough';

export interface NavItem {
  href: string;
  label: string;
}

const PRIMARY_NAV: NavItem[] = [
  { href: '/command', label: 'Command' },
  { href: '/network', label: 'Network' },
  { href: '/simulate', label: 'Scenario' },
  { href: '/video', label: 'Video' },
  { href: '/decide', label: 'Decision' },
  { href: '/ledger', label: 'Ledger' },
];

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
  const pathname = usePathname();
  const { startWalkthrough, hasCompleted } = useWalkthrough();

  const isCurrent = (href: string) => {
    if (href === '/' && pathname === '/') return true;
    if (href !== '/' && pathname?.startsWith(href)) return true;
    return false;
  };

  return (
    <div
      className={`min-h-screen text-orbit-ink selection:bg-orbit-amber selection:text-orbit-bg ${
        atmosphere ? 'orbit-atmosphere' : 'bg-orbit-bg'
      }`}
    >
      <header className="sticky top-0 z-40 border-b border-orbit-border orbit-glass">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 transition-colors hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
              title="ORBIT overview"
            >
              <span className="relative flex h-5 w-5 items-center justify-center" aria-hidden="true">
                <span className="absolute inset-0 rounded-full border border-orbit-amber/50" />
                <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" />
              </span>
              <span className="text-sm font-semibold tracking-wide text-orbit-ink">ORBIT</span>
            </Link>
            <span className="hidden h-4 w-px bg-orbit-border-strong sm:block" aria-hidden="true" />
            <Link
              href="/"
              className={`hidden text-xs sm:inline-block transition-colors ${
                pathname === '/'
                  ? 'text-orbit-amber'
                  : 'text-orbit-ink-faint hover:text-orbit-ink-dim'
              }`}
            >
              Overview
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="flex flex-1 items-center justify-center gap-1 overflow-x-auto py-1 scrollbar-none"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isCurrent(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative whitespace-nowrap px-2.5 py-1.5 text-xs transition-colors sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber ${
                    active
                      ? 'text-orbit-ink'
                      : 'text-orbit-ink-dim hover:text-orbit-ink'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-2 right-2 h-px transition-colors ${
                      active ? 'bg-orbit-amber' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {scenarioContext && (
              <span className="hidden text-xs text-orbit-ink-faint 2xl:inline-block">
                {scenarioContext}
              </span>
            )}
            <HelpMenu />
            {!hasCompleted && (
              <button
                type="button"
                onClick={startWalkthrough}
                className="border border-orbit-border bg-orbit-panel px-2.5 py-1.5 text-xs text-orbit-ink-dim transition-colors hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber"
                title="Start guided tour"
              >
                Tour
              </button>
            )}
            <ThemeToggle />
            <Link
              href="/profile"
              className="text-xs text-orbit-ink-faint hover:text-orbit-ink transition-colors"
            >
              Profile
            </Link>
            <div
              role="status"
              className="flex items-center gap-2 rounded-sm border border-orbit-red/35 bg-orbit-red-soft px-2 py-1"
              title="Hormuz corridor unavailable in the baseline scenario"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-orbit-red"
                aria-hidden="true"
              />
              <span className="hidden text-[11px] text-orbit-red sm:inline">Hormuz disrupted</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </main>
    </div>
  );
}
