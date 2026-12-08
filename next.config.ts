import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    ...(process.env.NODE_ENV === "development" &&
    process.env.CODESPACES === "true"
      ? { serverActions: { allowedOrigins: ["localhost:3000"] } }
      : {}),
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
