"use client";

// Counts page views and shows the running total. The count lives in the CMS
// (portfolio-cms, src/visits.ts): nothing is stored in a visitor's browser.

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { isOwnerBrowser } from "../lib/owner";

const POLL_MS = 15000;

let total: number | null = null;
const listeners = new Set<() => void>();

async function load(endpoint: string, init?: RequestInit) {
  try {
    const res = await fetch(endpoint, { credentials: "omit", ...init });
    const json = res.ok ? await res.json() : null;
    // a cached answer can be a few seconds old: never count backwards
    if (typeof json?.total === "number" && json.total > (total ?? -1)) {
      total = json.total;
      listeners.forEach((l) => l());
    }
  } catch {
    // counting must never get in a visitor's way
  }
}

// Programs that open pages don't move a mouse. So a page is reported as it opens,
// and again once someone has: only then does it count as a person's visit. The live
// apps' tracker, in the CMS, does the same.
const SIGNS = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;
let someone = false;

/** Calls back once, as soon as a person shows. Returns a way to stop waiting. */
function onceSomeone(act: () => void) {
  const stop = () => SIGNS.forEach((name) => window.removeEventListener(name, seen, true));
  function seen(e: Event) {
    if (!e.isTrusted) return;
    someone = true;
    stop();
    act();
  }
  SIGNS.forEach((name) => window.addEventListener(name, seen, { capture: true, passive: true }));
  return stop;
}

/** In the layout: reports each page a visitor opens, but not the owner's own visits. */
export function VisitTracker({ endpoint }: { endpoint: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (/^\/(dashboard|edit|drafts)/.test(pathname) || isOwnerBrowser()) return;
    // text/plain keeps this a single request (no CORS preflight)
    const tell = (person?: boolean) =>
      void load(endpoint, {
        method: "POST",
        keepalive: true,
        body: JSON.stringify({ path: pathname, referrer: document.referrer, person }),
      });
    if (someone) return tell();
    tell(false);
    if (!navigator.webdriver) return onceSomeone(() => tell(true));
  }, [endpoint, pathname]);
  return null;
}

/** The total, starting from the server-rendered number and refreshed while `active`. */
export function useVisitTotal(endpoint: string, initial: number, active: boolean): number {
  const live = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => total,
    () => null
  );
  useEffect(() => {
    if (!active) return;
    const tick = () => document.visibilityState === "visible" && load(endpoint);
    const timer = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [endpoint, active]);
  return Math.max(live ?? 0, initial);
}
