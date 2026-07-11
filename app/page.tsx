import Link from "next/link";
import SiteHeader from "./components/SiteHeader";
import { jlptLevels } from "./data/kanjiData";
import { levelThemes } from "./data/levelThemes";
import { wordLevelCounts } from "./data/levelWords";

const features = [
  {
    title: "Kanji Flashcards",
    description: "Learn readings, meanings and vocabulary.",
    href: "/learn?level=N5",
    icon: "\u685c",
  },
  {
    title: "Kanji Words Bank",
    description: "Explore vocabulary from N5 to N1.",
    href: "/words",
    icon: "\u8a9e",
  },
  {
    title: "Input Practice",
    description: "Remember kanji by typing your answers.",
    href: "/practice?level=N5",
    icon: "\u7df4",
  },
];

export default function Home() {
  const totalWords = Object.values(wordLevelCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  return (
    <main className="min-h-screen bg-[#fffaf2] text-stone-950">
      <SiteHeader />

      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-rose-200/30 blur-3xl dark:bg-slate-500/20"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-amber-100/60 blur-3xl dark:bg-rose-200/10"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="inline-flex rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-black text-rose-700 shadow-sm dark:border-slate-600 dark:bg-slate-800 dark:text-rose-200">
                Sakura JLPT Kanji Study / N5-N1
              </p>

              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight text-stone-950 dark:text-slate-100 sm:text-5xl md:text-7xl">
                Learn kanji with
                <span className="block text-rose-800 dark:text-rose-300">
                  English and Myanmar.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-stone-600 dark:text-slate-300 sm:text-lg">
                Study JLPT kanji, Japanese readings and vocabulary with clear
                English and Myanmar meanings. Practice what you learn and test
                yourself with quizzes.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/learn?level=N5"
                  className="rounded-xl bg-rose-800 px-6 py-3.5 text-sm font-black text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-700 dark:bg-rose-500 dark:shadow-none dark:hover:bg-rose-400"
                >
                  Start with N5
                </Link>

                <Link
                  href="/search"
                  className="rounded-xl border border-rose-200 bg-white px-6 py-3.5 text-sm font-black text-stone-800 shadow-sm transition hover:bg-rose-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  Search Kanji
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-xl shadow-rose-100/70 dark:border-slate-700 dark:bg-slate-900/92 dark:shadow-slate-950/20 sm:p-7">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="rounded-2xl bg-rose-50 p-5 dark:bg-rose-950/40">
                  <div className="text-3xl font-black text-rose-800 dark:text-rose-200 sm:text-4xl">
                    N5-N1
                  </div>
                  <div className="mt-2 text-sm font-bold text-stone-600 dark:text-slate-300">
                    JLPT levels
                  </div>
                </div>

                <div className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950/35">
                  <div className="text-3xl font-black text-emerald-800 dark:text-emerald-200 sm:text-4xl">
                    {totalWords.toLocaleString()}
                  </div>
                  <div className="mt-2 text-sm font-bold text-stone-600 dark:text-slate-300">
                    Vocabulary words
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {features.map((feature) => (
                  <Link
                    key={feature.href}
                    href={feature.href}
                    className="group flex items-center gap-4 rounded-2xl border border-stone-200 p-4 transition hover:border-rose-300 hover:bg-rose-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-rose-300 dark:hover:bg-slate-800"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-xl font-black text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                      {feature.icon}
                    </span>

                    <span className="min-w-0">
                      <span className="block font-black text-stone-900 dark:text-slate-100">
                        {feature.title}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-stone-500 dark:text-slate-400">
                        {feature.description}
                      </span>
                    </span>

                    <span className="ml-auto text-rose-700 transition group-hover:translate-x-1 dark:text-rose-300">
                      &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <section className="mt-14 rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900/92 sm:p-7">
            <div>
              <p className="text-sm font-black uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Choose your level
              </p>
              <h2 className="mt-2 text-3xl font-black text-stone-950 dark:text-slate-100">
                Start your JLPT journey
              </h2>
              <p className="mt-2 text-stone-600 dark:text-slate-300">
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
                    Start learning &rarr;
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>

      <footer className="border-t border-rose-200 bg-white dark:border-slate-700 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-stone-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Kanji Sakura</p>
          <p>Learn Japanese one kanji at a time</p>
        </div>
      </footer>
    </main>
  );
}
