import type { Metadata } from 'next';
import { Instrument_Serif, Manrope, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider, themeBootScript } from '@/components/theme/ThemeProvider';
import Splash from '@/components/ui/Splash';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-orbit-sans',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-orbit-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-orbit-mono',
  display: 'swap',
});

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
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`dark h-full ${manrope.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-orbit-bg text-orbit-ink antialiased">
        <ThemeProvider>
          <Splash />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
