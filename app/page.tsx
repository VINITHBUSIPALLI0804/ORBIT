import Link from 'next/link';

/**
 * Placeholder. The Thesis screen is built in a later stage — Stage 1 ships the
 * engineering foundation only.
 */
export default function Home() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-20">
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
          Stage 1 · engineering foundation
        </p>
        <h1 className="text-3xl tracking-tight text-neutral-100">ORBIT</h1>
        <p className="text-neutral-400">
          When the shortest route disappears, decisions become the infrastructure.
        </p>
      </div>
      <p className="text-sm text-neutral-500">
        Screens are not built yet. The dataset, solver, validator and self-tests
        are in place and verifiable below.
      </p>
      <Link
        href="/dev"
        className="w-fit border border-neutral-700 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-neutral-200 hover:border-neutral-500"
      >
        Open solver verification →
      </Link>
    </main>
  );
}
