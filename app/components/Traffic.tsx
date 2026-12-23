"use client";

// Dashboard section: visits to this site, to each project page and to the live
// apps. Reads the CMS report through this site's /api proxy, so the CMS login
// cookie decides who sees it.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { isOwnerBrowser } from "../lib/owner";
import { VISITS_SHOWN_FROM } from "../lib/site";

export interface TrafficProject {
  slug: string;
  title: string;
  live?: string;
}

interface Count {
  visits: number;
  views: number;
}
interface Report {
  days: number;
  /** Missing until the CMS can report on one app. */
  site?: string;
  /** Visits by robots, or by whoever left without moving. Missing until the CMS keeps them. */
  leftOut?: number;
  total: number;
  online: number;
  daily: (Count & { day: string })[];
  pages: (Count & { path: string })[];
  apps: (Count & { site: string })[];
  referrers: { name: string; visits: number }[];
  countries: { name: string; visits: number }[];
}

const PORTFOLIO = "portfolio";
const RANGES = [7, 30, 90];
const REFRESH_MS = 20000;

const date = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const regions = new Intl.DisplayNames(["en"], { type: "region" });
export const country = (code: string) => {
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
};

export function Tile({ label, value, note }: { label: string; value: number | string; note: string }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-4 sm:p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-ink">{typeof value === "number" ? value.toLocaleString("en-GB") : value}</div>
      <div className="mt-1 text-xs text-muted">{note}</div>
    </div>
  );
}

/** Round the top of the axis up to 1, 2 or 5 × 10ⁿ, and at least 4. */
function axisTop(max: number) {
  const unit = 10 ** Math.floor(Math.log10(Math.max(max, 4)));
  return Math.max(4, [1, 2, 5, 10].map((m) => m * unit).find((v) => v >= max)!);
}

export function DailyChart({
  daily,
  title = "Visits per day",
  first = "visits",
  second = "page views",
}: {
  daily: Report["daily"];
  title?: string;
  /** What the bars count, and the other number given with them. */
  first?: string;
  second?: string;
}) {
  const heading = (s: string) => s[0].toUpperCase() + s.slice(1);
  const [picked, setPicked] = useState<number | null>(null);
  const top = axisTop(Math.max(...daily.map((d) => d.visits)));
  const shown = picked !== null ? daily[picked] : null;
  return (
    <figure className="rounded-2xl border border-line bg-panel p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span className="text-xs text-muted" aria-live="polite">
          {shown ? `${date(shown.day)}: ${shown.visits} ${first}, ${shown.views} ${second}` : "Hover or tap a bar for details"}
        </span>
      </figcaption>
      <div className="mt-4 flex gap-3">
        <div className="flex h-40 flex-col justify-between text-right text-xs leading-none tabular-nums text-muted">
          <span>{top}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <div className="relative h-40 flex-1">
          {["top-0", "top-1/2", "bottom-0"].map((at) => (
            <span key={at} aria-hidden className={`absolute inset-x-0 h-px bg-line ${at}`} />
          ))}
          <div className="absolute inset-0 flex" onPointerLeave={() => setPicked(null)}>
            {daily.map((d, i) => (
              <div
                key={d.day}
                className="flex h-full flex-1 items-end justify-center px-px"
                onPointerEnter={() => setPicked(i)}
                onPointerDown={() => setPicked(i)}
              >
                <div
                  className={`w-full max-w-[24px] rounded-t bg-violet-600 dark:bg-violet-500 ${
                    picked !== null && picked !== i ? "opacity-50" : ""
                  }`}
                  style={{ height: `${(d.visits / top) * 100}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-7 text-xs text-muted">
        <span>{date(daily[0].day)}</span>
        <span>Today</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs text-muted hover:text-ink">Show as table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="text-xs text-muted">
              <tr>
                <th className="py-1 font-medium">Day</th>
                <th className="py-1 text-right font-medium">{heading(first)}</th>
                <th className="py-1 text-right font-medium">{heading(second)}</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.day} className="border-t border-line">
                  <td className="py-1">{date(d.day)}</td>
                  <td className="py-1 text-right">{d.visits}</td>
                  <td className="py-1 text-right">{d.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

export function Ranking({ title, rows, empty }: { title: string; rows: { name: string; visits: number }[]; empty: string }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {rows.length ? (
        <ul className="mt-3 grid gap-2 text-sm">
          {rows.map((r) => (
            <li key={r.name} className="flex justify-between gap-4">
              <span className="truncate text-ink">{r.name}</span>
              <span className="tabular-nums text-muted">{r.visits}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      )}
    </div>
  );
}

export default function Traffic({
  projects,
  articles,
  scriptUrl,
}: {
  projects: TrafficProject[];
  articles: { slug: string; title: string }[];
  scriptUrl: string;
}) {
  const [days, setDays] = useState(30);
  const [site, setSite] = useState(PORTFOLIO);
  const [everyone, setEveryone] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [problem, setProblem] = useState<"login" | "missing" | "offline" | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/visits/report?days=${days}&site=${site}${everyone ? "&everyone=1" : ""}`, { cache: "no-store" });
      if (res.ok) {
        setReport(await res.json());
        setProblem(null);
      } else {
        setProblem(res.status === 403 || res.status === 401 ? "login" : res.status === 404 ? "missing" : "offline");
      }
    } catch {
      setProblem("offline");
    }
  }, [days, site, everyone]);

  useEffect(() => {
    load();
    const timer = setInterval(() => document.visibilityState === "visible" && load(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  if (problem === "login" || (problem && !report)) {
    return (
      <p className="rounded-2xl border border-line bg-panel p-5 text-sm text-muted">
        {problem === "login" ? (
          <>
            Visits need your CMS account.{" "}
            <a href="/edit?next=/dashboard" className="text-accent underline">
              Log in
            </a>
          </>
        ) : problem === "missing" ? (
          "The CMS doesn't count visits yet. Deploy the latest portfolio-cms."
        ) : (
          "The CMS can't be reached right now. Trying again every few seconds."
        )}
      </p>
    );
  }
  if (!report) return <p className="text-sm text-muted">Loading visits…</p>;

  const sum = (list: Count[]) => list.reduce((n, d) => n + d.visits, 0);
  const page = (slug: string) => report.pages.find((p) => p.path === `/projects/${slug}`);
  const app = (slug: string) => report.apps.find((a) => a.site === slug);
  const rows = projects
    .map((p) => ({ ...p, page: page(p.slug), app: app(p.slug) }))
    .sort((a, b) => (b.page?.visits ?? 0) + (b.app?.visits ?? 0) - (a.page?.visits ?? 0) - (a.app?.visits ?? 0));
  const own = !report.site || report.site === PORTFOLIO;
  const sites = rows.filter((r) => r.app).sort((a, b) => a.title.localeCompare(b.title));
  const unconnected = rows.some((r) => r.live && !r.app && r.slug !== "votive");

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          One visit is one person on one day, counted once they move, scroll, tap or type, so that robots aren&apos;t. Updates every {REFRESH_MS / 1000} seconds.{" "}
          {isOwnerBrowser()
            ? "This browser isn't counted. Log in once on your other devices to leave them out too."
            : "This browser is counted until you log in to edit on it."}
        </p>
        {report.leftOut !== undefined && (
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={everyone} onChange={(e) => setEveryone(e.target.checked)} className="accent-accent" />
            Include robots and people who left without moving ({report.leftOut})
          </label>
        )}
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Site and period">
          {report.site && sites.length > 0 && (
            <select
              aria-label="Site"
              value={site}
              onChange={(e) => setSite(e.target.value)}
              className="mr-2 rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value={PORTFOLIO}>This portfolio</option>
              {sites.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.title}
                </option>
              ))}
            </select>
          )}
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={days === r}
              onClick={() => setDays(r)}
              className={`rounded-lg px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                days === r ? "bg-ink text-bg" : "text-muted hover:text-ink"
              }`}
            >
              {r} days
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Here now" value={report.online} note="last 5 minutes" />
        <Tile label="Today" value={report.daily[report.daily.length - 1].visits} note="visits" />
        <Tile label={`Last ${report.days} days`} value={sum(report.daily)} note="visits" />
        <Tile label="All time" value={report.total} note={!own ? "visits, by people" : report.total < VISITS_SHOWN_FROM ? `visits; on the homepage from ${VISITS_SHOWN_FROM}` : "visits, as shown on the homepage"} />
      </div>

      <DailyChart daily={report.daily} />

      {own && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-panel p-5">
          <h3 className="text-sm font-semibold text-ink">Projects, last {report.days} days</h3>
          <table className="mt-3 w-full min-w-[420px] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="py-2 font-medium">Project</th>
                <th className="py-2 text-right font-medium">Project page visits</th>
                <th className="py-2 text-right font-medium">Live app visits</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.slug} className="border-t border-line">
                  <td className="py-2 pr-4">
                    <Link href={r.slug === "votive" ? "/dashboard/votive" : `/projects/${r.slug}`} className="text-ink hover:text-accent">
                      {r.title}
                    </Link>
                  </td>
                  <td className="py-2 text-right tabular-nums text-ink">{r.page?.visits ?? 0}</td>
                  <td className="py-2 text-right tabular-nums text-ink">
                    {r.slug === "votive" ? (
                      // counts its own visitors, on its own server
                      <Link href="/dashboard/votive" className="text-accent hover:underline">See its numbers</Link>
                    ) : r.app ? (
                      r.app.visits
                    ) : (
                      <span className="text-muted">{r.live ? "Not connected" : "No live app"}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {unconnected && (
            <details className="mt-4 text-sm text-muted">
              <summary className="cursor-pointer hover:text-ink">How to connect a live app</summary>
              <p className="mt-2">
                Add this line to the app&apos;s HTML, before <code>&lt;/body&gt;</code>. The app is recognised by the live demo
                address saved on its project, and shows up here after its first visit.
              </p>
              <code className="mt-2 block overflow-x-auto whitespace-nowrap rounded-lg bg-panel2 p-3 text-xs text-ink">
                {`<script defer src="${scriptUrl}"></script>`}
              </code>
            </details>
          )}
        </div>
      )}

      {own && articles.length > 0 && (
        <Ranking
          title={`Articles, last ${report.days} days`}
          rows={articles
            .map((a) => ({ name: a.title, visits: report.pages.find((p) => p.path === `/writing/${a.slug}`)?.visits ?? 0 }))
            .sort((a, b) => b.visits - a.visits)}
          empty=""
        />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Ranking title="Where visitors come from" rows={report.referrers} empty="No visits from other sites yet." />
        <Ranking
          title="Countries"
          rows={report.countries.map((c) => ({ ...c, name: country(c.name) }))}
          empty="No data yet."
        />
      </div>
    </div>
  );
}
