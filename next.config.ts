import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        // Skip paths containing a dot so static files (logo, favicon) still load
        source: "/:path((?!_next/)[^.]+)",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
