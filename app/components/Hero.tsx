"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { FiGithub, FiLinkedin, FiMail, FiArrowDown, FiArrowRight, FiDownload, FiPlay } from "react-icons/fi";
import type { Stat, Profile } from "../data";
import type { Crowd } from "../lib/content";
import { editAttr } from "../lib/editRef";
import { EditSlot } from "./edit/bridge";
import { useVisitTotal } from "./visits";

/* count-up for stat chips: from 0 at first, then from the number on show */
function useCountUp(target: number, active: boolean, duration = 1100) {
  const [val, setVal] = useState(0);
  const shown = useRef(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const from = shown.current;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      shown.current = Math.round(from + (target - from) * eased);
      setVal(shown.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return val;
}

function StatChip({ stat, active }: { stat: Stat; active: boolean }) {
  const value = useCountUp(stat.value, active);
  const outside = stat.href.startsWith("http");
  return (
    <Link
      href={stat.href}
      target={outside ? "_blank" : undefined}
      rel={outside ? "noopener noreferrer" : undefined}
      className="group relative rounded-2xl border border-white/15 bg-white/5 px-4 py-3 outline-none backdrop-blur-sm transition-[transform,border-color,background-color] hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* what is behind the number: with a mouse or the keyboard, not on touch */}
      <span className="pointer-events-none absolute bottom-full left-0 z-10 mb-2.5 hidden w-60 translate-y-1 rounded-xl border border-white/15 bg-[#15151f]/95 px-3.5 py-3 text-left text-xs leading-relaxed text-white/85 opacity-0 shadow-lift transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:hover)_and_(min-width:640px)]:block">
        {stat.note}
        <span className="mt-1.5 flex items-center gap-1 font-medium text-violet-300">
          {stat.go} <FiArrowRight className="h-3 w-3" aria-hidden />
        </span>
        <span aria-hidden className="absolute -bottom-1.5 left-7 h-3 w-3 rotate-45 border-b border-r border-white/15 bg-[#15151f]" />
      </span>
      <div className="font-mono text-2xl font-semibold tabular-nums text-white">
        {stat.prefix}
        {value}
        {stat.suffix}
      </div>
      <div className="mt-1 text-xs text-white/60">{stat.label}</div>
    </Link>
  );
}

interface Visits {
  endpoint: string;
  total: number;
}

function VisitChip({ visits, active, live }: { visits: Visits; active: boolean; live: boolean }) {
  const value = useCountUp(useVisitTotal(visits.endpoint, visits.total, live), active);
  return (
    <div className="col-span-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm sm:col-span-1">
      <div className="font-mono text-2xl font-semibold tabular-nums text-white">{value.toLocaleString("en-GB")}</div>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-white/60">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
        Total visits
      </div>
    </div>
  );
}

interface Props {
  profile: Profile;
  stats: Stat[];
  visits: Visits | null;
  /** Where Votive, the project to try first, can be played. */
  game?: string;
  /** How many have come to it so far. */
  crowd: Crowd | null;
}

export default function Hero({ profile, stats, visits, game, crowd }: Props) {
  const edit = (field: keyof Profile) => editAttr("profile", profile.id, field);
  const socials = [
    { label: "GitHub", href: profile.github, Icon: FiGithub },
    { label: "LinkedIn", href: profile.linkedin, Icon: FiLinkedin },
    { label: "Email", href: profile.email && `mailto:${profile.email}`, Icon: FiMail },
  ].filter((s) => s.href);
  const ref = useRef<HTMLDivElement>(null);
  const realInView = useInView(ref, { once: true, margin: "-80px" });
  // Hero is above the fold — guarantee it reveals on mount even if the
  // in-view observer hasn't fired yet, so content can never stay hidden.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const inView = realInView || mounted;
  const onScreen = useInView(ref); // only refresh the visit total while it can be seen

  return (
    <section id="top" className="snap-section relative">
      {/* photo background — treated as a dark band in both themes */}
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src="/images/hero-london-dusk.jpg"
          alt="London skyline at dusk"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* legibility + brand overlays */}
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        {/* thin blend into the page only at the very bottom edge */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-bg to-transparent" />
        <div
          aria-hidden
          className="glow-accent pointer-events-none absolute -right-20 top-10 h-[460px] w-[460px] rounded-full opacity-70"
        />
      </div>

      <div
        ref={ref}
        className="relative mx-auto flex min-h-screen max-w-content flex-col justify-center px-5 pb-20 pt-28 sm:px-8 sm:pt-32"
      >
        <div
          className="rise inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-up" />
          <span {...edit("location")}>{profile.location}</span> ·{" "}
          <span {...edit("status")}>{profile.status}</span>
        </div>

        <h1
          {...edit("shortName")}
          style={{ animationDelay: "0.05s" }}
          className="rise display-fluid mt-6 max-w-4xl font-serif font-light text-white"
        >
          {profile.shortName}
        </h1>

        <p
          style={{ animationDelay: "0.1s" }}
          className="rise mt-4 font-mono text-sm uppercase tracking-[0.18em] text-accent2"
          {...edit("role")}
        >
          {profile.role}
        </p>

        <p
          style={{ animationDelay: "0.16s" }}
          className="rise mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg"
          {...edit("intro")}
        >
          {profile.intro}
        </p>

        <div
          style={{ animationDelay: "0.2s" }}
          className="rise mt-8 flex flex-wrap items-center gap-3"
        >
          {game && (
            <a
              href={game}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FiPlay className="h-4 w-4 fill-current" aria-hidden /> Play Votive, my online game
            </a>
          )}
          <Link
            href="#work"
            className={`rounded-xl px-5 py-3 text-sm font-semibold outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent ${
              game ? "border border-white/30 bg-white/5 text-white backdrop-blur-sm hover:border-white/60" : "bg-white text-black"
            }`}
          >
            View work
          </Link>
          <a
            href={profile.cv}
            download
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/5 px-5 py-3 text-sm font-semibold text-white outline-none backdrop-blur-sm transition-transform hover:-translate-y-0.5 hover:border-white/60 focus-visible:ring-2 focus-visible:ring-accent"
          >
            <FiDownload className="h-4 w-4" aria-hidden /> Download CV
          </a>
          <div className="flex gap-2">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-xl border border-white/25 bg-white/5 text-white/80 outline-none backdrop-blur-sm transition-colors hover:border-white/60 hover:text-white focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon className="h-5 w-5" aria-hidden />
              </a>
            ))}
          </div>
          <EditSlot action="edit" type="profile" id={profile.id} label="Name, links & email" />
        </div>
        {game && crowd && (
          <p style={{ animationDelay: "0.24s" }} className="rise mt-4 flex items-baseline gap-2 text-sm text-white/75">
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 -translate-y-0.5 rounded-full bg-emerald-400" />
            <span>
              <strong className="font-semibold text-white">{crowd.visitors.toLocaleString("en-GB")} people</strong> from{" "}
              <strong className="font-semibold text-white">{crowd.countries} countries and regions</strong> have visited Votive so far
            </span>
          </p>
        )}

        <div
          style={{ animationDelay: "0.28s" }}
          className={`rise mt-12 grid grid-cols-2 gap-3 ${visits ? "max-w-3xl sm:grid-cols-5" : "max-w-2xl sm:grid-cols-4"}`}
        >
          {stats.map((s) => (
            <StatChip key={s.label} stat={s} active={inView} />
          ))}
          {visits && <VisitChip visits={visits} active={inView} live={onScreen} />}
        </div>

        <a
          href="#stack"
          aria-label="Scroll to content"
          className="mt-12 inline-flex w-fit flex-col items-center gap-1 text-xs text-white/60 outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="font-mono uppercase tracking-[0.2em]">scroll</span>
          <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
            <FiArrowDown className="h-4 w-4" aria-hidden />
          </motion.span>
        </a>
      </div>
    </section>
  );
}
