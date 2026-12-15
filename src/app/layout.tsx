import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ChatWidget } from "@/components/ChatWidget";
import { PilotBanner } from "@/components/PilotBanner";
import { pilotMode } from "@/lib/config";
import "./globals.css";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Brooklyn Legal Aid Navigator",
  description: "Find free legal help in Brooklyn, in your language. Every listing shows its source and when it was last checked.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fbf6ef" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Figtree:wght@500;600;700;800&display=swap"
        />
      </head>
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        {pilotMode() && <PilotBanner />}
        <header className="site-header">
          <div className="inner">
            <Link href="/" className="brand" aria-label="Brooklyn Legal Aid Navigator, home">
              <Logo />
              <span className="brand-name">
                Legal Aid Navigator
                <small>Brooklyn · free · not a lawyer</small>
              </span>
            </Link>
            <nav className="site-nav" aria-label="Main">
              <Link href="/directory">Directory</Link>
              <Link href="/limitations">Limits</Link>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="inner">
            <span>An automated guide, not a lawyer. It doesn&apos;t give legal advice.</span>
            <span>Emergency: 911 · City help: 311</span>
          </div>
        </footer>
        <ChatWidget />
      </body>
    </html>
  );
}
