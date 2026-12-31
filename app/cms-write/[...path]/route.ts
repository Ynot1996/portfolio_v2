import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { CONTENT_TAG } from "../../lib/content";
import { announce } from "../../lib/indexnow";
import { OWNER_COOKIE, OWNER_COOKIE_AGE } from "../../lib/owner";

// Every write to the CMS made through this site (inline editor and /admin) is
// routed here by middleware.ts. The request is passed on to the CMS, which does
// all authentication; once it accepts a content change, the cached pages are
// dropped so the next visit shows it, instead of waiting for the 60 s refresh.

export const dynamic = "force-dynamic";

const CMS_URL = (process.env.CMS_URL || "").replace(/\/$/, "");

const FORWARD = [
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "cookie",
  "origin", // the CMS checks this against its CSRF allowlist
  "referer",
  "sec-fetch-dest",
  "sec-fetch-mode",
  "sec-fetch-site",
  "user-agent",
  "x-http-method-override",
  "x-payload-http-method-override",
];

const CONTENT = new Set(["projects", "articles", "tech-stacks", "milestones", "services", "media"]);

/** Does this request change site content? (Not logins, preferences, locks or reads.) */
function changesContent(req: NextRequest, path: string[]): boolean {
  if (req.headers.has("x-payload-http-method-override") || req.headers.has("x-http-method-override")) {
    return false; // the admin sends long GET queries as POST
  }
  if (path[0] === "globals") return path.length === 2;
  if (!CONTENT.has(path[0])) return false;
  return req.method !== "POST" || path.length === 1 || path.includes("duplicate");
}

async function forward(req: NextRequest, { params }: { params: { path: string[] } }) {
  if (!CMS_URL) return NextResponse.json({ errors: [{ message: "CMS_URL is not set" }] }, { status: 503 });

  const headers = new Headers();
  for (const name of FORWARD) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }

  const path = params.path.map((s) => encodeURIComponent(decodeURIComponent(s))).join("/");
  let res: Response;
  try {
    const body = await req.arrayBuffer();
    res = await fetch(`${CMS_URL}/api/${path}${req.nextUrl.search}`, {
      method: req.method,
      headers,
      body: body.byteLength ? body : undefined,
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ errors: [{ message: "The CMS could not be reached" }] }, { status: 502 });
  }

  if (res.ok && changesContent(req, params.path)) {
    revalidateTag(CONTENT_TAG);
    if (process.env.VERCEL_ENV === "production") await announce();
  }

  const out = new Headers({ "cache-control": "no-store" });
  for (const name of ["content-type", "location"]) {
    const value = res.headers.get(name);
    if (value) out.set(name, value);
  }
  for (const cookie of res.headers.getSetCookie()) out.append("set-cookie", cookie);
  const reply = new NextResponse(res.body, { status: res.status, headers: out });
  if (res.ok && ["users/login", "users/refresh-token"].includes(path)) {
    reply.cookies.set(OWNER_COOKIE, "1", {
      path: "/",
      maxAge: OWNER_COOKIE_AGE,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  return reply;
}

export { forward as POST, forward as PATCH, forward as PUT, forward as DELETE };
