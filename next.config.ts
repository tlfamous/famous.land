import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  async headers() {
    const privateHomesHeaders = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }
    ];

    const privateAlexHeaders = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ];

    const privateJulyHeaders = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }
    ];

    return [
      {
        source: "/homes",
        headers: privateHomesHeaders
      },
      {
        source: "/homes/:path*",
        headers: privateHomesHeaders
      },
      {
        source: "/alex",
        headers: privateAlexHeaders
      },
      {
        source: "/alex/:path*",
        headers: privateAlexHeaders
      },
      {
        source: "/july2026",
        headers: privateJulyHeaders
      },
      {
        source: "/july2026/:path*",
        headers: privateJulyHeaders
      }
    ];
  },
  turbopack: {
    root: process.cwd()
  }
};

export default nextConfig;
