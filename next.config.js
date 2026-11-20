/** @type {import('next').NextConfig} */

const securityHeaders = [
  // 禁止被其他網站用 iframe 嵌入（防點擊劫持）
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  // 禁止瀏覽器猜測檔案型別
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // 跨站連結只帶來源網域，不帶完整路徑與參數
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 本站用不到的裝置權限一律關閉
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // ibon 上傳的 PDF 以 base64 傳入，actions.ts 另限制總長約 9MB
      bodySizeLimit: '10mb',
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

module.exports = nextConfig;
