"use client";

// How Votive is doing, at /dashboard/votive: the numbers that matter for running the
// game, not all of them. Is it growing, do people come back, do they play, where do
// they stop, does it earn. Everything else, and anything about one person, stays in
// Votive's own dashboard. Votive counts people itself, not visits a day as here.

import { useCallback, useEffect, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import { country, DailyChart, Tile } from "./Traffic";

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
interface Period {
  visitors: number;
  newVisitors: number;
  avgMinutes: number | null;
}
interface Summary extends Period {
  live: string;
  days: number;
  recordedSince: number | null;
  leftOut: { owner: number; bots: number };
  online: number;
  peak: number;
  active: { today: number; week: number; month: number };
  allTime: number;
  /** The same for the period before; null when Votive hadn't started counting. */
  before: Period | null;
  retention: { d1: Back; d7: Back; d30: Back };
  daily: { day: string; visitors: number; visits: number; newVisitors: number }[];
  sources: Where[];
  countries: Where[];
  cities: Where[];
  path: { step: string; visitors: number }[];
  did: Named[];
  // Missing until Votive has been updated
  newcomers?: { redesigned: number | null; steps: { step: string; people: number; before: number | null }[] };
  events?: { name: string; startsAt: number; people: number; held?: number }[];
  front?: { seen: number; went: number; languages: { name: string; seen: number; went: number }[] };
  /** One person asking another, and how often the answer was yes. */
  meetings?: { name: string; asked: number; yes: number }[];
  candy?: { given: number; spent: number };
  loadSeconds: number | null;
  dishes: { name: string; cafe: string; started: number; finished: number; stopsAt: string | null }[];
  candles: { name: string; lit: number; sold: number }[];
  income: { currency: string; cents: number }[];
  switchedOn: { signIn: boolean; payments: boolean };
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

/** A long list shows this many until it is opened. One or two more than that aren't worth hiding. */
const FEW = 8;
function useFold<T>(rows: T[]) {
  const [open, setOpen] = useState(false);
  const long = rows.length > FEW + 2;
  return {
    shown: long && !open ? rows.slice(0, FEW) : rows,
    more: long && (
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-3 rounded-lg border border-line px-3 py-1.5 text-xs text-ink outline-none hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
      >
        {open ? "Show fewer" : `Show all ${rows.length}`}
      </button>
    ),
  };
}

/** Shares of everyone who came, as bars. */
function Shares({ title, rows, of, note }: { title: string; rows: Named[]; of: number; note?: string }) {
  const { shown, more } = useFold(rows);
  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <ol className="mt-3 grid gap-3">
        {shown.map((r) => (
          <li key={r.name} className="text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-ink">{r.name}</span>
              <span className="shrink-0 tabular-nums text-muted">
                {r.visitors} · {percent(r.visitors, of)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-panel2">
              <div className="h-full rounded-full bg-violet-600 dark:bg-violet-500" style={{ width: `${of ? Math.min(100, (r.visitors / of) * 100) : 0}%` }} />
            </div>
          </li>
        ))}
      </ol>
      {more}
      {note && <p className="mt-4 text-xs text-muted">{note}</p>}
    </div>
  );
}

/** With fewer people than this, one visitor moves a percentage too much to act on. */
const ENOUGH = 30;
const ENOUGH_DISHES = 10;

/** The steps worth showing: the ones after a candle stand can't happen until sign-in and payments are on. */
const stepsOf = ({ path, switchedOn }: Summary) =>
  path.filter((_, i) => i < 4 || (switchedOn.signIn && (i < 6 || switchedOn.payments)));

/** Where the game loses the most people, in words. */
function lookFirst(data: Summary): string[] {
  // What a new person is led through. The way to a candle is only worth mending once it can earn.
  const steps = data.switchedOn.payments || !data.newcomers ? stepsOf(data) : data.newcomers.steps.map((s) => ({ step: s.step, visitors: s.people }));
  const found: string[] = [];
  const drops = steps
    .slice(1)
    .map((s, i) => ({ from: steps[i], to: s, lost: steps[i].visitors - s.visitors }))
    .filter((d) => d.from.visitors >= ENOUGH && d.lost > 0)
    .sort((a, b) => b.lost - a.lost);
  if (drops[0]) {
    const { from, to, lost } = drops[0];
    const name = (step: string) => step.split(/[:(]/)[0].trim();
    found.push(`Most ${steps[0].step === "Arrived" ? "" : "new "}people are lost between "${name(from.step)}" and "${name(to.step)}": ${lost} of ${from.visitors} (${percent(lost, from.visitors)}).`);
  }
  const dish = data.dishes
    .filter((d) => d.started >= ENOUGH_DISHES && d.finished < d.started)
    .sort((a, b) => a.finished / a.started - b.finished / b.started)[0];
  if (dish) {
    found.push(
      `${dish.name} is the recipe people finish least: ${dish.finished} of ${dish.started}.${dish.stopsAt ? ` Most stop at "${dish.stopsAt}".` : ""}`,
    );
  }
  return found;
}

const money = ({ currency, cents }: Summary["income"][number]) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);

function Table({ title, head, rows, empty, note }: { title: string; head: string[]; rows: (string | number)[][]; empty: string; note?: string }) {
  const { shown, more } = useFold(rows);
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
            {shown.map((r, n) => (
              <tr key={n} className="border-t border-line align-top">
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
      {more}
      {note && <p className="mt-4 text-xs text-muted">{note}</p>}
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

  const { d1, d7, d30 } = data.retention;
  const steps = stepsOf(data);
  const arrived = steps[0].visitors;
  const played = data.path[2].visitors;
  const paid = data.path[data.path.length - 1].visitors;
  const hints = lookFirst(data);
  const { before, newcomers, events = [], meetings = [], candy, front = { seen: 0, went: 0, languages: [] } } = data;
  const redesigned = newcomers?.redesigned && new Date(newcomers.redesigned).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const share = (n: number, of: number) => `${n}\u00a0(${percent(n, of)})`;
  /** What it was in the period before, to compare with. */
  const was = (now: number | null, then: number | null | undefined, unit = "") => {
    if (!before) return "no earlier period to compare yet";
    if (now === null || then === null || then === undefined) return `none in the ${data.days} days before`;
    return `${now > then ? "▲ up from" : now < then ? "▼ down from" : "same as"} ${then}${unit} in the ${data.days} days before`;
  };
  const since = data.recordedSince && new Date(data.recordedSince).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <div className="grid gap-4" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <span className="text-ink">{data.online} in town now</span> · {data.active.today} people today · {data.active.week} this week.{" "}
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
        <Tile label="People" value={data.visitors} note={was(data.visitors, before?.visitors)} />
        <Tile label="New people" value={data.newVisitors} note={was(data.newVisitors, before?.newVisitors)} />
        <Tile
          label="Average stay"
          value={data.avgMinutes === null ? "–" : `${data.avgMinutes} min`}
          note={was(data.avgMinutes, before?.avgMinutes, " min")}
        />
        <Tile label="Played" value={percent(played, arrived)} note="talked, ate, cooked, played, lit a candle or met somebody" />
        <Tile label="Back the next day" value={percent(d1.returned, d1.cohort)} note={`${d1.returned} of ${d1.cohort}, ever`} />
        <Tile
          label="Back a week later"
          value={percent(d7.returned, d7.cohort)}
          note={`${d7.returned} of ${d7.cohort}, on day 7${d30.cohort ? `; day 30: ${percent(d30.returned, d30.cohort)}` : ""}`}
        />
        <Tile label="Most at once" value={data.peak} note="in town together, without you or robots" />
        {data.switchedOn.payments ? (
          <Tile label="Income" value={data.income.map(money).join(" + ") || "0"} note={`${paid} paid (${percent(paid, arrived)} of people)`} />
        ) : (
          <Tile label="Income" value="Off" note="payments aren't switched on yet" />
        )}
      </div>

      <div className="rounded-2xl border border-line bg-panel p-5 text-sm">
        <h3 className="font-semibold text-ink">Where to look first</h3>
        {hints.length ? (
          <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-ink">
            {hints.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">Nothing stands out yet.</p>
        )}
        {arrived < ENOUGH && (
          <p className="mt-2 text-muted">
            Only {arrived} people so far. Until there are about {ENOUGH}, one visitor can move these percentages a lot.
          </p>
        )}
      </div>

      {newcomers && (
        <Table
          title="New people's first visit"
          head={["How far they got", redesigned ? `Since ${redesigned}` : "Now", "Before"]}
          rows={newcomers.steps.map((s) => [s.step, share(s.people, newcomers.steps[0].people), s.before === null ? "–" : share(s.before, newcomers.steps[0].before ?? 0)])}
          empty=""
          note={
            redesigned
              ? `The first minute was redesigned on ${redesigned}. "Before" is everyone new until then.`
              : 'The left column starts with the first new person to choose who to be; "Before" is everyone new until then.'
          }
        />
      )}
      {(events.length > 0 || front.seen > 0) && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Table
            title="Events"
            head={["Event", "Last began", "People"]}
            rows={events.map((e) => [e.name, new Date(e.startsAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), e.held && e.held > 1 ? `${e.people} on average, ${e.held} times` : e.people])}
            empty="No event in this period."
            note="Everyone active in the town while it was on. Times are yours."
          />
          <Table
            title="From the official site into the town"
            head={["Language", "Read it", "Went in"]}
            rows={front.languages.map((l) => [l.name, l.seen, share(l.went, l.seen)])}
            empty="Nobody has read it yet."
            note="Counted by browser tab. People who open the town directly are not in these."
          />
        </div>
      )}

      <DailyChart daily={everyDay(data)} title="People per day" first="people" second="new" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Shares
          title={data.switchedOn.payments ? "From arriving to paying" : "From arriving to a candle"}
          rows={steps.map((s) => ({ name: s.step, visitors: s.visitors }))}
          of={arrived}
          note={[
            data.loadSeconds !== null && `The town usually takes ${data.loadSeconds} seconds to load.`,
            !data.switchedOn.payments && "Paying shows here once it is switched on.",
          ]
            .filter(Boolean)
            .join(" ")}
        />
        <Shares title="What players do" rows={data.did} of={arrived} note="Things added to the game recently start low." />
      </div>
      {meetings.length > 0 && (
        <Table
          title="Do people say yes to each other?"
          head={["What", "Asked", "Yes"]}
          rows={meetings.map((m) => [m.name, m.asked, m.asked ? `${m.yes}\u00a0(${percent(Math.min(m.yes, m.asked), m.asked)})` : m.yes])}
          empty=""
          note={candy && `Star candy in this period: ${candy.given.toLocaleString("en-GB")} given, ${candy.spent.toLocaleString("en-GB")} spent.`}
        />
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Table
          title="Recipes"
          head={["Recipe", "Started", "Finished", "Most stop at"]}
          rows={data.dishes.map((d) => [d.name, d.started, `${d.finished} (${percent(d.finished, d.started)})`, d.stopsAt ?? "–"])}
          empty="Nobody has cooked anything yet."
        />
        <Table title="Where people come from" head={["Source", ...HEAD]} rows={data.sources.map((c) => [c.name, ...counts(c)])} empty="No visitors yet." />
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
        At most 50 cities are listed. A city is a guess from the address, often the nearest big one.{" "}
        <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">IP Geolocation by DB-IP</a>.
      </p>
      <p className="text-xs text-muted">
        These are different people, not visits, told apart by browser. Your own visits ({data.leftOut.owner}) and bots ({data.leftOut.bots}) are left out.
        {since && ` What players do is recorded from ${since}.`}
      </p>
    </div>
  );
}
