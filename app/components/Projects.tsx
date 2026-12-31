"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiSearch, FiX } from "react-icons/fi";
import type { Project } from "../data";
import type { Crowd } from "../lib/content";
import { categories, type Category } from "../lib/categories";
import { newestFirst } from "../lib/order";
import { EditSlot } from "./edit/bridge";
import ProjectCard from "./ProjectCard";

type Filter = "All" | Category;
const filters: Filter[] = ["All", ...categories];

// `projects` arrives in the chosen order (lib/order.ts, byRank)
const sorts = {
  Recommended: (list: Project[]) => list,
  "Newest first": (list: Project[]) => [...list].sort(newestFirst),
  "Oldest first": (list: Project[]) => [...list].sort((a, b) => newestFirst(b, a)),
};
type Sort = keyof typeof sorts;

/** Everything about a project that a search looks through. */
const text = (p: Project) =>
  [p.title, p.oneLiner, p.role, p.period, p.metric, p.award, ...p.tags, ...p.categories, ...Object.values(p.story)].join(" ").toLowerCase();

const PAGE_SIZE = 6; // at most six projects per page

/** `heading` is "h1" where the list is the whole page. */
export default function Projects({ projects, crowd, heading: Heading = "h2" }: { projects: Project[]; crowd?: Crowd | null; heading?: "h1" | "h2" }) {
  const [active, setActive] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("Recommended");
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");

  // every word has to appear somewhere in the project
  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? projects.filter((p) => words.every((w) => text(p).includes(w))) : projects;
  }, [projects, query]);
  const filtered = useMemo(
    () => sorts[sort](active === "All" ? found : found.filter((p) => p.categories.includes(active))),
    [active, found, sort]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  const selectFilter = (f: Filter) => {
    setActive(f);
    setPage(0);
  };
  const go = (dir: number) =>
    setPage((p) => Math.min(pageCount - 1, Math.max(0, p + dir)));

  return (
    <section id="work" className="border-t border-line py-20 sm:py-28">
      <div className="mx-auto w-full max-w-content px-5 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              02 — Selected work
            </span>
            <Heading className="mt-2 font-serif text-3xl font-light tracking-tight sm:text-4xl">
              Projects, by type
            </Heading>
          </div>
          <p className="max-w-md text-sm text-muted">
            Open any of them to see why I built it, how it works and what came of it.
          </p>
        </header>
        <EditSlot action="add" type="projects" label="Add project" />

        {/* filter tabs and sorting */}
        <div className="mt-6 flex flex-col gap-4">
          <div className="no-scrollbar order-2 flex min-w-0 gap-2 overflow-x-auto pb-1">
            {filters.map((f) => {
              const count =
                f === "All"
                  ? found.length
                  : found.filter((p) => p.categories.includes(f)).length;
              const isActive = active === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => selectFilter(f)}
                  className={[
                    "shrink-0 rounded-full border px-4 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent",
                    isActive
                      ? "border-accent bg-accent text-white"
                      : "border-line bg-panel text-muted hover:border-accent/40 hover:text-ink",
                  ].join(" ")}
                >
                  {f}
                  <span className={isActive ? "ml-1.5 text-white/70" : "ml-1.5 text-muted/60"}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="order-1 flex flex-wrap items-center gap-3">
            <label className="relative min-w-[13rem] flex-1 sm:max-w-sm">
              <span className="sr-only">Search projects</span>
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search by name, tech or topic"
                className="w-full rounded-full border border-line bg-panel py-2 pl-10 pr-9 text-sm text-ink outline-none transition-colors placeholder:text-muted hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <FiX className="h-4 w-4" aria-hidden />
                </button>
              )}
            </label>
            <label className="flex shrink-0 items-center gap-2 text-sm text-muted sm:ml-auto">
              Sort by
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as Sort);
                  setPage(0);
                }}
                className="rounded-full border border-line bg-panel px-3 py-2 text-sm font-medium text-ink outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
              >
                {Object.keys(sorts).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {query && `${filtered.length} projects found`}
        </p>

        {/* swipeable grid */}
        <div className="relative mt-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active}-${sort}-${current}`}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) go(1);
                else if (info.offset.x > 80) go(-1);
              }}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
              className="grid cursor-grab gap-6 active:cursor-grabbing sm:grid-cols-2 lg:grid-cols-3"
            >
              {visible.map((p) => (
                <ProjectCard key={p.id ?? p.slug} project={p} crowd={p.slug === "votive" ? crowd : null} />
              ))}
              {!visible.length && (
                <p className="py-14 text-center text-muted sm:col-span-2 lg:col-span-3">
                  Nothing matches{query ? ` “${query}”` : ""}{active === "All" ? "" : ` in ${active}`}.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      selectFilter("All");
                    }}
                    className="font-medium text-accent underline-offset-4 hover:underline"
                  >
                    Show all projects
                  </button>
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* pagination */}
        {pageCount > 1 && (
          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={current === 0}
              aria-label="Previous page"
              className="grid h-9 w-9 place-items-center rounded-full border border-line bg-panel text-muted outline-none transition-colors hover:border-accent/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FiChevronLeft className="h-4 w-4" aria-hidden />
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: pageCount }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i)}
                  aria-label={`Page ${i + 1}`}
                  aria-current={i === current}
                  className={[
                    "h-2.5 rounded-full transition-all",
                    i === current ? "w-6 bg-accent" : "w-2.5 bg-line hover:bg-muted",
                  ].join(" ")}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => go(1)}
              disabled={current === pageCount - 1}
              aria-label="Next page"
              className="grid h-9 w-9 place-items-center rounded-full border border-line bg-panel text-muted outline-none transition-colors hover:border-accent/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FiChevronRight className="h-4 w-4" aria-hidden />
            </button>

            <span className="ml-1 font-mono text-xs text-muted">
              {current + 1} / {pageCount}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
