import type { Article } from "./articles";
import type { Profile, Project } from "../data";
import { SITE_URL } from "./site";

// What search engines are told: page titles that say what a thing is, and the same
// facts as structured data (https://schema.org). All of it follows the CMS, so a new
// project needs nothing extra.

/** Longest a project's name and what it is may be together; Google cuts titles off around here. */
const TITLE_MAX = 70;

/**
 * "Life200" means nothing to someone searching, so add what it is, from the start of its
 * one-liner: "Life200: job search app for international applicants". Left out if it won't fit.
 */
export function projectTitle({ title, oneLiner }: Pick<Project, "title" | "oneLiner">): string {
  let what = oneLiner
    .replace(/^This site:\s*/i, "")
    .split(/[:;,.](?=\s|$)/)[0]
    .replace(/^(an?|the)\s+/i, "")
    .trim();
  // lower case, unless it's a name or an abbreviation
  if (/^[A-Z][a-z'-]*\s/.test(what)) what = what[0].toLowerCase() + what.slice(1);
  const joint = /[?!]$/.test(title) ? " " : ": ";
  while (what && title.length + joint.length + what.length > TITLE_MAX) {
    const shorter = what.replace(/\s(?:in|on|for|from|with|and|that)\s(?:(?!\s(?:in|on|for|from|with|and|that)\s).)*$/, "");
    what = shorter === what ? "" : shorter;
  }
  return what ? `${title}${joint}${what}` : title;
}

export const projectDescription = ({ oneLiner, tags }: Pick<Project, "oneLiner" | "tags">) =>
  [oneLiner, tags.length > 0 && `Built with ${tags.slice(0, 4).join(", ")}.`, "Case study in Tony Kang's portfolio."].filter(Boolean).join(" ");

const PERSON = `${SITE_URL}/#person`;
const absolute = (path: string) => new URL(path, SITE_URL).href;

const crumbs = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Tony Kang", "/"] as [string, string], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: absolute(path),
  })),
});

const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });

export function homeData(profile: Profile, skills: string[]) {
  return graph(
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: profile.shortName, inLanguage: "en-GB", publisher: { "@id": PERSON } },
    { "@type": "ProfilePage", url: SITE_URL, mainEntity: { "@id": PERSON } },
    {
      "@type": "Person",
      "@id": PERSON,
      name: profile.shortName,
      alternateName: [profile.name, "Wen-Teng Kang"],
      url: SITE_URL,
      jobTitle: profile.role.split("·")[0].trim(),
      description: profile.intro,
      homeLocation: { "@type": "Place", name: profile.location },
      alumniOf: { "@type": "CollegeOrUniversity", name: "University of Birmingham" },
      knowsAbout: skills,
      sameAs: [profile.github, profile.linkedin].filter(Boolean),
    }
  );
}

export function projectData(project: Project) {
  const page = absolute(`/projects/${project.slug}`);
  return graph(
    {
      "@type": project.repo ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${page}#project`,
      url: page,
      name: project.title,
      description: project.oneLiner,
      image: absolute(project.image),
      keywords: [...project.categories, ...project.tags].join(", "),
      // Team projects have other authors too.
      [/\bteam\b/i.test(project.role) ? "contributor" : "author"]: { "@type": "Person", "@id": PERSON, name: "Tony Kang", url: SITE_URL },
      ...(project.repo && { codeRepository: project.repo }),
      ...(project.live && { targetProduct: { "@type": "WebApplication", name: project.title, url: project.live } }),
    },
    crumbs(["Projects", "/projects"], [project.title, `/projects/${project.slug}`])
  );
}

export function articleData(article: Article) {
  const page = absolute(`/writing/${article.slug}`);
  return graph(
    {
      "@type": "BlogPosting",
      "@id": `${page}#article`,
      url: page,
      headline: article.title,
      description: article.summary,
      ...(article.publishedOn && { datePublished: article.publishedOn }),
      author: { "@type": "Person", "@id": PERSON, name: "Tony Kang", url: SITE_URL },
      inLanguage: "en-GB",
    },
    crumbs(["Writing", "/writing"], [article.title, `/writing/${article.slug}`])
  );
}
