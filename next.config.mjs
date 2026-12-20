/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  // Static OBDcam landing page in public/obdcam/, served at /obdcam.
  async rewrites() {
    return [{ source: '/obdcam', destination: '/obdcam/index.html' }];
  },
};

export default nextConfig;
