import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/skills", destination: "/", permanent: true },
      { source: "/experience", destination: "/", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
    ]
  },
}

export default nextConfig
