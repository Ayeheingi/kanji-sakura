import Link from "next/link";
import { jlptLevels } from "./data/kanjiData";
import { levelThemes } from "./data/levelThemes";
import { wordLevelCounts } from "./data/levelWords";

export default function Home() {
  const totalWords = Object.values(wordLevelCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  return (
    <main className="min-h-screen bg-[#fffaf2] text-stone-950">
      <header className="border-b border-rose-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="text-xl font-black text-rose-800">
            Kanji Sakura
          </Link>
          <nav className="flex flex-wrap gap-2">
            {[
              ["Learn", "/learn"],
              ["Words", "/words"],
              ["Search", "/search"],
              ["Practice", "/practice?level=N5"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-stone-900 transition hover:bg-rose-50"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/quiz?mode=word-reading&level=N5"
              className="rounded-lg bg-rose-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              Quiz
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-rose-700">
              JLPT Kanji Study
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight text-stone-950 md:text-7xl">
              Learn kanji clearly.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">
              Choose one JLPT level and study kanji, words, readings, English,
              Myanmar meanings, practice, and quizzes.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/learn?level=N5"
                className="rounded-lg bg-rose-800 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-700"
              >
                Start Learning
              </Link>
              <Link
                href="/search"
                className="rounded-lg border border-rose-200 bg-white px-5 py-3 text-sm font-black text-stone-900 transition hover:bg-rose-50"
              >
                Search Kanji
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-rose-200 bg-white p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-lg bg-rose-50 p-4">
                <div className="text-4xl font-black text-rose-800">N5-N1</div>
                <div className="mt-1 text-sm font-bold text-stone-600">
                  JLPT levels
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-4">
                <div className="text-4xl font-black text-emerald-800">
                  {totalWords}
                </div>
                <div className="mt-1 text-sm font-bold text-stone-600">
                  words
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              <Link
                href="/learn?level=N5"
                className="rounded-lg border border-stone-200 px-4 py-3 font-bold transition hover:bg-stone-50"
              >
                Kanji Flashcards
              </Link>
              <Link
                href="/words"
                className="rounded-lg border border-stone-200 px-4 py-3 font-bold transition hover:bg-stone-50"
              >
                Kanji Words Bank
              </Link>
              <Link
                href="/practice?level=N5"
                className="rounded-lg border border-stone-200 px-4 py-3 font-bold transition hover:bg-stone-50"
              >
                Input Practice
              </Link>
            </div>
          </div>
        </div>

        <section className="mt-12 rounded-lg border border-rose-200 bg-white/85 p-5 shadow-sm">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-rose-700">
              Choose Level
            </p>
            <h2 className="mt-1 text-3xl font-black">Open your kanji book</h2>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-5">
            {jlptLevels.map((level) => (
              <Link
                key={level}
                href={`/learn?level=${level}`}
                className={`rounded-lg border p-4 text-center transition hover:-translate-y-1 hover:shadow-md ${levelThemes[level].panel} ${levelThemes[level].hoverBorder}`}
              >
                <div className={`text-3xl font-black ${levelThemes[level].text}`}>
                  {level}
                </div>
                <div className={`mt-2 text-sm font-bold ${levelThemes[level].accentText}`}>
                  {wordLevelCounts[level]} words
                </div>
              </Link>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
