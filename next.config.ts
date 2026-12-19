import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["node-llama-cpp"],
  // Keeps Next from picking a lockfile outside this folder as the project root.
  turbopack: { root: import.meta.dirname },
};

export default config;
