import { NextRequest, NextResponse } from "next/server";
import { authToken, CMS_COOKIE, DASH_COOKIE } from "./app/lib/dashAuth";

async function hasCmsLogin(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(CMS_COOKIE)?.value;
  const cms = process.env.CMS_URL?.replace(/\/$/, "");
  if (!token || !cms) return false;
  try {
    const res = await fetch(`${cms}/api/users/me`, { headers: { Authorization: `JWT ${token}` }, cache: "no-store" });
    return res.ok && Boolean((await res.json()).user);
  } catch {
    return false;
  }
}

// Two jobs:
//
// 1. CMS writes (/api/*, anything but a read) go through app/cms-write, which
//    refreshes the site after a change. Reads are proxied by next.config.mjs.
//
// 2. Protects the owner-only /dashboard. The login page stays reachable so
//    the owner can authenticate; everything else under /dashboard requires
//    the CMS login, or a valid cookie derived from DASHBOARD_PASSWORD.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method) || pathname === "/api/dash-login") {
      return NextResponse.next();
    }
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/^\/api\//, "/cms-write/");
    return NextResponse.rewrite(url);
  }

  if (pathname.startsWith("/dashboard/login")) return NextResponse.next();

  if (await hasCmsLogin(req)) return NextResponse.next();

  const password = process.env.DASHBOARD_PASSWORD;
  const redirect = (reason: string) => {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard/login";
    url.search = `?e=${reason}`;
    return NextResponse.redirect(url);
  };

  if (!password) return redirect("noconf");

  const cookie = req.cookies.get(DASH_COOKIE)?.value;
  const expected = await authToken(password);
  if (cookie !== expected) return redirect(cookie ? "1" : "0");

  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/api/:path*"] };
