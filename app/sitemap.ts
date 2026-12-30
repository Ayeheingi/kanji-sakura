import type { MetadataRoute } from "next";
import { kanjiList } from "./data/kanjiList";
import { SITE_URL } from "./data/site";

export const dynamic = "force-static";

// The pages worth finding in a search. Personal pages (profile, review, ...) are left
// out, and the word pages are reached through the links on the chapter pages.
const pages = ["/", "/learn/", "/words/", "/search/", "/practice/", "/quiz/", "/guide/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const chapters = new Set(
    kanjiList.map(({ level, chapter }) => `/learn/${level.toLowerCase()}/chapter/${chapter}/`),
  );

  return [...pages, ...chapters].map((path) => ({ url: `${SITE_URL}${path}` }));
}
