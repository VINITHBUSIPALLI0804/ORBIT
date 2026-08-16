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
              controls
              playsInline
              preload="metadata"
              src="https://res.cloudinary.com/owdogn7e/video/upload/v1786888146/video.mp4"
              className="w-full h-full object-contain"
            />
          </div>
        </main>
      </div>
    </OrbitShell>
  );
}
