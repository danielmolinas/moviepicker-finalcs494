import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    deviceSizes: [480, 640, 750, 828, 1080, 1200, 1280, 1920, 2048, 3840],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/w500/**"
      },
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/w1280/**"
      }
    ]
  }
};

export default nextConfig;
