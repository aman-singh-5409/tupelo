/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false, compress: true,
  async headers() {
    const security = [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' }];
    return [{ source: '/:path*', headers: security }, { source: '/_next/static/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  webpack(config, { isServer, webpack }) {
    if (!isServer) {
      // PGlite ships a Node code path that imports node: builtins; they are never used in the browser.
      config.plugins.push(new webpack.NormalModuleReplacementPlugin(/^node:/, r => { r.request = r.request.replace(/^node:/, ''); }));
      config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false, module: false, crypto: false, url: false, zlib: false, 'fs/promises': false };
    }
    return config;
  },
};
