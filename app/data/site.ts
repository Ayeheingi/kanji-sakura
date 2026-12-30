import type { Metadata } from "next";

// The one address search engines should show, also when the page is opened on the
// GitHub Pages copy.
export const SITE_URL = "https://kanji-sakura.vercel.app";

// Title, description and address of one page, for search results and shared links.
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}${path}`;

  return {
    // Whole, because the "learn" and "words" layouts would drop the site name.
    title: { absolute: `${title} | Kanji Sakura` },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Kanji Sakura`,
      description,
      url,
      type: "website",
      siteName: "Kanji Sakura",
      images: [`${SITE_URL}/icons/icon-512.png`],
    },
  };
}
