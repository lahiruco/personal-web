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
  // A reader who chose Sinhala in TorqueLab (the cookie set by its language
  // switch) gets the Sinhala version of any TorqueLab page they open. Everyone
  // else, search engines included, gets the address they asked for.
  async redirects() {
    const choseSinhala = { has: [{ type: 'cookie', key: 'torquelab-lang', value: 'si' }], permanent: false };
    return [
      { source: '/torquelab', destination: '/torquelab/si', ...choseSinhala },
      { source: '/torquelab/:path((?!si$|si/|opengraph-image).*)', destination: '/torquelab/si/:path', ...choseSinhala },
    ];
  },
  // Static OBDcam landing page in public/obdcam/, served at /obdcam.
  async rewrites() {
    return [{ source: '/obdcam', destination: '/obdcam/index.html' }];
  },
};

export default nextConfig;
