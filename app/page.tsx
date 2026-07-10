import Link from "next/link";
import { jlptLevels } from "./data/kanjiData";
import { levelThemes } from "./data/levelThemes";
import { wordLevelCounts } from "./data/levelWords";

const navigation = [
  { label: "Learn 漢字", href: "/learn" },
  { label: "Words 単語", href: "/words" },
  { label: "Search 検索", href: "/search" },
  { label: "Practice 練習", href: "/practice?level=N5" },
];

const features = [
  {
    title: "Kanji Flashcards",
    description: "Learn readings, meanings and vocabulary.",
    href: "/learn?level=N5",
    icon: "桜",
  },
  {
    title: "Kanji Words Bank",
    description: "Explore vocabulary from N5 to N1.",
    href: "/words",
    icon: "語",
  },
  {
    title: "Input Practice",
    description: "Remember kanji by typing your answers.",
    href: "/practice?level=N5",
    icon: "練",
  },
];

export default function Home() {
  const totalWords = Object.values(wordLevelCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  return (
    <main className="min-h-screen bg-[#fffaf2] text-stone-950">
      <header className="sticky top-0 z-50 border-b border-rose-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-xl font-black text-rose-800"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-xl"
            >
              🌸
            </span>
            <span>Kanji Sakura</span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-2 lg:flex"
          >
            {navigation.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="rounded-xl px-4 py-2 text-sm font-bold text-stone-700 transition hover:bg-rose-50 hover:text-rose-800"
              >
                {label}
              </Link>
            ))}

            <Link
              href="/quiz?mode=word-reading&level=N5"
              className="rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700"
            >
              Quiz テスト
            </Link>
          </nav>

          <Link
            href="/learn?level=N5"
            className="rounded-xl bg-rose-800 px-4 py-2.5 text-sm font-bold text-white lg:hidden"
          >
            Start
          </Link>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex gap-2 overflow-x-auto border-t border-rose-100 px-4 py-3 lg:hidden"
        >
          {navigation.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="shrink-0 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-stone-700"
            >
              {label}
            </Link>
          ))}

          <Link
            href="/quiz?mode=word-reading&level=N5"
            className="shrink-0 rounded-xl bg-rose-800 px-4 py-2 text-sm font-bold text-white"
          >
            Quiz テスト
          </Link>
        </nav>
      </header>

      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-rose-200/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-amber-100/60 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="inline-flex rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-black text-rose-700 shadow-sm">
                🌸 JLPT Kanji Study · N5–N1
              </p>

              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight text-stone-950 sm:text-5xl md:text-7xl">
                Learn kanji with
                <span className="block text-rose-800">
                  English and Myanmar.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-stone-600 sm:text-lg">
                Study JLPT kanji, Japanese readings and vocabulary with clear
                English and Myanmar meanings. Practice what you learn and test
                yourself with quizzes.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/learn?level=N5"
                  className="rounded-xl bg-rose-800 px-6 py-3.5 text-sm font-black text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-700"
                >
                  Start with N5 →
                </Link>

                <Link
                  href="/search"
                  className="rounded-xl border border-rose-200 bg-white px-6 py-3.5 text-sm font-black text-stone-800 shadow-sm transition hover:bg-rose-50"
                >
                  Search Kanji
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-xl shadow-rose-100/70 sm:p-7">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="rounded-2xl bg-rose-50 p-5">
                  <div className="text-3xl font-black text-rose-800 sm:text-4xl">
                    N5–N1
                  </div>
                  <div className="mt-2 text-sm font-bold text-stone-600">
                    JLPT levels
                  </div>
                </div>

                <div className="rounded-2xl bg-emerald-50 p-5">
                  <div className="text-3xl font-black text-emerald-800 sm:text-4xl">
                    {totalWords.toLocaleString()}
                  </div>
                  <div className="mt-2 text-sm font-bold text-stone-600">
                    Vocabulary words
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {features.map((feature) => (
                  <Link
                    key={feature.href}
                    href={feature.href}
                    className="group flex items-center gap-4 rounded-2xl border border-stone-200 p-4 transition hover:border-rose-300 hover:bg-rose-50/60"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-xl font-black text-rose-800">
                      {feature.icon}
                    </span>

                    <span className="min-w-0">
                      <span className="block font-black text-stone-900">
                        {feature.title}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-stone-500">
                        {feature.description}
                      </span>
                    </span>

                    <span className="ml-auto text-rose-700 transition group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <section className="mt-14 rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-sm sm:p-7">
            <div>
              <p className="text-sm font-black uppercase tracking-wider text-rose-700">
                Choose your level
              </p>
              <h2 className="mt-2 text-3xl font-black text-stone-950">
                Start your JLPT journey
              </h2>
              <p className="mt-2 text-stone-600">
                Select a level to open its kanji and vocabulary collection.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {jlptLevels.map((level) => (
                <Link
                  key={level}
                  href={`/learn?level=${level}`}
                  className={`group rounded-2xl border p-5 text-center transition hover:-translate-y-1 hover:shadow-md ${levelThemes[level].panel} ${levelThemes[level].hoverBorder}`}
                >
                  <div
                    className={`text-3xl font-black ${levelThemes[level].text}`}
                  >
                    {level}
                  </div>

                  <div
                    className={`mt-2 text-sm font-bold ${levelThemes[level].accentText}`}
                  >
                    {wordLevelCounts[level].toLocaleString()} vocabulary words
                  </div>

                  <div className="mt-4 text-xs font-black uppercase tracking-wide text-stone-500">
                    Start learning →
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>

      <footer className="border-t border-rose-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Kanji Sakura</p>
          <p>Learn Japanese one kanji at a time 🌸</p>
        </div>
      </footer>
    </main>
  );
}