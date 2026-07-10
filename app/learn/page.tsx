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
  sourceChapter?: number;
  words: LevelWord[];
};

type ChapterGroup = {
  chapter: number;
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

function getKanjiWordGroups(words: LevelWord[]) {
  const groups = new Map<string, KanjiWordGroup>();

  for (const word of words) {
    const kanji = word.sourceKanji ?? word.word[0];

    if (!groups.has(kanji)) {
      groups.set(kanji, {
        kanji,
        sourceChapter: word.chapter,
        words: [],
      });
    }

    groups.get(kanji)?.words.push(word);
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
  const theme =
    selectedLevel === "ALL" ? levelThemes.N5 : levelThemes[selectedLevel];
  const wordItems = isWordLevel(selectedLevel)
    ? wordsByLevel[selectedLevel]
    : [];
  const chapterGroups = getChapterGroups(wordItems);
  const quizLevel = isWordLevel(selectedLevel) ? selectedLevel : "N5";

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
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
              ? "Select one level first. Then choose a chapter like a book."
              : "Choose one chapter. A clear chapter page will open."}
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
          <section className={`rounded-lg border p-5 shadow-sm ${theme.panel}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                  Table of contents
                </p>
                <h2 className={`mt-1 text-3xl font-black ${theme.text}`}>
                  {selectedLevel} Chapters
                </h2>
                <p className="mt-2 text-stone-600">
                  Chapter を選んで、今日の一歩を始めよう。
                </p>
              </div>
              <Link
                href="/learn"
                className={`rounded-lg border px-4 py-2 text-sm font-black ${theme.outlineButton}`}
              >
                Change Level
              </Link>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {chapterGroups.map((chapter) => (
                <Link
                  key={chapter.chapter}
                  href={`/learn/${selectedLevel.toLowerCase()}/chapter/${chapter.chapter}`}
                  className="group rounded-lg border border-stone-200 bg-white/88 p-4 text-stone-900 shadow-sm transition hover:-translate-y-1 hover:border-stone-400 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-black uppercase tracking-wide text-stone-500">
                        Chapter
                      </div>
                      <div className="mt-1 text-3xl font-black">
                        {chapter.chapter}
                      </div>
                    </div>
                    <span className={`rounded-md px-2 py-1 text-xs font-black ${theme.badge}`}>
                      Open
                    </span>
                  </div>
                  <div className="mt-4 border-t border-stone-200 pt-3">
                    <div className="text-sm font-black">
                      {chapter.wordCount} words
                    </div>
                    <div className="mt-1 text-xs font-bold text-stone-500">
                      {chapter.groups.length} kanji groups
                    </div>
                  </div>
                </Link>
              ))}
            </div>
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
