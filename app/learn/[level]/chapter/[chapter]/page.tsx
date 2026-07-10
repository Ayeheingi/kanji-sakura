import Link from "next/link";
import { notFound } from "next/navigation";
import { jlptLevels, type JLPTLevel } from "@/app/data/kanjiData";
import { levelThemes } from "@/app/data/levelThemes";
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
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
          <Link
            href={`/learn?level=${level}`}
            className={`rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
          >
            Back to Chapters
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/words/chapter?level=${level}&chapter=${currentChapter.chapter}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Words
            </Link>
            <Link
              href={`/quiz?mode=word-reading&level=${level}`}
              className={`rounded-lg px-3 py-2 text-sm font-bold transition ${theme.primaryButton}`}
            >
              Quiz
            </Link>
          </div>
        </nav>

        <header className="py-8">
          <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
            {level} kanji chapter
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            Chapter {currentChapter.chapter}
          </h1>
          <p className="mt-4 text-lg leading-8 text-stone-600">
            {currentChapter.groups.length} kanji groups and{" "}
            {currentChapter.wordCount} words.
          </p>
        </header>

        <section className={`rounded-lg border p-5 ${theme.panel}`}>
          <div className="grid gap-4 lg:grid-cols-2">
            {currentChapter.groups.map((group) => (
              <article
                key={`${group.kanji}-${currentChapter.chapter}`}
                className={`rounded-lg border border-white/80 bg-white/82 p-4 shadow-sm transition hover:border-stone-300 hover:bg-white ${theme.hoverBorder}`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-stone-950 font-serif text-5xl font-black text-white">
                    {group.kanji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-2">
                      <span className={`rounded-md px-2 py-1 text-xs font-black ${theme.badge}`}>
                        {level}
                      </span>
                      <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-black text-stone-600">
                        Chapter {currentChapter.chapter}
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
                  <h2 className="text-sm font-black uppercase tracking-wide text-stone-500">
                    Main Words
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
        </section>
      </div>
    </main>
  );
}
