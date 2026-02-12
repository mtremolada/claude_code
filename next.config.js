/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Handle Anchor/Solana node dependencies
    config.resolve.fallback = {
      fs: false,
      path: false,
      os: false,
      crypto: false,
    };
    return config;
  },
};

module.exports = nextConfig;
