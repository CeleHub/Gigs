import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Developer Jobs | Full Stack, Frontend & Backend",
  description:
    "Curated developer jobs from RemoteOK, Remotive, Arbeitnow, WeWorkRemotely, Greenhouse, and Lever with direct apply links.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full bg-zinc-50 font-sans text-zinc-900 antialiased selection:bg-zinc-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
