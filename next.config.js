/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  experimental: {
    serverActions: {
      // ibon 上傳的 PDF 以 base64 傳入，actions.ts 另限制總長約 9MB
      bodySizeLimit: '10mb',
    },
  },
};

module.exports = nextConfig;
