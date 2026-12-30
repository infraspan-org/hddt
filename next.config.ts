import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  images: { remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }] },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    globalNotFound: true,
    // Room for the contact form's attachments (4 MB, see lib/contact/categories.ts) plus the form fields.
    // Vercel rejects function request bodies over 4.5 MB anyway.
    serverActions: { bodySizeLimit: '4.5mb' },
  },
};

export default nextConfig;
