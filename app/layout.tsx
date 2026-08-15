import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ORBIT — Energy Continuity Decision Intelligence",
  description:
    "Decision intelligence for import-dependent refiners during a sustained corridor disruption.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-neutral-950 text-neutral-200">
        {children}
      </body>
    </html>
  );
}
