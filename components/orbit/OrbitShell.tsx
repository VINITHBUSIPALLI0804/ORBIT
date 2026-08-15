/**
 * ORBIT shell shared by the production screens (Scenario Lab, Network &
 * Exposure, Decision Engine). `title` names the current screen; `links`
 * point at the sibling screens so the product navigates as one unit.
 * Defaults keep the Scenario Lab rendering unchanged.
 */

import Link from 'next/link';

export default function OrbitShell({
  title = 'Scenario Lab',
  links = [],
  children,
}: {
  title?: string;
  links?: Array<{ href: string; label: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-orbit-bg text-orbit-ink">
      <header className="sticky top-0 z-10 border-b border-orbit-border bg-orbit-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-orbit-ink">
              ORBIT
            </span>
            <span className="h-4 w-px bg-orbit-border-strong" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-dim">
              {title}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-faint underline-offset-4 hover:text-orbit-amber hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
              >
                {link.label} →
              </Link>
            ))}
            <div className="flex items-center gap-2 rounded-sm border border-orbit-red/40 bg-orbit-red/10 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-orbit-red" aria-hidden="true" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-orbit-red">
                Hormuz · Disrupted
              </span>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
