"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { IconType } from "react-icons";
import { TbFlower, TbLeaf, TbSnowflake } from "react-icons/tb";
import { seasonOn, seasons, type Effect, type Season } from "../lib/season";

/* ---------------------- which season, and is it switched on ---------------------- */

const KEY = "season-effects"; // "on" or "off"; unset follows the visitor's motion setting
const listeners = new Set<() => void>();
let season: Season | null | undefined;

function current(): Season | null {
  // ?season=autumn previews one out of its time
  season ??= seasons.find((s) => s.key === new URLSearchParams(location.search).get("season")) ?? seasonOn(new Date());
  return season;
}
function isOn() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  return saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
}
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
function useSeason() {
  const key = useSyncExternalStore(subscribe, () => current()?.key ?? "", () => "");
  const on = useSyncExternalStore(subscribe, isOn, () => false);
  return { season: seasons.find((s) => s.key === key) ?? null, on };
}

const icons: Record<Effect, IconType> = { snow: TbSnowflake, petals: TbFlower, leaves: TbLeaf };

/** The switch in the header. Only there while a season is on. */
export function SeasonToggle({ className = "" }: { className?: string }) {
  const { season, on } = useSeason();
  if (!season) return null;
  const Icon = icons[season.effect];
  const label = `Turn ${on ? "off" : "on"} the ${season.label}`;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={() => {
        try {
          localStorage.setItem(KEY, on ? "off" : "on");
        } catch {}
        listeners.forEach((f) => f());
      }}
      className={`grid h-10 w-10 place-items-center rounded-xl border bg-panel outline-none transition-colors hover:border-accent/40 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent ${on ? "border-accent/40 text-accent" : "border-line text-muted"} ${className}`}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden />
    </button>
  );
}

/* ----------------------------------- drawing ----------------------------------- */

interface Bit {
  x: number;
  y: number;
  r: number;
  fall: number;
  sway: number;
  phase: number;
  spin: number;
  tone: number;
}

const tones: Record<Exclude<Effect, "snow">, string[]> = {
  petals: ["#f9a8d4", "#fbcfe8", "#f472b6"],
  leaves: ["#d97706", "#b45309", "#ea580c", "#ca8a04"],
};

function draw(c: CanvasRenderingContext2D, effect: Effect, b: Bit, dark: boolean) {
  if (effect === "snow") {
    c.fillStyle = c.strokeStyle = dark ? "rgba(255,255,255,0.78)" : "rgba(148,163,194,0.75)";
    if (b.r < 3.4) {
      c.beginPath();
      c.arc(0, 0, b.r * 0.75, 0, 7);
      c.fill();
      return;
    }
    // the larger ones are six-armed flakes
    c.lineWidth = 1.1;
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.moveTo(0, 0);
      c.lineTo(0, -b.r * 1.7);
      c.moveTo(-b.r * 0.45, -b.r * 1.4);
      c.lineTo(0, -b.r * 0.95);
      c.lineTo(b.r * 0.45, -b.r * 1.4);
    }
    c.stroke();
    return;
  }
  c.fillStyle = tones[effect][b.tone];
  c.globalAlpha = 0.72;
  c.beginPath();
  const w = b.r * (effect === "leaves" ? 1.5 : 1.2), h = b.r * 2;
  c.moveTo(0, -h);
  c.quadraticCurveTo(w, -h * 0.2, 0, h);
  c.quadraticCurveTo(-w, -h * 0.2, 0, -h);
  c.fill();
  c.globalAlpha = 1;
}

/** Drifts across the whole page, behind the header, never in the way of a click. */
export default function Seasonal() {
  const { season, on } = useSeason();
  const ref = useRef<HTMLCanvasElement>(null);
  const effect = on ? season?.effect : undefined;

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c || !effect) return;
    let w = 0, h = 0, raf = 0, last = 0, bits: Bit[] = [];
    const fresh = (anywhere: boolean): Bit => {
      const r = effect === "snow" ? 1.4 + Math.random() ** 2 * 3.6 : 3 + Math.random() * 3;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -12,
        r,
        fall: (effect === "snow" ? 16 + r * 8 : 26 + r * 5) * (0.8 + Math.random() * 0.4),
        sway: 8 + Math.random() * 16,
        phase: Math.random() * 7,
        spin: (Math.random() - 0.5) * (effect === "snow" ? 0.6 : 1.8),
        tone: Math.floor(Math.random() * (effect === "snow" ? 1 : tones[effect].length)),
      };
    };
    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * k;
      canvas.height = h * k;
      c.setTransform(k, 0, 0, k, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / (effect === "snow" ? 19000 : 42000)));
      bits = Array.from({ length: n }, (_, i) => bits[i] ?? fresh(true));
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dark = document.documentElement.classList.contains("dark");
      c.clearRect(0, 0, w, h);
      bits.forEach((b, i) => {
        b.y += b.fall * dt;
        b.phase += dt;
        if (b.y > h + 12) b = bits[i] = fresh(false);
        c.save();
        c.translate(b.x + Math.sin(b.phase * 0.7) * b.sway, b.y);
        c.rotate(b.phase * b.spin);
        draw(c, effect, b, dark);
        c.restore();
      });
      raf = requestAnimationFrame(tick); // the browser stops calling this in a hidden tab
    };
    size();
    addEventListener("resize", size);
    raf = requestAnimationFrame((t) => tick((last = t)));
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
    };
  }, [effect]);

  return effect ? <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full print:hidden" /> : null;
}
