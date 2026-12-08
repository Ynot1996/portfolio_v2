import type { MetadataRoute } from "next";
import { getArticlesOrNone } from "./lib/articles";
import { getContent } from "./lib/content";
import { SITE_URL } from "./lib/site";

// Follows the CMS: a new project or article is listed within about a minute.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, articles] = await Promise.all([getContent(), getArticlesOrNone()]);
  const writing = articles.length ? ["/writing", ...articles.map((a) => `/writing/${a.slug}`)] : [];
  return ["", "/projects", "/contact", ...projects.map((p) => `/projects/${p.slug}`), ...writing].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
