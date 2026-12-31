import sitemap from "../sitemap";
import { SITE_URL } from "./site";

// Tells Bing, whose index several AI assistants search, that the site has changed, so that
// it needn't find out by itself (https://www.indexnow.org). The key is no secret: it is also
// a file in /public, which is how Bing knows that the site itself is speaking.
const KEY = "0e7485c116fe62df4d676b2100c998a8";

/** Never fails: a save must not go wrong because a search engine can't be reached. */
export async function announce() {
  try {
    const urlList = (await sitemap()).map((p) => p.url);
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, urlList }),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
  } catch {}
}
