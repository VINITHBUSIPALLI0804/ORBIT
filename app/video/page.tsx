import OrbitShell from '@/components/orbit/OrbitShell';

export default function VideoPage() {
  return (
    <OrbitShell title="Video" atmosphere={false}>
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <header className="space-y-2">
          <h1 className="font-display text-3xl text-orbit-ink">ORBIT</h1>
          <p className="text-sm text-orbit-ink-dim">See how ORBIT turns supply disruption into an explainable operational decision.</p>
        </header>

        <main>
          <div className="overflow-hidden rounded-xl border border-orbit-border bg-orbit-panel">
            <video
              src="/explanation.mp4"
              controls
              preload="metadata"
              className="w-full h-auto max-h-[80vh] bg-black"
            />
          </div>
        </main>
      </div>
    </OrbitShell>
  );
}
