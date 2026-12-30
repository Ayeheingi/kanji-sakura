import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookmarkButton from "@/app/components/BookmarkButton";
import Meaning, { MeaningIn } from "@/app/components/Meaning";
import ListMenu from "@/app/components/ListMenu";
import NoteEditor from "@/app/components/NoteEditor";
import SkillMarks from "@/app/components/SkillMarks";
import ReportButton from "@/app/components/ReportButton";
import WordStateMark from "@/app/components/WordStateMark";
import ExploreButton from "@/app/components/ExploreButton";
import { SameSoundWords } from "@/app/components/Relations";
import LearnedButton from "@/app/components/LearnedButton";
import StrokeOrder from "@/app/components/StrokeOrder";
import Speak from "@/app/components/Speak";
import SiteHeader from "@/app/components/SiteHeader";
import ChapterTitle from "@/app/components/ChapterTitle";
import Text from "@/app/components/Text";
import { wordItem } from "@/app/data/itemKeys";
import { findKanji } from "@/app/data/kanjiList";
import { levelThemes } from "@/app/data/levelThemes";
import { pageMetadata } from "@/app/data/site";
import { allLevelWords, findLevelWord, wordsByLevel } from "@/app/data/levelWords";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export function generateStaticParams() {
  return allLevelWords.map((item) => ({
    id: item.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const word = findLevelWord((await params).id);
  if (!word) return {};

  return pageMetadata(
    `/words/${word.slug}/`,
    `${word.word} (${word.reading}) – JLPT ${word.level}`,
    `${word.word} (${word.reading}): ${word.meaning}. JLPT ${word.level} word with stroke order, English and Myanmar meanings.`,
  );
}

export default async function WordDetailPage({ params }: Props) {
  const { id } = await params;
  const word = findLevelWord(id);

  if (!word) {
    notFound();
  }

  const levelWords = wordsByLevel[word.level];
  const theme = levelThemes[word.level];
  const wordIndex = levelWords.findIndex((item) => item.slug === word.slug);
  const previous = levelWords[wordIndex - 1];
  const next = levelWords[wordIndex + 1];
  const kanjiCharacters = Array.from(new Set(Array.from(word.word))).filter(
    (character) => /[\u4e00-\u9fff]/.test(character),
  );
  const relatedWords = levelWords
    .filter(
      (item) =>
        item.slug !== word.slug &&
        kanjiCharacters.some((character) => item.word.includes(character)),
    )
    .slice(0, 8);

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={word.level} />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/words?level=${word.level}`}
            className={`rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
          >
            <Text k="backToWords" />
          </Link>
        </div>

        <section className={`mt-8 rounded-lg border p-6 ${theme.panel}`}>
          <div className="grid gap-6 md:grid-cols-[260px_1fr]">
            <div className={`flex min-h-56 items-center justify-center rounded-lg p-5 text-center text-6xl font-black leading-tight ${theme.soft}`}>
              {word.word}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2.5 py-1 text-sm font-bold ${theme.badge}`}>
                  {word.level}
                </span>
                <ChapterTitle
                  level={word.level}
                  chapter={word.chapter ?? 1}
                  className="text-sm font-bold text-stone-500"
                />
              </div>

              <h1 className={`mt-4 text-4xl font-black ${theme.text}`}>
                {word.reading} <Speak say={word.reading} className="align-middle" />
              </h1>
              <p className="mt-3 text-lg leading-8 text-stone-700">
                <Meaning of={word.meanings} />
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <LearnedButton word={word} label />
                <BookmarkButton item={wordItem(word)} label />
                <WordStateMark word={word} />
              </div>
              <div className="mt-3 grid gap-3">
                <NoteEditor item={wordItem(word)} />
                <ListMenu item={wordItem(word)} />
                <SkillMarks item={wordItem(word)} />
              </div>
              <div className="mt-3">
                <ReportButton item={wordItem(word)} />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6">
          <h2 className={`text-xl font-black ${theme.text}`}><Text k="kanjiInWord" /></h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {kanjiCharacters.map((character) => {
              const entry = findKanji(character);

              if (!entry) {
                return (
                  <div
                    key={character}
                    className={`rounded-lg border p-4 ${theme.panel}`}
                  >
                    <div className="text-5xl font-black text-stone-950">
                      {character}
                    </div>
                  </div>
                );
              }

              return (
                <div key={character}>
                <ExploreButton
                  item={`kanji:${character}`}
                  className={`block w-full text-left rounded-lg border p-4 transition hover:shadow-md ${theme.panel} ${theme.hoverBorder}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-5xl font-black text-stone-950">
                      {character}
                    </div>
                    <span className={`rounded-md px-2 py-1 text-xs font-black ${levelThemes[entry.level].badge}`}>
                      {entry.level}
                    </span>
                  </div>
                  <MeaningIn language="en">
                    <div className="mt-3 text-lg font-bold text-stone-950">
                      {entry.meaning}
                    </div>
                  </MeaningIn>
                  <MeaningIn language="my">
                    <div className="mt-1 font-semibold leading-7 text-stone-700">
                      {entry.meaningMM}
                    </div>
                  </MeaningIn>
                  <div className="mt-2 text-sm font-bold leading-6 text-stone-600">
                    <Text k="on" />: {entry.onyomi || <Text k="none" />}
                    <br />
                    <Text k="kun" />: {entry.kunyomi || <Text k="none" />}
                  </div>
                </ExploreButton>
                <div className="mt-2">
                  <StrokeOrder kanji={character} />
                </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-6">
          <SameSoundWords word={word} />
        </div>

        {relatedWords.length ? (
          <section className="mt-6">
            <h2 className={`text-xl font-black ${theme.text}`}><Text k="relatedWords" /></h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {relatedWords.map((item) => (
                <Link
                  key={item.id}
                  href={`/words/${item.slug}`}
                  className={`rounded-lg border p-4 transition hover:shadow-md ${theme.panel} ${theme.hoverBorder}`}
                >
                  <div className="text-2xl font-black text-stone-950">
                    {item.word}
                  </div>
                  <div className={`mt-1 font-semibold ${theme.accentText}`}>
                    {item.reading}
                  </div>
                  <div className="mt-2 line-clamp-2 text-sm text-stone-600">
                    <Meaning of={item.meanings} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-5 flex flex-wrap justify-between gap-3">
          {previous ? (
            <Link
              href={`/words/${previous.slug}`}
              className={`rounded-lg border px-4 py-3 font-bold transition ${theme.outlineButton}`}
            >
              <Text k="previous" />
            </Link>
          ) : (
            <span />
          )}

          {next ? (
            <Link
              href={`/words/${next.slug}`}
              className={`rounded-lg border px-4 py-3 font-bold transition ${theme.outlineButton}`}
            >
              <Text k="next" />
            </Link>
          ) : null}
        </section>
      </div>
    </main>
  );
}
