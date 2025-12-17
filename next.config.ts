import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [
      // Proxy frontend /api/* requests to the Laravel backend during local development
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:8000/api/:path*',
      },
      // Some frontends/tools might call /login directly — proxy that too
      {
        source: '/login',
        destination: 'http://127.0.0.1:8000/login',
      },
    ];
  },
};

export default nextConfig;
