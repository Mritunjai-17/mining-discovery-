import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next build` defaults its static-generation worker pool to (CPU cores - 1) —
  // 9 workers on a 10-core machine. On RAM-constrained CI/Vercel build containers
  // (which often report many cores but little memory), those parallel workers each
  // hold the full app runtime + per-page data cache and collectively exhaust the
  // heap (OOM). This site has ~30 routes (most rendered on demand), so a small,
  // fixed worker pool keeps peak build memory low for a few extra seconds of
  // (more serialised) build time. `experimental.cpus` sets the pool size directly.
  experimental: {
    cpus: 2,
  },
  images: {
    // Bypass Vercel's paid image optimization — serve images directly from source CDN
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.figma.com",
        pathname: "/api/mcp/asset/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "1337",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "cms.miningdiscovery.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.miningdiscovery.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "maps.googleapis.com",
        pathname: "/maps/api/staticmap/**",
      },
    ],
  },
};

export default nextConfig;

