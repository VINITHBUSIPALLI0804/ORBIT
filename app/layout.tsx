import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ORBIT — Energy Continuity Decision Intelligence',
  description:
    'Decision intelligence for import-dependent refiners during a sustained corridor disruption.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-orbit-bg text-orbit-ink antialiased">
      <body className="flex min-h-full flex-col bg-orbit-bg text-orbit-ink">
        {children}
      </body>
    </html>
  );
}
