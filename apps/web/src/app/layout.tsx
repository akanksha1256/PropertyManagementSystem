import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { strings } from "@repo/tokens";
import { Providers } from "@repo/ui";
import { DevToolbar } from "@/client/components/DevToolbar";

// Bundled in the repo so the production build needs no network access.
const albertSans = localFont({
  src: [
    { path: "./fonts/albert-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/albert-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/albert-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-albert-sans",
});

export const metadata: Metadata = {
  title: strings.app.name,
  description: strings.app.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={albertSans.variable}>
      <head>
        {/* Sentient is not on Google Fonts so next/font can't manage it.
            preconnect + stylesheet with display=swap gives font-display:swap
            on the @font-face Fontshare generates, matching Next.js behaviour. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="style"
          href="https://api.fontshare.com/v2/css?f[]=sentient@500,600&display=swap"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=sentient@500,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <Providers>
          {children}
          <DevToolbar />
        </Providers>
      </body>
    </html>
  );
}
