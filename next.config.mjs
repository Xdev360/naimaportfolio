/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // Old case-study URLs from the previous portfolio.
    return [
      { source: "/projects/:slug", destination: "/treasure", permanent: false },
      // Taken off the site.
      { source: "/treasure/eco-garden", destination: "/treasure", permanent: false },
    ];
  },
};

export default nextConfig;
