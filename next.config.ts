import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old links to /os land on the homepage.
  async redirects() {
    return [{ source: "/os", destination: "/", permanent: true }];
  },
};

export default nextConfig;
