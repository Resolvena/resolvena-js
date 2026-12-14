import type { NextConfig } from "next";

const config: NextConfig = {
  // Built from source in the workspace; Next compiles it with the app.
  transpilePackages: ["@resolvena/react", "@resolvena/messenger"],
};

export default config;
