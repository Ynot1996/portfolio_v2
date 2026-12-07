"use client";

// Counts page views and shows the running total. The count lives in the CMS
// (portfolio-cms, src/visits.ts): no cookies, nothing stored in the browser.

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { EDITOR_FLAG } from "./edit/bridge";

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

function isOwner() {
  try {
    return localStorage.getItem(EDITOR_FLAG) !== null;
  } catch {
    return false;
  }
}

/** In the layout: reports each page a visitor opens, but not the owner's own visits. */
export function VisitTracker({ endpoint }: { endpoint: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (/^\/(dashboard|edit)/.test(pathname) || isOwner()) return;
    // text/plain keeps this a single request (no CORS preflight)
    load(endpoint, {
      method: "POST",
      keepalive: true,
      body: JSON.stringify({ path: pathname, referrer: document.referrer }),
    });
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
