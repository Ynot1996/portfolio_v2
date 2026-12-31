import { answers } from "../lib/about";
import { getArticlesOrNone } from "../lib/articles";
import { getContent } from "../lib/content";
import { projectTitle } from "../lib/search";
import { SITE_URL } from "../lib/site";

// The site in plain text, for AI assistants that are asked about Tony or a project and read
// no more than they must (https://llmstxt.org). It says only what the pages say too.

export const dynamic = "force-static";
export const revalidate = 60;

export async function GET() {
  const [content, articles] = await Promise.all([getContent(), getArticlesOrNone()]);
  const [who, ...questions] = answers(content);
  const blocks = [
    `# ${content.profile.shortName}`,
    `> ${who.a}`,
    "## Questions",
    ...questions.map(({ q, a }) => `### ${q}\n\n${a}`),
    "## Projects",
    ...content.projects.map((p) =>
      [
        `### [${projectTitle(p)}](${SITE_URL}/projects/${p.slug})`,
        p.inShort ?? p.oneLiner,
        p.story.outcome && `Outcome: ${p.story.outcome.replace(/\s*\n\s*/g, " ")}`,
        [
          p.role && `- Role: ${p.role}`,
          p.period && `- When: ${p.period}`,
          p.award && `- Award: ${p.award}`,
          p.tags.length > 0 && `- Built with: ${p.tags.join(", ")}`,
          p.live && `- Try it: ${p.live}`,
          p.repo && `- Code: ${p.repo}`,
        ]
          .filter(Boolean)
          .join("\n"),
      ]
        .filter(Boolean)
        .join("\n\n")
    ),
    ...(articles.length ? ["## Writing", articles.map((a) => `- [${a.title}](${SITE_URL}/writing/${a.slug}): ${a.summary}`).join("\n")] : []),
  ];
  return new Response(blocks.join("\n\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
