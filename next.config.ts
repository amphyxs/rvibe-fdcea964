import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prevent webpack from bundling native/server-only packages.
  // Both pg and better-sqlite3 are loaded dynamically at runtime only.
  serverExternalPackages: ["pg", "better-sqlite3"],
};

export default nextConfig;
