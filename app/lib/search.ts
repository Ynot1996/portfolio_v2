import type { Article } from "./articles";
import type { Profile, Project } from "../data";
import { ACCOUNTS, SITE_URL } from "./site";

// What search engines are told: page titles that say what a thing is, and the same
// facts as structured data (https://schema.org). All of it follows the CMS, so a new
// project needs nothing extra.

/** "A job search app for international applicants: junior roles…" → "job search app for international applicants" */
function startOf(oneLiner: string) {
  const what = oneLiner
    .replace(/^This site:\s*/i, "")
    .split(/[:;,.](?=\s|$)/)[0]
    .replace(/^(an?|the)\s+/i, "")
    .trim();
  // lower case, unless it's a name or an abbreviation
  return /^[A-Z][a-z'-]*\s/.test(what) ? what[0].toLowerCase() + what.slice(1) : what;
}

/** Longest a project's name and what it is may be together; Google cuts titles off around here. */
const TITLE_MAX = 70;

/**
 * "Life200" means nothing to someone searching, so add what it is: the words chosen for it, or
 * else the start of its one-liner. Left out if it won't fit.
 */
export function projectTitle({ title, oneLiner, searchTitle }: Pick<Project, "title" | "oneLiner" | "searchTitle">): string {
  let what = searchTitle ?? startOf(oneLiner);
  const ended = /[?!]$/.test(title);
  const joint = ended ? " " : ": ";
  if (ended && what) what = what[0].toUpperCase() + what.slice(1);
  while (what && title.length + joint.length + what.length > TITLE_MAX) {
    const shorter = what.replace(/\s(?:in|on|for|from|with|and|that)\s(?:(?!\s(?:in|on|for|from|with|and|that)\s).)*$/, "");
    what = shorter === what ? "" : shorter;
  }
  return what ? `${title}${joint}${what}` : title;
}

/** Search results show about half of this; what shares and quotes a page may use it all. */
const DESCRIPTION_MAX = 300;

/** As many whole sentences of "In short" as fit. */
export function projectDescription({ oneLiner, inShort, tags }: Pick<Project, "oneLiner" | "inShort" | "tags">): string {
  let said = "";
  for (const sentence of inShort?.match(/[^.]+(?:\.(?!\s|$)[^.]*)*\.(?=\s|$)/g) ?? []) {
    if ((said + sentence).length > DESCRIPTION_MAX) break;
    said += sentence;
  }
  return (
    said.trim() ||
    [oneLiner, tags.length > 0 && `Built with ${tags.slice(0, 4).join(", ")}.`, "Case study in Tony Kang's portfolio."].filter(Boolean).join(" ")
  );
}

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

/** Who the site is about. The other pages point here by its @id. */
export function person(profile: Profile, skills: string[], projects: Project[]) {
  const awards = projects.flatMap((p) => (p.award ? [p.award.replace(/^🏆\s*/, "")] : []));
  return {
    "@type": "Person",
    "@id": PERSON,
    name: profile.shortName,
    alternateName: [profile.name, "Wen-Teng Kang"],
    url: SITE_URL,
    jobTitle: profile.role.split("·")[0].trim(),
    description: profile.intro,
    homeLocation: { "@type": "Place", name: profile.location },
    alumniOf: ["University of Birmingham", "Fu Jen Catholic University"].map((name) => ({ "@type": "CollegeOrUniversity", name })),
    ...(awards.length && { award: awards }),
    knowsAbout: skills,
    sameAs: [profile.github, profile.linkedin].filter(Boolean),
  };
}

export function homeData(profile: Profile, skills: string[], projects: Project[]) {
  return graph(
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: profile.shortName, inLanguage: "en-GB", publisher: { "@id": PERSON } },
    { "@type": "ProfilePage", url: SITE_URL, mainEntity: { "@id": PERSON } },
    person(profile, skills, projects)
  );
}

export function aboutData(profile: Profile, skills: string[], projects: Project[], questions: { q: string; a: string }[]) {
  const page = absolute("/about");
  return graph(
    { "@type": "AboutPage", "@id": page, url: page, mainEntity: { "@id": PERSON }, inLanguage: "en-GB" },
    person(profile, skills, projects),
    {
      "@type": "FAQPage",
      "@id": `${page}#questions`,
      url: page,
      mainEntity: questions.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    crumbs(["About", "/about"])
  );
}

export function projectsData(projects: Project[]) {
  return graph(
    {
      "@type": "ItemList",
      name: "Projects by Tony Kang",
      itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: projectTitle(p), url: absolute(`/projects/${p.slug}`) })),
    },
    crumbs(["Projects", "/projects"])
  );
}

function typeOf(project: Project) {
  if (/dissertation/i.test(project.role)) return "Thesis";
  if (project.categories.includes("Game")) return "VideoGame";
  if (project.live) return "WebApplication";
  return project.repo ? "SoftwareSourceCode" : "CreativeWork";
}

export function projectData(project: Project) {
  const page = absolute(`/projects/${project.slug}`);
  const type = typeOf(project);
  const addresses = [project.live, project.repo, ...(ACCOUNTS[project.slug] ?? []).map((a) => a.url)].filter(Boolean);
  const month = String(project.dateValue);
  return graph(
    {
      "@type": type,
      "@id": `${page}#project`,
      url: page,
      name: project.title,
      ...(project.searchTitle && { alternativeHeadline: project.searchTitle }),
      description: project.inShort ?? project.oneLiner,
      image: absolute(project.image),
      keywords: [...project.categories, ...project.tags].join(", "),
      // Team projects have other authors too.
      [/team/i.test(project.role) ? "contributor" : "author"]: { "@type": "Person", "@id": PERSON, name: "Tony Kang", url: SITE_URL },
      ...(addresses.length && { sameAs: addresses }),
      ...(/^\d{6}$/.test(month) && { dateCreated: `${month.slice(0, 4)}-${month.slice(4)}` }),
      ...(project.updatedAt && { dateModified: project.updatedAt }),
      ...(project.award && { award: project.award }),
      ...(type === "SoftwareSourceCode" && { codeRepository: project.repo }),
      ...(type === "WebApplication" && { applicationCategory: "WebApplication", operatingSystem: "Any, in a web browser" }),
      ...(type === "VideoGame" && { gamePlatform: "Web browser" }),
    },
    crumbs(["Projects", "/projects"], [project.title, `/projects/${project.slug}`])
  );
}

export function servicesData(services: { title: string; blurb: string }[]) {
  const page = absolute("/services");
  return graph(
    {
      "@type": "ItemList",
      "@id": page,
      name: "Freelance services by Tony Kang",
      itemListElement: services.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Service",
          name: s.title,
          description: s.blurb,
          url: page,
          provider: { "@type": "Person", "@id": PERSON, name: "Tony Kang", url: SITE_URL },
        },
      })),
    },
    crumbs(["Freelance", "/services"])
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
