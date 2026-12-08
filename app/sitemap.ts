import type { MetadataRoute } from "next";
import { getContent } from "./lib/content";
import { SITE_URL } from "./lib/site";

// Follows the CMS: a new project is listed as soon as it is saved.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  return ["", "/projects", "/contact", ...projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
