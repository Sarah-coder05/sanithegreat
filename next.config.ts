import type { NextConfig } from "next";

/**
 * The Archive page is the design export served as-is, so it links to the
 * design tool's file names. Map those onto this site's files.
 */
const designEmbeds: Record<string, string> = {
  "Velocity Card Video": "/embeds/velocity-card.html",
  "VollaPay Card Video": "/embeds/vollapay-card.html",
  "KamaPay Card": "/embeds/kamapay-card.html",
  "Edusproute Card Video": "/embeds/edusproute-card.html",
};

const nextConfig: NextConfig = {
  // Redirect (not rewrite) so each embed's relative media/ paths resolve under /embeds/
  async redirects() {
    return [
      ...Object.entries(designEmbeds).map(([name, destination]) => ({
        source: `/${encodeURIComponent(name)}\\.dc\\.html`,
        destination,
        permanent: false,
      })),
      { source: `/${encodeURIComponent("My Portfolio")}\\.dc\\.html`, destination: "/", permanent: false },
    ];
  },
  images: {
    // AVIF first: noticeably smaller than WebP for the case-study screenshots
    formats: ["image/avif", "image/webp"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
