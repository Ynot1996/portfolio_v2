import type { Metadata } from "next";
import { FiLock } from "react-icons/fi";

export const metadata: Metadata = { title: "Owner sign-in", robots: { index: false } };

export default function DashboardLogin({
  searchParams,
}: {
  searchParams: { e?: string };
}) {
  const notConfigured = searchParams.e === "noconf";
  const wrong = searchParams.e === "1";

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2 text-accent">
          <FiLock className="h-4 w-4" aria-hidden />
          <span className="font-mono text-xs uppercase tracking-[0.2em]">Owner dashboard</span>
        </div>
        <h1 className="font-serif text-3xl font-light tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-muted">
          Use the account you edit the site with. It shows everything, including visits.
        </p>
        <a
          href="/edit?next=/dashboard"
          className="mt-6 block rounded-xl bg-ink px-4 py-3 text-center text-sm font-semibold text-bg outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Log in
        </a>

        {!notConfigured && (
          <form action="/api/dash-login" method="post" className="mt-8 border-t border-line pt-6">
            <label htmlFor="password" className="font-mono text-[11px] uppercase tracking-wide text-muted">
              Or the dashboard password (GitHub numbers only)
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="mt-1.5 w-full rounded-xl border border-line bg-panel px-4 py-3 text-ink outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent"
            />
            {wrong && (
              <p className="mt-2 text-xs text-down">Incorrect password — try again.</p>
            )}
            <button
              type="submit"
              className="mt-4 w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm font-semibold text-ink outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
            >
              Enter dashboard
            </button>
          </form>
        )}

        <a
          href="/"
          className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink"
        >
          ← Back to site
        </a>
      </div>
    </main>
  );
}
