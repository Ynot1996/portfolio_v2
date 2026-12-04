// Server-only content loader.
//
// Reads the site's content from the Payload CMS (portfolio-cms) when CMS_URL is
// set, and falls back to the versioned data.ts if the CMS is unset, unreachable
// or returns nothing — so the site never breaks because of the CMS.
//
// Pages are cached and refreshed every REVALIDATE seconds, so edits made in the
// CMS admin appear on the live site within about a minute.

import * as fallback from "../data";
import { iconKeyOf } from "./icons";
import type { Milestone, Profile, Project, Stat, TechGroup } from "../data";

const CMS_URL = (process.env.CMS_URL || "").replace(/\/$/, "");
const REVALIDATE = 60;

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
    const res = await fetch(`${CMS_URL}${path}`, { next: { revalidate: REVALIDATE } });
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

function toProject(d: Doc): Project {
  const strip = (v: unknown) => (v === null || v === "" ? undefined : v);
  return {
    slug: d.slug as string,
    title: d.title as string,
    categories: (d.categories as Project["categories"]) ?? [],
    period: (d.period as string) ?? "",
    dateValue: (d.dateValue as number) ?? 0,
    featured: Boolean(d.featured),
    role: (d.role as string) ?? "",
    oneLiner: (d.oneLiner as string) ?? "",
    tags: (d.tags as string[]) ?? [],
    metric: strip(d.metric) as string | undefined,
    award: strip(d.award) as string | undefined,
    image: mediaUrl(d.image) || (d.imagePath as string) || "/images/projects/placeholder.jpg",
    imageFit: (strip(d.imageFit) as Project["imageFit"]) ?? undefined,
    heroPosition: strip(d.heroPosition) as string | undefined,
    repo: strip(d.repo) as string | undefined,
    repoNote: strip(d.repoNote) as string | undefined,
    metricsRepo: strip(d.metricsRepo) as string | undefined,
    live: strip(d.live) as string | undefined,
    story: (d.story as Project["story"]) ?? { background: "", challenge: "", approach: "", outcome: "" },
    architecture: (strip(d.architecture) as Project["architecture"]) ?? undefined,
    howItWorks: (strip(d.howItWorks) as Project["howItWorks"]) ?? undefined,
    results: (strip(d.results) as Project["results"]) ?? undefined,
  } as Project;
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

  const projectList = projects.docs.map(toProject).sort((a, b) => b.dateValue - a.dateValue);

  const techGroups: TechGroup[] = stacks?.docs?.length
    ? stacks.docs.map((g) => ({
        category: g.category as string,
        items: ((g.items as Doc[]) ?? []).map((it) => ({
          name: it.name as string,
          iconKey: (it.iconKey as string) || undefined,
          color: (it.color as string) || undefined,
        })),
      }))
    : serialisableTech(fallback.techGroups);

  const timeline: Milestone[] = milestones?.docs?.length
    ? milestones.docs.map((m) => ({
        year: (m.year as string) ?? "",
        period: (m.period as string) ?? "",
        title: m.title as string,
        org: (m.org as string) ?? "",
        description: (m.description as string) ?? "",
        kind: m.kind as Milestone["kind"],
        phase: m.phase as Milestone["phase"],
        slug: (m.slug as string) || undefined,
      }))
    : fallback.timeline;

  return {
    profile: profile?.name ? ({ ...fallback.profile, ...(profile as Partial<Profile>) } as Profile) : fallback.profile,
    projects: projectList,
    techGroups,
    timeline,
    stats: withStats(projectList),
    source: "cms",
  };
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  const { projects } = await getContent();
  return projects.find((p) => p.slug === slug);
}
