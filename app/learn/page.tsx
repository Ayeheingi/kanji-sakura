"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { jlptLevels, levelDescriptions, type JLPTLevel } from "../data/kanjiData";
import { levelThemes } from "../data/levelThemes";
import {
  type LevelWord,
  wordLevels,
  wordsByLevel,
  type WordLevel,
} from "../data/levelWords";

type KanjiWordGroup = {
  kanji: string;
  meaning: string;
  meaningMM: string;
  onyomi: string;
  kunyomi: string;
  sourceChapter?: number;
  words: LevelWord[];
};

type ChapterGroup = {
  chapter: number;
  label: string;
  groups: KanjiWordGroup[];
  wordCount: number;
};

function getSelectedLevel(level?: string): JLPTLevel | "ALL" {
  if (level && jlptLevels.includes(level as JLPTLevel)) {
    return level as JLPTLevel;
  }

  return "ALL";
}

function isWordLevel(level: JLPTLevel | "ALL"): level is WordLevel {
  return wordLevels.includes(level as WordLevel);
}

function getSelectedChapter(chapter?: string) {
  if (!chapter) {
    return null;
  }

  const value = Number(chapter);
  return Number.isFinite(value) ? value : null;
}

function getKanjiWordGroups(words: LevelWord[]) {
  const groups = new Map<string, KanjiWordGroup>();

  for (const word of words) {
    const kanji = word.sourceKanji ?? word.word[0];

    if (!groups.has(kanji)) {
      groups.set(kanji, {
        kanji,
        meaning: word.sourceKanjiMeaning ?? "",
        meaningMM: word.sourceKanjiMeaningMM ?? "",
        onyomi: word.sourceKanjiOnyomi ?? "",
        kunyomi: word.sourceKanjiKunyomi ?? "",
        sourceChapter: word.chapter,
        words: [],
      });
    }

    const group = groups.get(kanji);

    if (group && group.words.length < 6) {
      group.words.push(word);
    }
  }

  return Array.from(groups.values());
}

function getChapterGroups(words: LevelWord[]): ChapterGroup[] {
  const kanjiGroups = getKanjiWordGroups(words);
  const hasOriginalChapters = kanjiGroups.some((group) => group.sourceChapter);
  const chapterGroups = new Map<number, ChapterGroup>();

  kanjiGroups.forEach((group, index) => {
    const chapter = hasOriginalChapters
      ? group.sourceChapter ?? 1
      : Math.floor(index / 20) + 1;

    if (!chapterGroups.has(chapter)) {
      chapterGroups.set(chapter, {
        chapter,
        label: `Chapter ${chapter}`,
        groups: [],
        wordCount: 0,
      });
    }

    const chapterGroup = chapterGroups.get(chapter);
    if (chapterGroup) {
      chapterGroup.groups.push(group);
      chapterGroup.wordCount += group.words.length;
    }
  });

  return Array.from(chapterGroups.values()).sort(
    (left, right) => left.chapter - right.chapter,
  );
}

function LearnContent() {
  const searchParams = useSearchParams();
  const selectedLevel = getSelectedLevel(searchParams.get("level") ?? undefined);
  const selectedChapter = getSelectedChapter(
    searchParams.get("chapter") ?? undefined,
  );
  const theme =
    selectedLevel === "ALL" ? levelThemes.N5 : levelThemes[selectedLevel];
  const wordItems = isWordLevel(selectedLevel)
    ? wordsByLevel[selectedLevel]
    : [];
  const chapterGroups = getChapterGroups(wordItems);
  const currentChapter =
    selectedChapter === null
      ? null
      : chapterGroups.find((chapter) => chapter.chapter === selectedChapter) ??
        null;
  const quizLevel = isWordLevel(selectedLevel) ? selectedLevel : "N5";

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto max-w-7xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
          <Link href="/" className="text-lg font-black text-stone-950">
            Kanji Sakura
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Home
            </Link>
            <Link
              href={isWordLevel(selectedLevel) ? `/words?level=${selectedLevel}` : "/words"}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Words
            </Link>
            <Link
              href={`/practice?level=${quizLevel}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Practice
            </Link>
            <Link
              href={`/quiz?mode=word-reading&level=${quizLevel}`}
              className={`rounded-lg px-3 py-2 text-sm font-bold transition ${theme.primaryButton}`}
            >
              Quiz
            </Link>
          </div>
        </nav>

        <header className="py-8">
          <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
            Study book
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {selectedLevel === "ALL"
              ? "Choose your JLPT book"
              : `${selectedLevel} Kanji Book`}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
            {selectedLevel === "ALL"
              ? "Select one level first. After that, choose one chapter from the table of contents."
              : "Choose a chapter from the table of contents. Only the selected chapter will open."}
          </p>
        </header>

        {selectedLevel === "ALL" ? (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {jlptLevels.map((level) => (
              <Link
                key={level}
                href={`/learn?level=${level}`}
                className={`rounded-lg border p-5 transition hover:-translate-y-1 hover:shadow-md ${levelThemes[level].panel} ${levelThemes[level].hoverBorder}`}
              >
                <div className={`text-4xl font-black ${levelThemes[level].text}`}>
                  {level}
                </div>
                <div className={`mt-2 text-sm font-bold ${levelThemes[level].accentText}`}>
                  {wordsByLevel[level].length} words
                </div>
                <p className="mt-4 text-sm leading-6 text-stone-600">
                  {levelDescriptions[level]}
                </p>
                <div
                  className={`mt-5 rounded-lg px-3 py-2 text-center text-sm font-black ${levelThemes[level].primaryButton}`}
                >
                  Open Book
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className={`h-fit rounded-lg border p-4 ${theme.panel}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                    Contents
                  </p>
                  <h2 className={`text-2xl font-black ${theme.text}`}>
                    {selectedLevel}
                  </h2>
                </div>
                <Link
                  href="/learn"
                  className={`rounded-lg border px-3 py-2 text-xs font-black ${theme.outlineButton}`}
                >
                  Change
                </Link>
              </div>

              <div className="mt-4 grid gap-2">
                {chapterGroups.map((chapter) => (
                  <Link
                    key={chapter.chapter}
                    href={`/learn?level=${selectedLevel}&chapter=${chapter.chapter}`}
                    className={`rounded-lg border px-4 py-3 transition ${
                      selectedChapter === chapter.chapter
                        ? theme.primaryButton
                        : "border-stone-200 bg-white/85 text-stone-800 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-black">{chapter.label}</span>
                      <span className="text-xs font-bold opacity-80">
                        {chapter.wordCount} words
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold opacity-75">
                      {chapter.groups.length} kanji groups
                    </div>
                  </Link>
                ))}
              </div>
            </aside>

            <section className={`rounded-lg border p-5 ${theme.panel}`}>
              {currentChapter ? (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-200/80 pb-4">
                    <div>
                      <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                        {selectedLevel} selected chapter
                      </p>
                      <h2 className={`mt-1 text-3xl font-black ${theme.text}`}>
                        {currentChapter.label}
                      </h2>
                      <p className="mt-2 text-stone-600">
                        {currentChapter.wordCount} words in this chapter.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/words?level=${selectedLevel}`}
                        className={`rounded-lg border px-4 py-2 text-sm font-black ${theme.outlineButton}`}
                      >
                        Word Bank
                      </Link>
                      <Link
                        href={`/quiz?mode=word-reading&level=${selectedLevel}`}
                        className={`rounded-lg px-4 py-2 text-sm font-black ${theme.primaryButton}`}
                      >
                        Quiz
                      </Link>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 xl:grid-cols-2">
                    {currentChapter.groups.map((group) => (
                      <article
                        key={`${group.kanji}-${currentChapter.chapter}`}
                        className={`rounded-lg border border-white/80 bg-white/78 p-4 shadow-sm ${theme.hoverBorder}`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-stone-950 font-serif text-5xl font-black text-white">
                            {group.kanji}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap gap-2">
                              <span className={`rounded-md px-2 py-1 text-xs font-black ${theme.badge}`}>
                                {selectedLevel}
                              </span>
                              <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-black text-stone-600">
                                {currentChapter.label}
                              </span>
                            </div>
                            <p className="mt-3 text-lg font-black text-stone-950">
                              {group.meaning || "Kanji words"}
                            </p>
                            {group.meaningMM ? (
                              <p className="mt-1 font-semibold leading-7 text-stone-700">
                                {group.meaningMM}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="mt-4 grid gap-2 rounded-lg bg-stone-50 p-3 text-sm">
                          <div>
                            <span className="font-black text-stone-500">On: </span>
                            <span className="font-bold text-stone-900">
                              {group.onyomi || "none"}
                            </span>
                          </div>
                          <div>
                            <span className="font-black text-stone-500">Kun: </span>
                            <span className="font-bold text-stone-900">
                              {group.kunyomi || "none"}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4">
                          <h3 className="text-sm font-black uppercase tracking-wide text-stone-500">
                            Main Words
                          </h3>
                          <div className="mt-2 grid gap-2">
                            {group.words.map((word) => (
                              <Link
                                key={word.slug}
                                href={`/words/${word.slug}`}
                                className="rounded-lg border border-stone-200 bg-white px-3 py-2 transition hover:border-stone-400"
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <span className="text-lg font-black text-stone-950">
                                    {word.word}
                                  </span>
                                  <span className={`text-sm font-bold ${theme.accentText}`}>
                                    {word.reading || "reading"}
                                  </span>
                                </div>
                                <p className="mt-1 text-sm leading-6 text-stone-600">
                                  {word.meaning}
                                </p>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex min-h-[420px] items-center justify-center text-center">
                  <div className="max-w-xl">
                    <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                      日本のことわざ
                    </p>
                    <h2 className={`mt-2 text-4xl font-black ${theme.text}`}>
                      継続は力なり
                    </h2>
                    <p className="mt-4 text-lg leading-8 text-stone-600">
                      Chapter を選んで、今日の一歩を始めよう。
                    </p>
                  </div>
                </div>
              )}
            </section>
          </section>
        )}
      </div>
    </main>
  );
}

export default function LearnPage() {
  return (
    <Suspense>
      <LearnContent />
    </Suspense>
  );
}
