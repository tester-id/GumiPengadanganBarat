/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  images: {
    /*
      Only Supabase Storage. `via.placeholder.com` is gone because AGENTS.md
      section 2 forbids placeholder images outright, and `images.unsplash.com`
      is gone with the dummy-data fallback it existed to serve - keeping either
      open means a stock photo of somebody else's farm can still be pasted into
      the database and rendered as a real Pengadangan Barat business.
      `src/lib/validation.ts` enforces the same allow-list on the write path.
    */
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: '*.supabase.in' },
    ],
    // AVIF first: typically 20-30% smaller than WebP at equal quality, which is
    // the difference that matters on a metered mobile connection.
    formats: ['image/avif', 'image/webp'],
    // Village photos are never displayed above ~1600 px; dropping the larger
    // breakpoints avoids generating (and caching) sizes nothing requests.
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1600],
    imageSizes: [64, 96, 128, 176, 256, 384],
    // Supabase Storage objects are content-addressed by upload key, so a long
    // optimizer cache is safe and keeps the Vercel image quota low.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  // The tree-shaking these packages need is not automatic: without this, a
  // single `import { MapPin } from 'lucide-react'` pulls the whole icon set
  // into the client bundle in dev and slows every rebuild.
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion'],
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // The portal never needs any of these; denying them explicitly keeps
          // an embedded third-party script from asking on the village's behalf.
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=(), interest-cohort=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
