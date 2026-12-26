import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the dev server be opened from this LAN address; without it the HMR websocket and dev chunks are
  // blocked, so the page never hydrates and stays on its server-rendered "loading" state.
  allowedDevOrigins: ["172.24.144.1"],
  // Always put metadata in <head> instead of streaming it into <body>. Link-preview crawlers that Next.js
  // does not know (Zalo, Viber, Telegram…) only read <head>, so a shared book link showed a bare URL.
  // Only /read/[bookId] has request-time metadata, so this costs nothing on the other pages.
  htmlLimitedBots: /.*/,
};

export default nextConfig;
