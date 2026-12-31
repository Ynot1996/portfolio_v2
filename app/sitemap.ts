import type { MetadataRoute } from "next";
import { getArticlesOrNone } from "./lib/articles";
import { getContent } from "./lib/content";
import { SITE_URL } from "./lib/site";

// Follows the CMS: a new project or article is listed within about a minute.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, articles] = await Promise.all([getContent(), getArticlesOrNone()]);
  const page = (path: string, more: Partial<MetadataRoute.Sitemap[number]> = {}) => ({ url: `${SITE_URL}${path}`, ...more });
  return [
    page(""),
    page("/projects"),
    page("/about"),
    page("/contact"),
    ...projects.map((p) => page(`/projects/${p.slug}`, p.updatedAt ? { lastModified: p.updatedAt } : {})),
    ...(articles.length ? [page("/writing")] : []),
    ...articles.map((a) => page(`/writing/${a.slug}`, a.publishedOn ? { lastModified: a.publishedOn } : {})),
  ];
}
