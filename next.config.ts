import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    // Allows importing from packages/engine without bundling issues
  },
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
}

export default nextConfig
