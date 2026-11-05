import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  allowedDevOrigins: [
    "*.monkeycode-ai.live",
    "192.168.1.3",
    "192.168.1.3:3000",
    "localhost",
    "localhost:3000",
    "127.0.0.1",
  ],
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;

