// Server-only: articles from the CMS (collection "articles"), Markdown bodies.
// Unlike the rest of the content they have no fallback copy in data.ts.

import { CONTENT_TAG } from "./content";

const CMS_URL = (process.env.CMS_URL || "").replace(/\/$/, "");

export interface Article {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  /** ISO date; empty while a draft has none */
  publishedOn: string;
  published: boolean;
  /** slug of the project it is about */
  project?: string;
}

function toArticle(d: Record<string, unknown>): Article {
  const text = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");
  return {
    id: d.id as number,
    title: text("title"),
    slug: text("slug"),
    summary: text("summary"),
    body: text("body"),
    publishedOn: text("publishedOn"),
    published: Boolean(d.published),
    project: text("project") || undefined,
  };
}

/**
 * Published articles, newest first. Throws when the CMS can't be reached, so that an
 * article page keeps its last good version instead of being replaced by a "not found".
 */
export async function getArticles(): Promise<Article[]> {
  if (!CMS_URL) return [];
  const res = await fetch(
    `${CMS_URL}/api/articles?depth=0&limit=200&sort=-publishedOn&where[published][equals]=true`,
    { next: { revalidate: 60, tags: [CONTENT_TAG] } }
  );
  if (res.status === 404) return []; // a CMS from before articles existed
  if (!res.ok) throw new Error(`Articles: the CMS answered ${res.status}`);
  return (await res.json()).docs.map(toArticle);
}

/** For places where articles are an extra: a CMS problem just means none are shown. */
export const getArticlesOrNone = () => getArticles().catch((): Article[] => []);

/** One article with the owner's login, published or not. */
export async function getDraft(id: string, token: string): Promise<Article | null> {
  if (!CMS_URL || !/^\d+$/.test(id)) return null;
  const res = await fetch(`${CMS_URL}/api/articles/${id}?depth=0`, {
    headers: { Authorization: `JWT ${token}` },
    cache: "no-store",
  });
  return res.ok ? toArticle(await res.json()) : null;
}

export const articleDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
