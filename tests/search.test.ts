import { expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { chapterTitles } from "../app/data/chapterTitles";

it("lists every kanji chapter once for search engines", () => {
  const urls = sitemap().map(({ url }) => url);
  const chapters = Object.values(chapterTitles).reduce((sum, titles) => sum + titles.length, 0);

  expect(new Set(urls).size).toBe(urls.length);
  expect(urls.filter((url) => url.includes("/chapter/"))).toHaveLength(chapters);
  expect(urls.every((url) => /^https:\/\/kanji-sakura\.vercel\.app\/.*$/.test(url) && url.endsWith("/"))).toBe(true);
});
