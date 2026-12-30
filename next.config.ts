import { randomBytes } from "node:crypto";
import type { NextConfig } from "next";

// Signs shift tickets when neither SHIFT_SECRET nor RESEND_API_KEY is set. Only
// pass.ts reads it, on the server. Set once so every build worker agrees.
process.env.SHIFT_BUILD_KEY ??= randomBytes(32).toString("hex");

const nextConfig: NextConfig = {
  env: {
    SHIFT_BUILD_KEY: process.env.SHIFT_BUILD_KEY,
    // Spelled out so the offline judge is dropped from the site's own bundle.
    NEXT_PUBLIC_IN_FILE: "0",
  },
  // Old links to /os land on the homepage.
  async redirects() {
    return [{ source: "/os", destination: "/", permanent: true }];
  },
};

export default nextConfig;
