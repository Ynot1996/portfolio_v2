/** @type {import('next').NextConfig} */
const cms = process.env.CMS_URL?.replace(/\/$/, "");

const nextConfig = {
  // Content editor: <site>/admin is the CMS admin, proxied from the CMS
  // deployment so you log in and edit on your own domain. Local routes (e.g.
  // /api/dash-login) take priority; every other /api call goes to the CMS.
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
