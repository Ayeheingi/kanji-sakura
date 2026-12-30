import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterTitle from "@/app/components/ChapterTitle";
import StrokeOrder from "@/app/components/StrokeOrder";
import BookmarkButton from "@/app/components/BookmarkButton";
import Meaning, { MeaningIn } from "@/app/components/Meaning";
import ExploreButton from "@/app/components/ExploreButton";
import LearnedMark from "@/app/components/LearnedMark";
import RememberLevel from "@/app/components/RememberLevel";
import SiteHeader from "@/app/components/SiteHeader";
import ViewSwitch from "@/app/components/ViewSwitch";
import Text from "@/app/components/Text";
import { kanjiItem } from "@/app/data/itemKeys";
import { jlptLevels, type JLPTLevel } from "@/app/data/kanjiData";
import { chapterTitles } from "@/app/data/chapterTitles";
import { kanjiList } from "@/app/data/kanjiList";
import { levelThemes } from "@/app/data/levelThemes";
import { pageMetadata } from "@/app/data/site";
import {
  type LevelWord,
  wordLevels,
  wordsByLevel,
  type WordLevel,
} from "@/app/data/levelWords";

type Props = {
  params: Promise<{
    level: string;
    chapter: string;
  }>;
};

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
  groups: KanjiWordGroup[];
  wordCount: number;
};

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

function normalizeLevel(value: string): WordLevel | null {
  const level = value.toUpperCase();
  return wordLevels.includes(level as WordLevel) ? (level as WordLevel) : null;
}

export function generateStaticParams() {
  return jlptLevels.flatMap((level) => {
    const chapters = getChapterGroups(wordsByLevel[level]);

    return chapters.map((chapter) => ({
      level: level.toLowerCase(),
      chapter: String(chapter.chapter),
    }));
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level: levelParam, chapter: chapterParam } = await params;
  const level = normalizeLevel(levelParam);
  const chapter = Number(chapterParam);
  const kanji = kanjiList.filter((item) => item.level === level && item.chapter === chapter);
  if (!level || kanji.length === 0) return {};

  const title = chapterTitles[level]?.[chapter - 1];
  return pageMetadata(
    `/learn/${level.toLowerCase()}/chapter/${chapter}/`,
    `JLPT ${level} Kanji ${chapter}${title ? `: ${title.en}` : ""}`,
    `${kanji.map((item) => item.kanji).join(" ")} – JLPT ${level} kanji${title ? ` (${title.my})` : ""} with readings, words and English and Myanmar meanings.`,
  );
}

export default async function LearnChapterPage({ params }: Props) {
  const { level: levelParam, chapter: chapterParam } = await params;
  const level = normalizeLevel(levelParam);
  const chapterNumber = Number(chapterParam);

  if (!level || !Number.isFinite(chapterNumber)) {
    notFound();
  }

  const theme = levelThemes[level as JLPTLevel];
  const chapters = getChapterGroups(wordsByLevel[level]);
  const currentChapter = chapters.find(
    (chapter) => chapter.chapter === chapterNumber,
  );

  if (!currentChapter) {
    notFound();
  }

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={level} />
      <RememberLevel level={level} />
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <header className="py-8">
          <Link
            href={`/learn?level=${level}`}
            className={`inline-flex rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
          >
            <Text k="backToChapters" />
          </Link>
          <p className={`mt-5 text-sm font-black ${theme.accentText}`}>
            <Text k="kanjiBook" level={level} />
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            <Text k="chapterN" n={currentChapter.chapter} />
            <ChapterTitle level={level} chapter={currentChapter.chapter} className="mt-1 block text-2xl leading-normal text-rose-700 md:text-3xl" />
          </h1>
          <p className="mt-4 text-lg leading-8 text-stone-600">
            <Text k="nKanji" n={currentChapter.groups.length} /> /{" "}
            <Text k="nWords" n={currentChapter.wordCount} />
          </p>
          <div className="mt-5 max-w-2xl">
            <ViewSwitch view="book" level={level} chapter={currentChapter.chapter} />
            <Link
              href={`/chapter?level=${level}&chapter=${currentChapter.chapter}`}
              className="mt-3 inline-block rounded-full bg-rose-700 px-6 py-3 font-black text-white hover:bg-rose-800"
            >
              <Text k="chapterPractice" />
            </Link>
          </div>
        </header>

        <section className={`rounded-lg border p-5 ${theme.panel}`}>
          <div className="grid gap-4 lg:grid-cols-2">
            {currentChapter.groups.map((group) => (
              <article
                key={`${group.kanji}-${currentChapter.chapter}`}
                id={group.kanji}
                className={`scroll-mt-24 rounded-lg border border-rose-100 bg-white p-4 shadow-sm transition hover:border-stone-300 hover:bg-white ${theme.hoverBorder}`}
              >
                <div className="flex items-start gap-4">
                  <div className="shrink-0 text-center">
                    <ExploreButton
                      item={kanjiItem(group)}
                      className="flex h-20 w-20 items-center justify-center rounded-lg bg-rose-100 text-5xl font-black text-stone-950 hover:bg-rose-200"
                    >
                      {group.kanji}
                    </ExploreButton>
                    <BookmarkButton item={kanjiItem(group)} className="mt-2" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-2">
                      <span className={`rounded-md px-2 py-1 text-xs font-black ${theme.badge}`}>
                        {level}
                      </span>
                    </div>
                    <MeaningIn language="en">
                      <p className="mt-3 text-lg font-black text-stone-950">
                        {group.meaning}
                      </p>
                    </MeaningIn>
                    <MeaningIn language="my">
                      <p className="mt-1 font-semibold leading-7 text-stone-700">
                        {group.meaningMM}
                      </p>
                    </MeaningIn>
                    <div className="mt-3">
                      <StrokeOrder kanji={group.kanji} />
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 rounded-lg bg-stone-50 p-3 text-sm">
                  <div>
                    <span className="font-black text-stone-500"><Text k="on" />: </span>
                    <span className="font-bold text-stone-900">
                      {group.onyomi || <Text k="none" />}
                    </span>
                  </div>
                  <div>
                    <span className="font-black text-stone-500"><Text k="kun" />: </span>
                    <span className="font-bold text-stone-900">
                      {group.kunyomi || <Text k="none" />}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <h2 className="text-sm font-black text-stone-500">
                    <Text k="mainWords" />
                  </h2>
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
                            <LearnedMark word={word} />
                          </span>
                          <span className={`text-sm font-bold ${theme.accentText}`}>
                            {word.reading || "reading"}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-6 text-stone-600">
                          <Meaning of={word.meanings} />
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
