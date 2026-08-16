'use client';

import Link from 'next/link';

/**
 * Persistent Help entry in the application shell.
 */
export default function HelpMenu() {
  return (
    <Link
      href="/help"
                className="border border-orbit-border bg-orbit-panel px-2.5 py-1.5 text-xs text-orbit-ink-dim transition-colors hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber touch-friendly"
      title="Help and glossary"
    >
      Help
    </Link>
  );
}
