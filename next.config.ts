import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @react-pdf/renderer ships ESM; must be transpiled
  transpilePackages: ["@react-pdf/renderer"],

  // Silence the "webpack config but no turbopack config" error
  turbopack: {},
};

export default nextConfig;
