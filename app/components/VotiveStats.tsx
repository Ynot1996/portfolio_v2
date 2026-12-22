"use client";

// Votive's own numbers, at /dashboard/votive. Votive counts its visitors itself, by
// person rather than by day, so these are not added to the visits above. Nothing
// about any one person comes here; that stays in Votive's own dashboard.

import { useCallback, useEffect, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import { country, DailyChart, Ranking, Tile } from "./Traffic";

interface Named {
  name: string;
  visitors: number;
}
interface Where extends Named {
  visits: number;
  avgMinutes: number | null;
}
interface Back {
  cohort: number;
  returned: number;
  rate: number | null;
}
interface Summary {
  live: string;
  days: number;
  recordedSince: number | null;
  leftOut: { owner: number; bots: number };
  online: number;
  active: { today: number; week: number; month: number };
  visitors: number;
  allTime: number;
  avgMinutes: number | null;
  retention: { d1: Back; d7: Back };
  daily: { day: string; visitors: number; visits: number; newVisitors: number }[];
  sources: Named[];
  countries: Where[];
  cities: Where[];
  path: { step: string; visitors: number }[];
  places: (Named & { started: number; finished: number })[];
  dishes: { name: string; cafe: string; started: number; finished: number; stopsAt: string | null }[];
  candles: { name: string; lit: number; sold: number }[];
  accounts: { all: number; new: number };
}

const RANGES = [7, 30, 90];
const HEAD = ["Visitors", "Visits", "Avg stay"];
const counts = (w: Where) => [w.visitors, w.visits, w.avgMinutes === null ? "–" : `${w.avgMinutes}\u00a0min`];
const percent = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");

/** Every day of the period, with the quiet ones as zero. */
function everyDay({ days, daily }: Summary) {
  const byDay = new Map(daily.map((d) => [d.day, d]));
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    const d = byDay.get(day);
    return { day, visits: d?.visitors ?? 0, views: d?.newVisitors ?? 0 };
  });
}

function Path({ steps }: { steps: Summary["path"] }) {
  const top = Math.max(1, steps[0]?.visitors ?? 1);
  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      <h3 className="text-sm font-semibold text-ink">From arriving to paying</h3>
      <ol className="mt-3 grid gap-3">
        {steps.map((s) => (
          <li key={s.step} className="text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-ink">{s.step}</span>
              <span className="shrink-0 tabular-nums text-muted">
                {s.visitors} · {percent(s.visitors, steps[0].visitors)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-panel2">
              <div className="h-full rounded-full bg-violet-600 dark:bg-violet-500" style={{ width: `${(s.visitors / top) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Table({ title, head, rows, empty }: { title: string; head: string[]; rows: (string | number)[][]; empty: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-panel p-5">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {rows.length ? (
        <table className="mt-2 w-full text-left text-sm">
          <thead className="text-xs text-muted">
            <tr>
              {head.map((h, i) => (
                <th key={h} className={`py-2 font-medium ${i ? "pl-3 text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-t border-line align-top">
                {r.map((c, i) => (
                  <td key={i} className={`py-2 text-ink ${i ? "pl-3 text-right tabular-nums" : ""}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      )}
    </div>
  );
}

export default function VotiveStats() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Summary | null>(null);
  const [problem, setProblem] = useState<"login" | "offline" | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/votive/report?days=${days}`, { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
        setProblem(null);
      } else setProblem(res.status === 401 || res.status === 403 ? "login" : "offline");
    } catch {
      setProblem("offline");
    }
    setLoading(false);
  }, [days]);
  useEffect(() => void load(), [load]);

  if (!data || problem === "login") {
    return (
      <p className="rounded-2xl border border-line bg-panel p-5 text-sm text-muted">
        {problem === "login" ? (
          <>
            Votive&apos;s numbers need your CMS account.{" "}
            <a href="/edit?next=/dashboard/votive" className="text-accent underline">Log in</a>
          </>
        ) : problem ? (
          <>
            Votive can&apos;t be reached right now.{" "}
            <button type="button" onClick={load} className="text-accent underline">Try again</button>
          </>
        ) : (
          "Loading Votive…"
        )}
      </p>
    );
  }

  const { d1, d7 } = data.retention;
  const since = data.recordedSince && new Date(data.recordedSince).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <div className="grid gap-4" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Different people, not visits. Your own visits and bots are left out ({data.leftOut.owner} and {data.leftOut.bots} in this period).{" "}
          {problem === "offline" && "Votive didn't answer just now, so these are the last numbers."}
        </p>
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Period">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={days === r}
              onClick={() => setDays(r)}
              className={`rounded-lg px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent ${days === r ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}
            >
              {r} days
            </button>
          ))}
          <a
            href={new URL("/admin", data.live).href}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-ink outline-none hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
          >
            Full dashboard <FiExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="In town now" value={data.online} note="everyone connected, you included" />
        <Tile label="Today" value={data.active.today} note="people, last 24 hours" />
        <Tile label={`Last ${data.days} days`} value={data.visitors} note={`people; ${data.allTime.toLocaleString("en-GB")} since the start`} />
        <Tile label="Average stay" value={data.avgMinutes === null ? "–" : `${data.avgMinutes} min`} note="visits over 5 seconds" />
        <Tile label="Back the next day" value={percent(d1.returned, d1.cohort)} note={`${d1.returned} of ${d1.cohort}`} />
        <Tile label="Back a week later" value={percent(d7.returned, d7.cohort)} note={`${d7.returned} of ${d7.cohort}, on day 7`} />
        <Tile label="New accounts" value={data.accounts.new} note={`${data.accounts.all} in all`} />
        <Tile label="Candles lit" value={data.candles.reduce((n, c) => n + c.lit, 0)} note={`${data.candles.reduce((n, c) => n + c.sold, 0)} paid for`} />
      </div>

      <DailyChart daily={everyDay(data)} title="People per day" first="people" second="new" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Path steps={data.path} />
        <Table
          title="Recipes"
          head={["Recipe", "Started", "Finished", "Most stop at"]}
          rows={data.dishes.map((d) => [d.name, d.started, `${d.finished} (${percent(d.finished, d.started)})`, d.stopsAt ?? "–"])}
          empty="Nobody has cooked anything yet."
        />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Table
          title="Countries"
          head={["Country", ...HEAD]}
          rows={data.countries.map((c) => [c.name === "Unknown" ? c.name : country(c.name), ...counts(c)])}
          empty="No data yet."
        />
        <Table title="Cities" head={["City", ...HEAD]} rows={data.cities.map((c) => [c.name, ...counts(c)])} empty="No data yet." />
      </div>
      <p className="text-xs text-muted">
        A city is a guess from the address, often the nearest big one.{" "}
        <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">IP Geolocation by DB-IP</a>.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Ranking title="Where people come from" rows={data.sources.map((s) => ({ name: s.name, visits: s.visitors }))} empty="No visitors yet." />
        <Ranking title="Places they go in" rows={data.places.filter((p) => p.visitors).map((p) => ({ name: p.name, visits: p.visitors }))} empty="Nobody has gone inside yet." />
      </div>
      {since && <p className="text-xs text-muted">Recipes, places and the path to paying are recorded from {since}.</p>}
    </div>
  );
}
