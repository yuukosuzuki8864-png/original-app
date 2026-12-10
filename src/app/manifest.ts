import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "物件管理アプリ HOME",
    short_name: "HOME",
    description: "不動産経営の収支と物件を一元管理",
    start_url: "/",
    display: "standalone",
    background_color: "#fcfdf9",
    theme_color: "#65966a",
    lang: "ja",
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
