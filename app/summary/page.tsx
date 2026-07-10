import Link from "next/link";
import {
  getKanjiByLevel,
  jlptLevels,
  levelDescriptions,
} from "../data/kanjiData";
import { levelThemes } from "../data/levelThemes";
import { wordLevelCounts } from "../data/levelWords";

export default function SummaryPage() {
  const totalKanji = getKanjiByLevel("ALL").length;

  const totalWords = Object.values(wordLevelCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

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

          <div className="flex flex-wrap gap-2">
            <Link
              href="/words"
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-stone-800 transition hover:bg-rose-50"
            >
              Browse Words
            </Link>

            <Link
              href="/quiz?mode=word-reading&level=N5"
              className="rounded-xl bg-rose-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              Start Quiz
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
        <section className="relative overflow-hidden rounded-3xl border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-rose-200/40 blur-3xl"
          />

          <div className="relative">
            <p className="text-sm font-black uppercase tracking-wider text-rose-700">
              Learning summary
            </p>

            <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight tracking-tight text-stone-950 sm:text-5xl">
              Explore your complete
              <span className="block text-rose-800">
                JLPT kanji collection.
              </span>
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-8 text-stone-600 sm:text-lg">
              Study kanji and vocabulary from N5 to N1 with Japanese readings,
              English meanings, Myanmar meanings, input practice and quizzes.
            </p>

            <div className="mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-rose-50 p-4 sm:p-5">
                <div className="text-3xl font-black text-rose-800 sm:text-4xl">
                  {totalKanji.toLocaleString()}
                </div>
                <div className="mt-1 text-sm font-bold text-stone-600">
                  Total kanji
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50 p-4 sm:p-5">
                <div className="text-3xl font-black text-emerald-800 sm:text-4xl">
                  {totalWords.toLocaleString()}
                </div>
                <div className="mt-1 text-sm font-bold text-stone-600">
                  Vocabulary words
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/learn?level=N5"
                className="rounded-xl bg-rose-800 px-5 py-3 text-sm font-black text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-700"
              >
                Start with N5 →
              </Link>

              <Link
                href="/words?level=N1"
                className="rounded-xl border border-rose-200 bg-white px-5 py-3 text-sm font-black text-stone-800 transition hover:bg-rose-50"
              >
                Browse N1 Words
              </Link>

              <Link
                href="/quiz?mode=word-reading&level=N1"
                className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-black text-stone-800 transition hover:bg-stone-100"
              >
                Quiz N1 Readings
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div>
            <p className="text-sm font-black uppercase tracking-wider text-rose-700">
              JLPT levels
            </p>

            <h2 className="mt-2 text-3xl font-black text-stone-950">
              Choose a level to study
            </h2>

            <p className="mt-2 max-w-2xl leading-7 text-stone-600">
              Start from N5 for basic kanji or select your current JLPT level.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {jlptLevels.map((level) => {
              const theme = levelThemes[level];
              const kanjiCount = getKanjiByLevel(level).length;
              const wordCount = wordLevelCounts[level];

              return (
                <Link
                  key={level}
                  href={`/learn?level=${level}`}
                  className={`group rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-md ${theme.panel} ${theme.hoverBorder}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className={`text-3xl font-black ${theme.text}`}>
                      {level}
                    </div>

                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-black ${theme.badge}`}
                    >
                      JLPT
                    </span>
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className={`text-sm font-bold ${theme.accentText}`}>
                      {kanjiCount.toLocaleString()} kanji
                    </div>

                    <div className="text-sm font-bold text-stone-600">
                      {wordCount.toLocaleString()} words
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-stone-600">
                    {levelDescriptions[level]}
                  </p>

                  <div
                    className={`mt-5 text-sm font-black ${theme.accentText}`}
                  >
                    Start learning
                    <span className="ml-1 inline-block transition group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          <Link
            href="/search"
            className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-rose-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-xl font-black text-rose-800">
              検
            </div>
            <h2 className="mt-4 text-xl font-black text-stone-950">
              Search Kanji
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Search by kanji, Japanese reading, English meaning or Myanmar
              meaning.
            </p>
            <div className="mt-4 font-black text-rose-700">
              Open search →
            </div>
          </Link>

          <Link
            href="/practice?level=N5"
            className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-xl font-black text-emerald-800">
              練
            </div>
            <h2 className="mt-4 text-xl font-black text-stone-950">
              Input Practice
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Practice readings and meanings by typing your own answers.
            </p>
            <div className="mt-4 font-black text-emerald-700">
              Start practice →
            </div>
          </Link>

          <Link
            href="/quiz?mode=word-reading&level=N5"
            className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-amber-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-xl font-black text-amber-800">
              問
            </div>
            <h2 className="mt-4 text-xl font-black text-stone-950">
              Take a Quiz
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Test your kanji readings and vocabulary meanings by JLPT level.
            </p>
            <div className="mt-4 font-black text-amber-700">
              Start quiz →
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