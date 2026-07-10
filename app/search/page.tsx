import type { Metadata } from "next";
import Link from "next/link";
import KanjiOnlySearch from "../components/KanjiOnlySearch";
import { kanjiData } from "../data/kanjiData";
import { allLevelWords } from "../data/levelWords";

export const metadata: Metadata = {
  title: "Search Kanji and Words",
  description:
    "Search JLPT kanji, Japanese readings, English meanings, Myanmar meanings and vocabulary from N5 to N1.",
};

export default function SearchPage() {
  const totalKanji = kanjiData.length;
  const totalWords = allLevelWords.length;

  return (
    <main className="min-h-screen bg-[#fffaf2] text-stone-950">
      <header className="border-b border-rose-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-black text-rose-800"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100"
            >
              🌸
            </span>
            <span>Kanji Sakura</span>
          </Link>

          <nav
            aria-label="Search page navigation"
            className="flex flex-wrap gap-2"
          >
            <Link
              href="/learn"
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-stone-800 transition hover:bg-rose-50"
            >
              Learn 漢字
            </Link>

            <Link
              href="/words"
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-stone-800 transition hover:bg-rose-50"
            >
              Words 単語
            </Link>

            <Link
              href="/quiz?mode=word-reading&level=N5"
              className="rounded-xl bg-rose-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              Quiz テスト
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
        <section className="relative overflow-hidden rounded-3xl border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-rose-200/40 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-emerald-100/50 blur-3xl"
          />

          <div className="relative">
            <p className="text-sm font-black uppercase tracking-wider text-rose-700">
              Search
            </p>

            <h1 className="mt-3 max-w-3xl text-4xl font-black leading-tight tracking-tight text-stone-950 sm:text-5xl">
              Find kanji and
              <span className="block text-rose-800">Japanese vocabulary.</span>
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-8 text-stone-600 sm:text-lg">
              Search by kanji, Japanese reading, English meaning or Myanmar
              meaning across all JLPT levels.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-xl bg-rose-50 px-4 py-3">
                <span className="text-xl font-black text-rose-800">
                  {totalKanji.toLocaleString()}
                </span>
                <span className="ml-2 text-sm font-bold text-stone-600">
                  kanji
                </span>
              </div>

              <div className="rounded-xl bg-emerald-50 px-4 py-3">
                <span className="text-xl font-black text-emerald-800">
                  {totalWords.toLocaleString()}
                </span>
                <span className="ml-2 text-sm font-bold text-stone-600">
                  vocabulary words
                </span>
              </div>

              <div className="rounded-xl bg-amber-50 px-4 py-3">
                <span className="text-xl font-black text-amber-800">
                  N5–N1
                </span>
                <span className="ml-2 text-sm font-bold text-stone-600">
                  JLPT levels
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-5">
            <h2 className="text-2xl font-black text-stone-950">
              Search the library
            </h2>

            <p className="mt-2 text-sm leading-6 text-stone-600">
              Enter a kanji, reading or meaning to see matching results.
            </p>
          </div>

          <div className="rounded-3xl border border-rose-200 bg-white/90 p-4 shadow-sm sm:p-6">
            <KanjiOnlySearch
              kanjiItems={kanjiData}
              wordItems={allLevelWords}
            />
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/learn?level=N5"
            className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-rose-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-xl font-black text-rose-800">
              桜
            </div>

            <h2 className="mt-4 text-xl font-black text-stone-950">
              Browse Kanji
            </h2>

            <p className="mt-2 text-sm leading-6 text-stone-600">
              Explore kanji flashcards by JLPT level, starting from N5.
            </p>

            <div className="mt-4 font-black text-rose-700">
              Start learning
              <span className="ml-1 inline-block transition group-hover:translate-x-1">
                →
              </span>
            </div>
          </Link>

          <Link
            href="/words"
            className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-xl font-black text-emerald-800">
              語
            </div>

            <h2 className="mt-4 text-xl font-black text-stone-950">
              Browse Vocabulary
            </h2>

            <p className="mt-2 text-sm leading-6 text-stone-600">
              Open the complete N5–N1 Japanese vocabulary collection.
            </p>

            <div className="mt-4 font-black text-emerald-700">
              View all words
              <span className="ml-1 inline-block transition group-hover:translate-x-1">
                →
              </span>
            </div>
          </Link>
        </section>
      </div>

      <footer className="mt-10 border-t border-rose-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Kanji Sakura</p>
          <p>Learn Japanese one kanji at a time 🌸</p>
        </div>
      </footer>
    </main>
  );
}