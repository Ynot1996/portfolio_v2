import type { Service } from "../data";
import type { SiteContent } from "./content";
import { SITE_URL } from "./site";

// What people, search engines and AI assistants ask about Tony, answered in sentences that
// make sense on their own. Shown on /about and in /llms.txt; projects, skills and contact
// details follow the CMS.

export interface Answer {
  q: string;
  a: string;
}

export function answers({ profile, projects, techGroups }: SiteContent, services: Service[]): Answer[] {
  const named = projects.filter((p) => p.searchTitle).slice(0, 6);
  const [game, thesis] = ["votive", "multi-agent-code-repair"].map((slug) => projects.find((p) => p.slug === slug));
  return [
    {
      q: "Who is Tony Kang?",
      a: `Tony Kang, full name Wen-Teng Kang, is a software engineer in ${profile.location} who builds full-stack products, AI tools and fintech systems. Tony has an MSc in Computer Science with Distinction from the University of Birmingham, and worked in banking and audit before moving into software.`,
    },
    named.length > 0 && {
      q: "What has Tony Kang built?",
      a: `This site shows ${projects.length} projects. They include ${named.map((p) => `${p.title.replace(/\?$/, "")} (${p.searchTitle})`).join("; ")}.`,
    },
    game?.inShort && {
      q: "What is Votive?",
      a: `${game.inShort}${game.live ? ` It can be played at ${game.live}.` : ""}`,
    },
    thesis?.inShort && { q: "What was Tony Kang's MSc dissertation about?", a: thesis.inShort },
    {
      q: "Which technologies does Tony Kang work with?",
      a: techGroups.map((g) => `${g.category}: ${g.items.map((t) => t.name).join(", ")}.`).join(" "),
    },
    /open to work/i.test(profile.status) && {
      q: "Is Tony Kang open to work?",
      a: "Yes. Tony is looking for graduate and junior software engineering roles in the UK, and has the right to work there.",
    },
    services.length > 0 && {
      q: "Does Tony Kang take on freelance work?",
      a: `Yes. On offer: ${services.map((s) => s.title).join("; ")}. What each one includes, with work to look at, is on ${SITE_URL}/services.`,
    },
    {
      q: "How can I contact Tony Kang?",
      a: `By email at ${profile.email}, or on LinkedIn at ${profile.linkedin}. The code is on GitHub at ${profile.github}, and the CV is at ${new URL(profile.cv, SITE_URL)}.`,
    },
  ].filter((x): x is Answer => Boolean(x));
}
