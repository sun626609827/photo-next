import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin turbopack root to avoid lockfile conflicts with parent directories
  turbopack: {
    root: process.cwd(),
  },
  // Avoid tracing native modules that won't be used at runtime
  outputFileTracingExcludes: {
    "*": ["**/better-sqlite3/**", "**/pg-native/**"],
  },
};

export default nextConfig;
