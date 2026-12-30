"use client";

import Link from "next/link";
import { savedOf, useBookmarks } from "../data/bookmarks";
import { useToday } from "../data/days";
import { kanjiItem, wordItem } from "../data/itemKeys";
import { findKanji } from "../data/kanjiList";
import { lessonHref } from "../data/lesson";
import { allLevelWords } from "../data/levelWords";
import { clearExplored, useExplored } from "../data/explore";
import BookmarkButton from "./BookmarkButton";
import ExploreButton from "./ExploreButton";
import Meaning from "./Meaning";
import { useText } from "./Text";

const wordsByText = new Map(allLevelWords.map((word) => [word.word, word]));

export default function SavedList() {
  const text = useText();
  const bookmarks = useBookmarks();
  const ready = useToday() !== "";
  const kanji = savedOf(bookmarks, "kanji").flatMap((item) => findKanji(item) ?? []);
  const words = savedOf(bookmarks, "word").flatMap((item) => wordsByText.get(item) ?? []);

  if (!ready) {
    return <div className="min-h-96" />;
  }

  if (!kanji.length && !words.length) {
    return (
      <>
        <p className="mt-5 rounded-3xl border border-rose-200 bg-white p-5 leading-7 text-stone-700">
          {text("savedEmpty")}
        </p>
        <Explored />
      </>
    );
  }

  const row = "flex items-center gap-3 rounded-3xl border border-rose-200 bg-white p-4";

  return (
    <>
      {kanji.length ? (
        <section className="mt-6">
          <h2 className="text-xl font-black">{text("nKanji", { n: kanji.length })}</h2>
          <ul className="mt-3 grid gap-3">
            {kanji.map((item) => (
              <li key={item.kanji} className={row}>
                <Link href={lessonHref(item.level, item)} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="text-5xl font-black leading-tight">{item.kanji}</span>
                  <span className="min-w-0 leading-7 text-stone-700">
                    <Meaning of={[item.meaningMM, item.meaning]} />
                  </span>
                </Link>
                <BookmarkButton item={kanjiItem(item)} className="shrink-0" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {words.length ? (
        <section className="mt-6">
          <h2 className="text-xl font-black">{text("nWords", { n: words.length })}</h2>
          <ul className="mt-3 grid gap-3">
            {words.map((word) => (
              <li key={word.slug} className={row}>
                <Link href={`/words/${word.slug}`} className="min-w-0 flex-1">
                  <span className="text-2xl font-black">{word.word}</span>{" "}
                  <span className="font-bold text-rose-700">{word.reading}</span>
                  <span className="block leading-7 text-stone-700">
                    <Meaning of={word.meanings} />
                  </span>
                </Link>
                <BookmarkButton item={wordItem(word)} className="shrink-0" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Explored />
    </>
  );
}

// The way back to something seen while looking around.
function Explored() {
  const text = useText();
  const items = Object.keys(useExplored());

  return items.length ? (
    <details className="mt-6 rounded-3xl border border-rose-200 bg-white p-4">
      <summary className="min-h-11 cursor-pointer py-2 font-black leading-7">
        {text("exploredTitle")} ({items.length})
      </summary>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <ExploreButton
            key={item}
            item={item}
            className="min-h-11 rounded-full bg-rose-50 px-4 text-xl font-black hover:bg-rose-100"
          >
            {item.slice(item.indexOf(":") + 1)}
          </ExploreButton>
        ))}
      </div>
      <button
        type="button"
        onClick={clearExplored}
        className="mt-3 min-h-11 text-sm font-black text-rose-700 underline underline-offset-4"
      >
        {text("clearList")}
      </button>
    </details>
  ) : null;
}

export function SavedLink() {
  const text = useText();
  const count = Object.keys(useBookmarks()).length;

  return (
    <Link
      href="/saved"
      className="mt-4 flex min-h-14 items-center justify-between gap-3 rounded-3xl border border-rose-200 bg-white px-5 py-3 font-black hover:bg-rose-50"
    >
      {text("savedTitle")}
      <span className="rounded-lg bg-rose-100 px-3 py-1 text-rose-800">{count}</span>
    </Link>
  );
}
