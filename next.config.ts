import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  /** Windows で Tailwind Oxide + Turbopack がブロックされる場合は dev/build とも `--webpack` を使用 */
  turbopack: {},
};

export default withSerwist(nextConfig);
