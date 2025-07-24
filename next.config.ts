import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false, // 🔴 Disables dev double-invocation
  images: {
    domains: ['randomuser.me', 'lh3.googleusercontent.com'],
  },
};

export default nextConfig;
