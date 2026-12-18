import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // This app is entirely dynamic (live financial data, per-user sessions),
  // so we use the traditional rendering model instead of Cache Components.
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
