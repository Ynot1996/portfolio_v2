"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { glideTo } from "../lib/glide";

/** "#journey:mypocket" also names a stop: the car in the journey drives there. */
export const JOURNEY_GO = "journey:go";

function arrive(hash: string) {
  const [id, stop] = decodeURIComponent(hash.replace(/^#/, "")).split(":");
  const section = id ? document.getElementById(id) : null;
  if (id && !section) return;
  // the journey is drawn twice, for wide and narrow screens; use the one on show
  const card = stop
    ? Array.from(document.querySelectorAll<HTMLElement>(`[data-stop="${CSS.escape(stop)}"]`)).find((e) => e.offsetParent)
    : undefined;
  glideTo(card ?? section, () => {
    if (stop) window.dispatchEvent(new CustomEvent(JOURNEY_GO, { detail: stop }));
  });
}

/** Makes every link to a place on a page travel there instead of jumping. */
export default function SmoothLinks() {
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef<string | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (document.documentElement.hasAttribute("data-editing")) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const here = url.pathname === location.pathname;
      if (!url.hash && !(here && !url.search)) return; // an ordinary page change
      e.preventDefault(); // next/link leaves the click alone once this is set
      if (here) {
        if (url.hash !== location.hash) history.pushState(null, "", url.hash || url.pathname);
        requestAnimationFrame(() => arrive(url.hash));
      } else {
        pending.current = url.hash;
        router.push(url.pathname);
      }
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  // arrived on another page with a place to go to
  useEffect(() => {
    const hash = pending.current;
    if (!hash) return;
    pending.current = null;
    history.replaceState(null, "", hash);
    const t = setTimeout(() => arrive(hash), 120);
    return () => clearTimeout(t);
  }, [pathname]);

  return null;
}
