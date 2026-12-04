import { resolve } from "node:path";
import type { NextConfig } from "next";

const workers = process.env.AIFAMILY_RUNTIME === "workers";

const nextConfig: NextConfig = {
  cacheComponents: !workers,
  partialPrefetching: !workers,
  ...(workers ? {
    images: { unoptimized: true },
    webpack(config) {
      config.resolve.alias["@/lib/db$"] = resolve("src/lib/db.worker.ts");
      return config;
    },
    outputFileTracingExcludes: { "/*": ["./data/**/*", "./backups/**/*", "./.wrangler/**/*", "./db/**/*", "./.env*"] },
  } : {}),
  serverExternalPackages: [],
  async headers() {
    return [
      {
        source: "/:assetFolder(brand|site-images|site-logos)/:asset*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=14400" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=86400" },
        ],
      },
    ];
  },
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
