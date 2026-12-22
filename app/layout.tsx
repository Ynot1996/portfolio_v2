import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import ThemeProvider from "./components/ThemeProvider";
import Nav from "./components/Nav";
import Seasonal from "./components/Seasonal";
import SmoothLinks from "./components/SmoothLinks";
import { EditLoader } from "./components/edit/bridge";
import { VisitTracker } from "./components/visits";
import { getArticlesOrNone } from "./lib/articles";
import { getContent, VISITS_URL } from "./lib/content";
import { SHARE_IMAGE, SITE_URL } from "./lib/site";

// Font files live in app/fonts (Latin characters only). Loading them from Google at
// build time made deployments fail at random.
const inter = localFont({ src: "./fonts/Inter.woff2", weight: "100 900", variable: "--font-inter" });

const display = localFont({ src: "./fonts/SpaceGrotesk.woff2", weight: "500 700", variable: "--font-display" });

// editorial serif for big headlines
const serif = localFont({
  src: [
    { path: "./fonts/Fraunces.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/Fraunces-Italic.woff2", weight: "400 600", style: "italic" },
  ],
  adjustFontFallback: "Times New Roman",
  variable: "--font-serif",
});

const mono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-400.woff2", weight: "400" },
    { path: "./fonts/IBMPlexMono-500.woff2", weight: "500" },
    { path: "./fonts/IBMPlexMono-600.woff2", weight: "600" },
  ],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Tony Kang — Software Engineer in London",
  description:
    "Tony (Wen-Teng) Kang — London-based software engineer with an MSc Computer Science (Distinction) from the University of Birmingham. Full-stack, AI/ML and fintech projects with an economics and finance background.",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" }, // each page's own address, whichever domain served it
  openGraph: {
    title: "Tony Kang — Software Engineer",
    description:
      "Full-stack, AI/ML and fintech projects from a software engineer with a finance background and an MSc CS (Distinction) — open to roles in the UK.",
    type: "website",
    locale: "en_GB",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image" },
  // Proves to Google Search Console whose site this is; unset, no tag is written.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ profile }, articles] = await Promise.all([getContent(), getArticlesOrNone()]);
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${display.variable} ${serif.variable} ${mono.variable}`}
    >
      <body className="font-sans antialiased">
        <ThemeProvider>
          <Nav name={profile.shortName} cv={profile.cv} writing={articles.length > 0} />
          {children}
          <SmoothLinks />
          <Seasonal />
          <EditLoader />
          {VISITS_URL && <VisitTracker endpoint={VISITS_URL} />}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
