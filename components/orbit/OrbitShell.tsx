'use client';

/**
 * Unified ORBIT Navigation & Application Shell
 *
 * Sequence: COMMAND → NETWORK → SCENARIO → DECIDE → LEDGER
 *
 * Sits at the intersection of high-stakes energy operations, financial
 * terminal, and editorial data product.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface NavItem {
  href: string;
  label: string;
  sublabel?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { href: '/command', label: 'COMMAND', sublabel: 'Where are we?' },
  { href: '/network', label: 'NETWORK', sublabel: 'Why exposed?' },
  { href: '/simulate', label: 'SCENARIO', sublabel: 'What happens?' },
  { href: '/decide', label: 'DECIDE', sublabel: 'What to do?' },
  { href: '/ledger', label: 'LEDGER', sublabel: 'What decided?' },
];

export default function OrbitShell({
  scenarioContext,
  children,
}: {
  title?: string;
  scenarioContext?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isCurrent = (href: string) => {
    if (href === '/' && pathname === '/') return true;
    if (href !== '/' && pathname?.startsWith(href)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-orbit-bg text-orbit-ink selection:bg-orbit-amber selection:text-orbit-bg">
      {/* GLOBAL TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-orbit-border bg-orbit-bg/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          {/* Brand & Page Identity */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.25em] text-orbit-ink transition-colors hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
              title="ORBIT — Thesis / Home"
            >
              <span className="inline-block h-2 w-2 bg-orbit-amber" aria-hidden="true" />
              ORBIT
            </Link>
            <span className="h-4 w-px bg-orbit-border-strong" aria-hidden="true" />
            <Link
              href="/"
              className={`hidden font-mono text-[10px] uppercase tracking-[0.16em] sm:inline-block transition-colors ${
                pathname === '/' ? 'text-orbit-amber' : 'text-orbit-ink-faint hover:text-orbit-ink-dim'
              }`}
            >
              THESIS
            </Link>
          </div>

          {/* Core Decision Journey Navigation */}
          <nav
            aria-label="Core decision journey"
            className="flex items-center overflow-x-auto py-1 scrollbar-none gap-1 sm:gap-2"
          >
            {PRIMARY_NAV.map((item, idx) => {
              const active = isCurrent(item.href);
              return (
                <div key={item.href} className="flex items-center">
                  {idx > 0 && (
                    <span
                      className="mx-1 hidden font-mono text-[9px] text-orbit-border-strong md:inline-block select-none"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  )}
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber ${
                      active
                        ? 'bg-orbit-panel text-orbit-amber font-semibold shadow-xs'
                        : 'text-orbit-ink-dim hover:bg-orbit-panel/60 hover:text-orbit-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span
                        className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-orbit-amber"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Operational Status Badges */}
          <div className="flex items-center gap-2 shrink-0">
            {scenarioContext && (
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint xl:inline-block">
                {scenarioContext}
              </span>
            )}
            <div
              role="status"
              className="flex items-center gap-2 rounded-sm border border-orbit-red/40 bg-orbit-red/10 px-2.5 py-1"
              title="Corridor Status: Hormuz Closed"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-orbit-red animate-pulse" aria-hidden="true" />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-orbit-red">
                HORMUZ · DISRUPTED
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN VIEWPORT */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
