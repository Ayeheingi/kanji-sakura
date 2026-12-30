"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { jlptLevels, type JLPTLevel } from "../data/kanjiData";
import ChapterTitle from "../components/ChapterTitle";
import { ContinueLesson } from "../components/FocusLesson";
import Icon from "../components/Icon";
import { usePreferences } from "../components/PreferencesProvider";
import RememberLevel from "../components/RememberLevel";
import SiteHeader from "../components/SiteHeader";
import { useText } from "../components/Text";
import { countLearned, useProgress } from "../data/progress";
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
  const text = useText();
  const { t } = usePreferences();
  const progress = useProgress();
  const searchParams = useSearchParams();
  const selectedLevel = getSelectedLevel(searchParams.get("level") ?? undefined);
  const theme =
    selectedLevel === "ALL" ? levelThemes.N5 : levelThemes[selectedLevel];
  const wordItems = isWordLevel(selectedLevel)
    ? wordsByLevel[selectedLevel]
    : [];
  const chapterGroups = getChapterGroups(wordItems);
  const headerLevel = isWordLevel(selectedLevel) ? selectedLevel : undefined;

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={headerLevel} />
      {headerLevel ? <RememberLevel level={headerLevel} /> : null}
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <header className="py-8">
          <p className={`text-sm font-black ${theme.accentText}`}>
            {text("studyBook")}
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {selectedLevel === "ALL"
              ? text("chooseStudyBook")
              : text("kanjiBook", { level: selectedLevel })}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
            {selectedLevel === "ALL"
              ? text("pickLevelFirst")
              : text("pickChapter")}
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
                  {text("nWords", { n: wordsByLevel[level].length })}
                </div>
                <p className="mt-4 text-sm leading-6 text-stone-600">
                  {text(`level${level}`)}
                </p>
                <div
                  className={`mt-5 rounded-lg px-3 py-2 text-center text-sm font-black ${levelThemes[level].primaryButton}`}
                >
                  {text("open")}
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <>
          <ContinueLesson level={selectedLevel} />
          <nav aria-label={text("waysToStudy")} className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { href: `/words?level=${selectedLevel}`, icon: "words" as const, label: t("words") },
              { href: `/practice?level=${selectedLevel}`, icon: "practice" as const, label: t("practice") },
              { href: `/quiz?mode=word-reading&level=${selectedLevel}`, icon: "quiz" as const, label: t("quiz") },
              { href: "/plan", icon: "plan" as const, label: text("planTitle") },
              { href: "/saved", icon: "bookmark" as const, label: text("notebookTitle") },
            ].map((item) => (
              <Link
                key={item.icon}
                href={item.href}
                className="flex min-h-14 items-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-2 font-black hover:bg-rose-50"
              >
                <Icon name={item.icon} className="h-6 w-6 shrink-0 text-rose-800" />
                {item.label}
              </Link>
            ))}
          </nav>
          <section className={`rounded-lg border p-5 shadow-sm ${theme.panel}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className={`mt-1 text-3xl font-black ${theme.text}`}>
                  {text("contents")}
                </h2>
              </div>
              <Link
                href="/learn"
                className={`rounded-lg border px-4 py-2 text-sm font-black ${theme.outlineButton}`}
              >
                {text("changeLevel")}
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
              {chapterGroups.map((chapter) => (
                <Link
                  key={chapter.chapter}
                  href={`/learn/${selectedLevel.toLowerCase()}/chapter/${chapter.chapter}`}
                  className="group rounded-lg border border-stone-200 bg-white p-4 text-stone-900 shadow-sm transition hover:-translate-y-1 hover:border-stone-400 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-stone-500">
                        {text("chapterN", { n: chapter.chapter })}
                      </div>
                      <ChapterTitle level={selectedLevel} chapter={chapter.chapter} className="mt-1 block font-bold leading-7 text-stone-700" />
                    </div>
                  </div>
                  <div className="mt-4 border-t border-stone-200 pt-3">
                    <div className="text-sm font-black">
                      {text("learnedShort", {
                        n: countLearned(progress, chapter.groups.flatMap((group) => group.words)),
                        total: chapter.wordCount,
                      })}
                    </div>
                    <progress
                      aria-hidden="true"
                      value={countLearned(progress, chapter.groups.flatMap((group) => group.words))}
                      max={chapter.wordCount}
                      className="sakura-progress mt-2 block h-2 w-full"
                    />
                    <div className="mt-1 text-xs font-bold text-stone-500">
                      {text("nKanji", { n: chapter.groups.length })}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
          </>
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
