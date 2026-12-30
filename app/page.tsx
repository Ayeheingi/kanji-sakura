import type { Metadata } from "next";
import HomeContent from "./components/HomeContent";
import SiteHeader from "./components/SiteHeader";
import { wordLevelCounts } from "./data/levelWords";
import { SITE_URL } from "./data/site";

export const metadata: Metadata = {
  // Burmese too, so the app is found by learners who search in Burmese.
  description:
    "Kanji Sakura is a free app to learn JLPT N5–N1 kanji with English and Myanmar meanings. JLPT Kanji တွေကို မြန်မာလို အဓိပ္ပာယ်နဲ့ အခမဲ့ လေ့လာပါ။",
  alternates: { canonical: `${SITE_URL}/` },
};

// Tells Google the name to show above the address.
const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Kanji Sakura",
  alternateName: "Kanji Sakura JLPT",
  url: `${SITE_URL}/`,
};

export default function Home() {
  return (
    <main className="sakura-page min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
      <SiteHeader />
      <HomeContent wordCounts={wordLevelCounts} />
      <footer className="px-6 py-8 text-center text-sm text-stone-500">
        © 2026 Kanji Sakura
      </footer>
    </main>
  );
}
