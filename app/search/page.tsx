import type { Metadata } from "next";
import KanjiOnlySearch from "../components/KanjiOnlySearch";
import SiteHeader from "../components/SiteHeader";
import Text from "../components/Text";
import { kanjiList } from "../data/kanjiList";
import { allLevelWords } from "../data/levelWords";

export const metadata: Metadata = {
  title: "Search Kanji and Words",
  description:
    "Search JLPT kanji, Japanese readings, English meanings, Myanmar meanings and vocabulary from N5 to N1.",
};

export default function SearchPage() {
  return (
    <main className="min-h-screen sakura-page text-stone-950">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-6 md:py-10">
        <h1 className="text-3xl font-black text-stone-950 md:text-5xl">
          <Text k="searchTitle" />
        </h1>
        <p className="mt-2 leading-7 text-stone-600">
          <Text
            k="searchLibrary"
            kanji={kanjiList.length}
            words={allLevelWords.length}
          />
        </p>
        <KanjiOnlySearch />
      </div>
    </main>
  );
}
