import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft, FiLogOut } from "react-icons/fi";
import { getOwnerMetrics } from "../lib/metrics";
import { getArticlesOrNone } from "../lib/articles";
import { getContent, VISITS_URL } from "../lib/content";
import OwnerMetrics from "../components/OwnerMetrics";
import Traffic from "../components/Traffic";
import VotiveStats from "../components/VotiveStats";

export const metadata: Metadata = {
  title: "Owner dashboard",
  robots: { index: false, follow: false },
};

// Never statically prerender private data — render per request (behind the
// middleware gate). The underlying GitHub fetches are still cached hourly.
export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [data, { projects }, articles] = await Promise.all([getOwnerMetrics(), getContent(), getArticlesOrNone()]);
  const updated = new Date(data.generatedAt).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <main className="mx-auto max-w-content px-5 pb-16 pt-24 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted hover:text-ink"
        >
          <FiArrowLeft className="h-4 w-4" aria-hidden /> Back to site
        </Link>
        <a
          href="/api/dash-login"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-muted hover:text-ink"
        >
          Sign out <FiLogOut className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>

      <header className="mt-8 max-w-2xl">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Owner dashboard · private
        </span>
        <h1 className="mt-2 font-serif text-4xl font-light tracking-tight">
          Every project, every metric
        </h1>
      </header>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">Visits</h2>
        {VISITS_URL ? (
          <Traffic
            projects={projects.map(({ slug, title, live }) => ({ slug, title, live }))}
            articles={articles.map(({ slug, title }) => ({ slug, title }))}
            scriptUrl={`${VISITS_URL}/script.js`}
          />
        ) : (
          <p className="text-sm text-muted">Set CMS_URL to count visits.</p>
        )}
      </section>

      {VISITS_URL && (
        <section className="mt-14">
          <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">Votive</h2>
          <VotiveStats />
        </section>
      )}

      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold tracking-tight">GitHub</h2>
        <p className="mb-4 mt-1 text-sm text-muted">
          How people use the code, across all repos including private ones. Refreshed hourly, last at {updated}.
        </p>
        <OwnerMetrics data={data} />
      </section>
    </main>
  );
}
