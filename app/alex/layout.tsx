import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Alex",
  description: "Tod's personal agent for fetching, alerting, and supervised learning.",
  applicationName: "Alex",
  manifest: "/alex/manifest.webmanifest",
  robots: { index: false, follow: false, nocache: true },
  icons: {
    icon: [
      { url: "/alex/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/alex/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/alex/icon-512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [{ url: "/alex/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#161b14"
};

export default function AlexLayout({ children: _children }: Readonly<{ children: React.ReactNode }>) {
  // The legacy Famous Land surface must never render the disconnected duplicate.
  // Admin issues a short-lived, Alex-scoped handoff to the canonical workspace.
  redirect("https://admin.famous.land/api/sso/launch/alex");
}
