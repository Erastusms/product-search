import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mysql2', '@elastic/elasticsearch'],
};

export default nextConfig;
