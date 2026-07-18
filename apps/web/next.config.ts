import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@saffron-table/agent-core",
    "@saffron-table/ai-clients",
    "@saffron-table/mcp-integrations",
  ],
};

export default nextConfig;
