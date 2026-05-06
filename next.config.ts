import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  serverExternalPackages: ["package-lens"],
  outputFileTracingRoot: path.join(__dirname, ".."),
};

export default config;
