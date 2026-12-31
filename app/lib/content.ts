// Server-only content loader.
//
// Reads the site's content from the Payload CMS (portfolio-cms) when CMS_URL is
// set, and falls back to the versioned data.ts if the CMS is unset, unreachable
// or returns nothing — so the site never breaks because of the CMS.
//
// Pages are cached. A change saved through this site (inline editor or /admin)
// clears CONTENT_TAG, so it shows at once; a change made on the CMS's own domain
// is picked up by the REVALIDATE refresh instead.

import * as fallback from "../data";
import { iconKeyOf } from "./icons";
import { byRank } from "./order";
import { VISITS_SHOWN_FROM } from "./site";
import type { Architecture, Milestone, Profile, Project, ResultFigure, Service, Stat, TechGroup } from "../data";

const CMS_URL = (process.env.CMS_URL || "").replace(/\/$/, "");
const REVALIDATE = 60;
export const CONTENT_TAG = "cms-content";
export const PLACEHOLDER_IMAGE = "/images/projects/placeholder.png";

export interface SiteContent {
  profile: Profile;
  projects: Project[];
  techGroups: TechGroup[];
  timeline: Milestone[];
  stats: Stat[];
  source: "cms" | "fallback";
}

type Doc = Record<string, unknown>;

async function cms<T>(path: string): Promise<T | null> {
  if (!CMS_URL) return null;
  try {
    const res = await fetch(`${CMS_URL}${path}`, {
      next: { revalidate: REVALIDATE, tags: [CONTENT_TAG] },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function mediaUrl(image: unknown): string | null {
  if (image && typeof image === "object" && "url" in image && typeof (image as Doc).url === "string") {
    const url = (image as Doc).url as string;
    return url.startsWith("http") ? url : `${CMS_URL}${url}`;
  }
  return null;
}

// next/image throws on a source it isn't configured for, which would take the
// whole page down — so a mistyped path in the CMS is dropped instead.
function safeImage(src: unknown): string | null {
  if (typeof src !== "string") return null;
  if (src.startsWith("/") && !src.startsWith("//")) return src;
  return src.startsWith(`${CMS_URL}/api/media/`) ? src : null;
}

// These two are free-form JSON in the CMS: keep only what the page can draw.
function toArchitecture(v: unknown): Architecture | undefined {
  const a = v as Partial<Architecture> | null;
  if (!a || !Array.isArray(a.layers) || !a.layers.length) return undefined;
  return {
    summary: a.summary || undefined,
    layers: a.layers.map((l) => ({ title: l?.title ?? "", nodes: Array.isArray(l?.nodes) ? l.nodes : [] })),
    flow: Array.isArray(a.flow?.steps) && a.flow.steps.length ? { title: a.flow.title ?? "", steps: a.flow.steps } : undefined,
    decisions: Array.isArray(a.decisions) && a.decisions.length ? a.decisions : undefined,
  };
}

function toFigures(v: unknown): ResultFigure[] | undefined {
  if (!Array.isArray(v) || !v.length) return undefined;
  const ok = v.every((f) => safeImage(f?.src) && f.width > 0 && f.height > 0);
  return ok ? v.map((f) => ({ ...f, alt: f.alt ?? "", caption: f.caption ?? "" })) : undefined;
}

function toProject(d: Doc): Project {
  const strip = (v: unknown) => (v === null || v === "" ? undefined : v);
  // a CMS from before a field existed doesn't send it
  const sent = <K extends "rank" | "searchTitle" | "inShort">(k: K) =>
    k in d ? (strip(d[k]) as Project[K]) : fallback.projects.find((p) => p.slug === d.slug)?.[k];
  return {
    id: d.id as number,
    slug: d.slug as string,
    title: d.title as string,
    categories: (d.categories as Project["categories"]) ?? [],
    period: (d.period as string) ?? "",
    dateValue: (d.dateValue as number) ?? 0,
    rank: sent("rank"),
    featured: Boolean(d.featured),
    role: (d.role as string) ?? "",
    oneLiner: (d.oneLiner as string) ?? "",
    searchTitle: sent("searchTitle"),
    inShort: sent("inShort"),
    updatedAt: strip(d.updatedAt) as string | undefined,
    tags: (d.tags as string[]) ?? [],
    metric: strip(d.metric) as string | undefined,
    award: strip(d.award) as string | undefined,
    image: safeImage(mediaUrl(d.image)) || safeImage(d.imagePath) || PLACEHOLDER_IMAGE,
    imageFit: (strip(d.imageFit) as Project["imageFit"]) ?? undefined,
    heroPosition: strip(d.heroPosition) as string | undefined,
    repo: strip(d.repo) as string | undefined,
    repoNote: strip(d.repoNote) as string | undefined,
    metricsRepo: strip(d.metricsRepo) as string | undefined,
    live: strip(d.live) as string | undefined,
    story: (d.story as Project["story"]) ?? { background: "", challenge: "", approach: "", outcome: "" },
    architecture: toArchitecture(d.architecture),
    howItWorks: toFigures(d.howItWorks),
    results: toFigures(d.results),
  } as Project;
}

// cv is not in the CMS, so it always comes from data.ts. A field cleared in the
// CMS arrives as null and shows as empty.
function toProfile(d: Doc): Profile {
  const text = (k: keyof Profile) => (typeof d[k] === "string" ? (d[k] as string) : "");
  return {
    id: d.id as number,
    name: text("name"),
    shortName: text("shortName"),
    role: text("role"),
    tagline: text("tagline"),
    intro: text("intro"),
    location: text("location"),
    status: text("status"),
    email: text("email"),
    github: text("github"),
    linkedin: text("linkedin"),
    cv: fallback.profile.cv,
  };
}

// React components can't cross from server to client components, so send each
// icon as its export name; TechStack resolves it back in the browser.
function serialisableTech(groups: TechGroup[]): TechGroup[] {
  return groups.map((g) => ({
    category: g.category,
    items: g.items.map((i) => ({
      name: i.name,
      color: i.color,
      iconKey: iconKeyOf(i.icon) ?? i.iconKey,
    })),
  }));
}

function withStats(projects: Project[]): Stat[] {
  return fallback.stats.map((s) =>
    s.label === "Featured projects" ? { ...s, value: projects.length } : s
  );
}

const FALLBACK: SiteContent = {
  profile: fallback.profile,
  projects: fallback.projects,
  techGroups: serialisableTech(fallback.techGroups),
  timeline: fallback.timeline,
  stats: fallback.stats,
  source: "fallback",
};

export async function getContent(): Promise<SiteContent> {
  if (!CMS_URL) return FALLBACK;

  const [profile, projects, stacks, milestones] = await Promise.all([
    cms<Doc>("/api/globals/profile"),
    cms<{ docs: Doc[] }>("/api/projects?limit=200&depth=1&sort=-dateValue"),
    cms<{ docs: Doc[] }>("/api/tech-stacks?limit=50&sort=order"),
    cms<{ docs: Doc[] }>("/api/milestones?limit=200&sort=order"),
  ]);

  if (!projects?.docs?.length) return FALLBACK;

  const projectList = projects.docs.map(toProject).sort(byRank);

  const techGroups: TechGroup[] = stacks?.docs?.length
    ? stacks.docs.map((g) => ({
        id: g.id as number,
        category: g.category as string,
        items: ((g.items as Doc[]) ?? []).map((it) => ({
          id: it.id as string,
          name: it.name as string,
          iconKey: (it.iconKey as string) || undefined,
          color: (it.color as string) || undefined,
        })),
      }))
    : serialisableTech(fallback.techGroups);

  const slugs = new Set(projectList.map((p) => p.slug));
  const timeline: Milestone[] = milestones?.docs?.length
    ? milestones.docs.map((m) => ({
        id: m.id as number,
        year: (m.year as string) ?? "",
        period: (m.period as string) ?? "",
        title: m.title as string,
        org: (m.org as string) ?? "",
        description: (m.description as string) ?? "",
        kind: (m.kind as Milestone["kind"]) || "milestone",
        phase: (m.phase as Milestone["phase"]) || "London",
        // no link once the project it points to has been deleted
        slug: slugs.has(m.slug as string) ? (m.slug as string) : undefined,
      }))
    : fallback.timeline;

  return {
    profile: profile?.name ? toProfile(profile) : fallback.profile,
    projects: projectList,
    techGroups,
    timeline,
    stats: withStats(projectList),
    source: "cms",
  };
}

/**
 * The freelance services on offer. A CMS with none written yet gets the built-in ones; with
 * every one marked unavailable the list is empty, which takes /services off the site.
 */
export async function getServices(): Promise<Service[]> {
  const found = await cms<{ docs: Doc[] }>("/api/services?depth=0&limit=50&sort=order");
  if (!found?.docs?.length) return fallback.services;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
  return found.docs
    .filter((d) => d.available !== false)
    .map((d) => ({
      id: d.id as number,
      title: text(d.title),
      blurb: text(d.blurb),
      included: text(d.included),
      tags: list(d.tags),
      projects: list(d.projects),
      startingPrice: text(d.startingPrice) || undefined,
    }));
}

/** Where visits are counted. Null without a CMS. */
export const VISITS_URL = CMS_URL ? `${CMS_URL}/api/visits` : null;

/** The total for the homepage, or null while it is too low to show. */
export async function getVisits(): Promise<{ endpoint: string; total: number } | null> {
  if (!VISITS_URL) return null;
  try {
    const res = await fetch(VISITS_URL, { next: { revalidate: REVALIDATE } });
    const total = res.ok ? (await res.json()).total : null;
    return typeof total === "number" && total >= VISITS_SHOWN_FROM ? { endpoint: VISITS_URL, total } : null;
  } catch {
    return null;
  }
}

/** How many have come to Votive so far, as its own site shows it. */
export interface Crowd {
  visitors: number;
  countries: number;
  residents: number;
}

/** Null while Votive can't be reached or keeps its numbers to itself: the site then says nothing. */
export async function getCrowd(projects: Project[]): Promise<Crowd | null> {
  const game = projects.find((p) => p.slug === "votive")?.live;
  if (!game) return null;
  try {
    const res = await fetch(new URL("/api/counts", game), {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(5000), // a page must not wait for the game's server
    });
    const { visitors, countries, residents } = res.ok ? await res.json() : ({} as Partial<Crowd>);
    return [visitors, countries, residents].every(Number.isFinite) ? { visitors, countries, residents } : null;
  } catch {
    return null;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  const { projects } = await getContent();
  return projects.find((p) => p.slug === slug);
}
