// Marks a browser as the owner's, so its visits are never counted. Set by the server
// (app/cms-write) on every CMS login, and kept after logging out: Safari deletes marks
// made by scripts after a week, but not this kind. It gives no access to anything.

export const OWNER_COOKIE = "not_a_visitor";
export const OWNER_COOKIE_AGE = 400 * 24 * 60 * 60; // seconds; the longest browsers allow

/** In the browser: is this one of the owner's? */
export const isOwnerBrowser = () => document.cookie.split("; ").includes(`${OWNER_COOKIE}=1`);
