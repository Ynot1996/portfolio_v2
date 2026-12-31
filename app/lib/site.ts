export const SITE_URL = "https://tonykang.vercel.app";

/** The homepage shows the visit total once it reaches this; the dashboard always does. */
export const VISITS_SHOWN_FROM = 500;

/** Picture shown when a page is shared, unless the page has a better one. */
export const SHARE_IMAGE = { url: "/images/share.png", width: 1200, height: 630, alt: "Tony Kang, software engineer" };

/** A project's own accounts elsewhere, by its slug. Also told to search engines as really its own. */
export const ACCOUNTS: Record<string, { name: string; url: string }[]> = {
  votive: [
    { name: "YouTube", url: "https://www.youtube.com/@votivetown" },
    { name: "TikTok", url: "https://www.tiktok.com/@votivetown" },
    { name: "Instagram", url: "https://www.instagram.com/votive.town/" },
    { name: "X", url: "https://x.com/votivetown" },
  ],
};
