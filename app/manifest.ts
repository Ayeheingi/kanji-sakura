import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${base}/`,
    name: "Kanji Sakura",
    short_name: "Kanji Sakura",
    description:
      "Learn JLPT N5–N1 kanji with English and Myanmar meanings, practice, and quizzes.",
    start_url: `${base}/`,
    scope: `${base}/`,
    // A preview address never gets updates, so it must not be installed.
    display: process.env.VERCEL_ENV === "preview" ? "browser" : "standalone",
    background_color: "#fff9fb",
    theme_color: "#ffe3ec",
    lang: "ja",
    categories: ["education"],
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${base}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
      {
        src: `${base}/icons/maskable-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
