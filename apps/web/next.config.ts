import type { NextConfig } from 'next';

const apiOrigin = process.env.API_INTERNAL_URL;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    if (!apiOrigin) return [];
    return [{ source: '/api/:path*', destination: `${apiOrigin.replace(/\/$/, '')}/api/:path*` }];
  },
};

export default nextConfig;
