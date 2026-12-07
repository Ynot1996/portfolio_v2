function cmsImages(origin) {
  const { protocol, hostname, port } = new URL(origin);
  return { protocol: protocol.replace(":", ""), hostname, port, pathname: "/api/media/**" };
}

/** @type {import('next').NextConfig} */
const cms = process.env.CMS_URL?.replace(/\/$/, "");

const nextConfig = {
  // Images uploaded in the CMS are served from its own domain.
  images: cms ? { remotePatterns: [cmsImages(cms)] } : undefined,

  // Content editor: <site>/admin is the CMS admin, proxied from the CMS
  // deployment so you log in and edit on your own domain. Local routes (e.g.
  // /api/dash-login) take priority; every other /api read goes to the CMS here,
  // and writes go through app/cms-write (see middleware.ts).
  async rewrites() {
    if (!cms) return [];
    return {
      afterFiles: [
        { source: "/admin", destination: `${cms}/admin` },
        { source: "/admin/:path*", destination: `${cms}/admin/:path*` },
        { source: "/api/:path*", destination: `${cms}/api/:path*` },
      ],
    };
  },
};

export default nextConfig;
