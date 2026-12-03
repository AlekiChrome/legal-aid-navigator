import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brooklyn Legal Aid Navigator",
  description: "Find free legal help in Brooklyn, in your language. Every listing shows its source and when it was last checked.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Public+Sans:wght@600;700&display=swap"
        />
      </head>
      <body>
        <header className="site">
          <div className="wrap">
            <Link href="/">Brooklyn Legal Aid Navigator</Link>
            <nav aria-label="Main">
              <Link href="/directory">Directory</Link>
              <Link href="/limitations">What this can&apos;t do</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap">
          This is an automated guide, not a lawyer, and it doesn&apos;t give legal advice. In an emergency, call 911.
          For other city help, call 311.
        </footer>
      </body>
    </html>
  );
}
