"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { explore, exploreBackTo, useTrail } from "../data/explore";
import { kanjiItem, wordItem } from "../data/itemKeys";
import { findKanji, kanjiHref, type KanjiEntry } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { allLevelWords, type LevelWord } from "../data/levelWords";
import BookmarkButton from "./BookmarkButton";
import { TapWord } from "./ExploreButton";
import Meaning, { MeaningIn } from "./Meaning";
import ListMenu from "./ListMenu";
import NoteEditor from "./NoteEditor";
import Relations, { SameSoundWords } from "./Relations";
import SkillMarks from "./SkillMarks";
import StrokeOrder from "./StrokeOrder";
import { useText } from "./Text";
import UndoNote from "./UndoNote";
import WordFacts from "./WordFacts";

const wordsByText = new Map(allLevelWords.map((word) => [word.word, word]));
const nameOf = (item: string) => item.slice(item.indexOf(":") + 1);

// After this many steps the panel once offers the way back. It never insists.
const MANY = 8;

function KanjiDetail({ item }: { item: KanjiEntry }) {
  const text = useText();
  const related = allLevelWords.filter(
    (word) => word.word.includes(item.kanji) && !item.words.includes(word),
  );

  return (
    <>
      <div className="flex items-start gap-4">
        <h2 className="text-8xl font-black leading-tight text-stone-950">{item.kanji}</h2>
        <div className="min-w-0 flex-1 pt-3">
          <span className={`rounded-md px-2 py-1 text-xs font-black ${levelThemes[item.level].badge}`}>
            {item.level}
          </span>
          <MeaningIn language="my">
            <p className="mt-2 text-xl font-black leading-9 text-stone-950">{item.meaningMM}</p>
          </MeaningIn>
          <MeaningIn language="en">
            <p className="font-bold leading-7 text-stone-600">{item.meaning}</p>
          </MeaningIn>
        </div>
        <BookmarkButton found item={kanjiItem(item)} className="shrink-0" />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        {(["on", "kun"] as const).map((kind) => (
          <div key={kind} className="rounded-2xl bg-rose-50 p-3">
            <dt className="font-black leading-6 text-stone-500">{text(kind)}</dt>
            <dd className="font-bold leading-7 text-stone-950">
              {(kind === "on" ? item.onyomi : item.kunyomi) || text("none")}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-3">
        <StrokeOrder kanji={item.kanji} />
      </div>
      <div className="mt-4 grid gap-3">
        <NoteEditor item={kanjiItem(item)} />
        <ListMenu item={kanjiItem(item)} />
        <SkillMarks item={kanjiItem(item)} />
      </div>
      <h3 className="mt-5 font-black leading-7 text-stone-950">{text("mainWords")}</h3>
      <ul className="mt-2 grid gap-2">
        {[...item.words, ...related.slice(0, 3)].map((word) => (
          <li key={word.slug} className="rounded-2xl border border-rose-200 p-3 leading-7">
            <TapWord word={word.word} className="text-2xl font-black text-stone-950" />{" "}
            <span className="font-bold text-rose-700">{word.reading}</span>
            <span className="block text-sm leading-7 text-stone-700">
              <Meaning of={word.meanings} />
            </span>
            <button
              type="button"
              onClick={() => explore(wordItem(word))}
              className="min-h-11 text-sm font-black text-rose-700 underline underline-offset-4"
            >
              {text("wordDetail")}
            </button>
          </li>
        ))}
      </ul>
      <h3 className="mb-2 mt-5 font-black leading-7 text-stone-950">{text("relatedKanji")}</h3>
      <Relations item={item} />
      <Link
        href={kanjiHref(item)}
        className="mt-4 inline-block py-3 text-sm font-black text-rose-700 underline underline-offset-4"
      >
        {text("openInBook")}
      </Link>
    </>
  );
}

function WordPanel({ word }: { word: LevelWord }) {
  const text = useText();
  const kanji = Array.from(new Set(word.word)).flatMap((letter) => findKanji(letter) ?? []);

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="sr-only">{word.word}</h2>
          <WordFacts word={word} />
        </div>
        <BookmarkButton found item={wordItem(word)} className="shrink-0" />
      </div>
      <div className="mt-4 grid gap-3">
        <NoteEditor item={wordItem(word)} />
        <ListMenu item={wordItem(word)} />
        <SkillMarks item={wordItem(word)} />
      </div>
      <h3 className="mt-5 font-black leading-7 text-stone-950">{text("kanjiInWord")}</h3>
      <ul className="mt-2 grid gap-2">
        {kanji.map((item) => (
          <li key={item.kanji}>
            <button
              type="button"
              onClick={() => explore(kanjiItem(item))}
              className="flex w-full items-center gap-3 rounded-2xl bg-rose-50 p-3 text-left hover:bg-rose-100"
            >
              <span className="text-4xl font-black leading-tight text-stone-950">{item.kanji}</span>
              <span className="min-w-0 text-sm font-bold leading-7 text-stone-700">
                <Meaning of={[item.meaningMM, item.meaning]} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <SameSoundWords word={word} />
      </div>
      <Link
        href={`/words/${word.slug}`}
        className="mt-4 inline-block py-3 text-sm font-black text-rose-700 underline underline-offset-4"
      >
        {text("openWordPage")}
      </Link>
    </>
  );
}

function Panel({ trail }: { trail: string[] }) {
  const text = useText();
  const inLesson = usePathname().startsWith("/study");
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const crumbs = useRef<HTMLOListElement>(null);
  const [quiet, setQuiet] = useState(false);
  const item = trail[trail.length - 1];
  const kanji = item.startsWith("kanji:") ? findKanji(nameOf(item)) : undefined;
  const word = item.startsWith("word:") ? wordsByText.get(nameOf(item)) : undefined;

  // Before the panel leaves the page, so the focus can still go back.
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    crumbs.current?.scrollTo({ left: crumbs.current.scrollWidth });
  }, [item]);

  const leave = (
    <button
      type="button"
      onClick={() => exploreBackTo(0)}
      className="min-h-12 w-full rounded-full bg-rose-700 px-5 py-3 font-black text-white hover:bg-rose-800"
    >
      {text(inLesson ? "returnToLesson" : "close")}
    </button>
  );

  return (
    <dialog
      ref={dialog}
      aria-label={text("exploreTitle")}
      onCancel={(event) => {
        if (event.target === event.currentTarget) {
          event.preventDefault();
          exploreBackTo(0);
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          exploreBackTo(0);
        }
      }}
      className="mx-0 mb-0 mt-auto h-[88dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-3xl bg-white p-0 text-stone-950 backdrop:bg-black/40 md:my-0 md:ml-auto md:h-dvh md:w-[28rem] md:rounded-none"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-2 border-b border-rose-100 p-2">
          <button
            type="button"
            aria-label={text("back")}
            onClick={() => exploreBackTo(trail.length - 1)}
            className="min-h-11 min-w-11 shrink-0 rounded-full bg-rose-50 text-xl font-black text-rose-800"
          >
            ←
          </button>
          <nav aria-label={text("explorePath")} className="min-w-0 flex-1">
            <ol ref={crumbs} className="flex items-center gap-1 overflow-x-auto">
              {trail.map((step, index) => (
                <li key={index} className="flex shrink-0 items-center gap-1">
                  {index ? <span aria-hidden="true" className="text-stone-400">›</span> : null}
                  <button
                    type="button"
                    aria-current={index === trail.length - 1 ? "step" : undefined}
                    onClick={() => exploreBackTo(index + 1)}
                    className="min-h-11 min-w-9 rounded-lg px-2 font-black aria-[current]:bg-rose-100 aria-[current]:text-rose-800"
                  >
                    {nameOf(step)}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </header>
        <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          <p className="mb-2 text-sm leading-7 text-stone-600">{text("exploreNote")}</p>
          <div key={item}>
            {kanji ? <KanjiDetail item={kanji} /> : word ? <WordPanel word={word} /> : (
              <p className="leading-7">{text("noResult")}</p>
            )}
          </div>
        </div>
        <footer className="border-t border-rose-100 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {trail.length >= MANY && !quiet ? (
            <div role="status" className="mb-3 flex items-center justify-between gap-3 text-sm leading-7 text-stone-700">
              {text("manyExplored", { n: trail.length })}
              <button
                type="button"
                onClick={() => setQuiet(true)}
                className="min-h-11 shrink-0 rounded-full bg-rose-100 px-4 font-black text-rose-800"
              >
                {text("keepExploring")}
              </button>
            </div>
          ) : null}
          {leave}
        </footer>
      </div>
      <UndoNote inPanel />
    </dialog>
  );
}

export default function ExplorePanel() {
  const trail = useTrail();
  return trail.length ? <Panel trail={trail} /> : null;
}
