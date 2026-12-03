const createNextIntlPlugin = require('next-intl/plugin')
const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
    devIndicators: false,
    poweredByHeader: false,
    outputFileTracingRoot: __dirname,
    typescript: { tsconfigPath: './tsconfig.app.json' },
    // Production builds must fit on development machines with limited disk space.
    // This changes build caching only; generated pages and runtime behavior are unchanged.
    webpack(config, { dev }) {
        if (!dev) config.cache = false
        return config
    },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/dazhkrimv/image/upload/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/dazhkrimv/video/upload/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
    async redirects() {
        return require('./config/seoRedirects.json')
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
                    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com" "https://checkout.stripe.com")' },
                ],
            },
        ]
    },
}

module.exports = withNextIntl(nextConfig)
