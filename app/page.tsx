import HomeContent from "./components/HomeContent";
import SiteHeader from "./components/SiteHeader";
import { wordLevelCounts } from "./data/levelWords";

export default function Home() {
  return (
    <main className="sakura-page min-h-screen">
      <SiteHeader />
      <HomeContent wordCounts={wordLevelCounts} />
      <footer className="px-6 py-8 text-center text-sm text-stone-500">
        © 2026 Kanji Sakura
      </footer>
    </main>
  );
}
