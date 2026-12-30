"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useBookmarks } from "../data/bookmarks";
import { useCollections } from "../data/collections";
import { useDays, useToday } from "../data/days";
import { useDifficult } from "../data/difficult";
import { findKanji, type KanjiEntry } from "../data/kanjiList";
import { kanjiOf } from "../data/lesson";
import { wordLevels } from "../data/levelWords";
import { useMistakes } from "../data/mistakes";
import { notebookItems, type NotebookData } from "../data/notebook";
import { useNotes } from "../data/notes";
import { useProgress } from "../data/progress";
import { skillState, useSkills } from "../data/skills";
import { studiedToday } from "../data/summary";
import Meaning from "./Meaning";
import { useText } from "./Text";
import WritingPad from "./WritingPad";

// What was written wrong last time comes first, what is strong comes last.
const order = ["weak", "none", "growing", "strong"];

// One kanji at a time. The question is its meaning and readings, so the shape
// has to come from memory.
function Queue({ find, data }: { find: () => string[]; data: NotebookData }) {
  const text = useText();
  // Fixed at the start: writing one well must not move the others.
  const [queue] = useState(() => {
    const rank = (kanji: string) => order.indexOf(skillState(data.skills[`kanji:${kanji}`], "writing"));
    return [...new Set(find())]
      .flatMap((letter) => findKanji(letter) ?? [])
      .sort((left, right) => rank(left.kanji) - rank(right.kanji));
  });
  const [index, setIndex] = useState(0);
  const item: KanjiEntry | undefined = queue[index];

  if (!item) {
    return (
      <section role="status" className="mt-4 rounded-3xl border border-rose-200 bg-white p-6 text-center">
        <p className="font-black leading-8">{text(queue.length ? "writeAllDone" : "writeEmpty")}</p>
        <div className="mt-4 grid gap-3">
          {queue.length ? (
            <button
              type="button"
              onClick={() => setIndex(0)}
              className="rounded-full bg-rose-700 px-6 py-4 font-black text-white"
            >
              {text("again")}
            </button>
          ) : null}
          <Link href="/review" className="rounded-full border border-rose-200 px-6 py-4 font-black">
            {text("reviewTitle")}
          </Link>
        </div>
      </section>
    );
  }

  const word = item.words[0];

  return (
    <>
      <p className="mt-1 text-sm font-black text-stone-600">
        {index + 1} / {queue.length}
      </p>
      <section aria-label={text("writeAsk")} className="mt-2 text-center">
        <p className="text-lg font-black leading-8">
          <Meaning of={[item.meaningMM, item.meaning]} />
        </p>
        <p lang="ja" className="font-bold leading-7 text-rose-700">
          {[item.onyomi, item.kunyomi].filter(Boolean).join("、")}
        </p>
        {word ? (
          <p lang="ja" className="text-sm font-bold leading-7 text-stone-600">
            {text("writeWord", { word: `${word.word.replaceAll(item.kanji, "＿")} (${word.reading})` })}
          </p>
        ) : null}
      </section>
      <div className="mt-3">
        <WritingPad key={index} kanji={item.kanji} onNext={() => setIndex(index + 1)} />
      </div>
      <p className="mt-3 text-center text-xs leading-6 text-stone-500">
        {text("writeCheck")}{" "}
        <a href="https://kanjivg.tagaini.net" className="underline">
          {text("strokeCredit")}
        </a>
      </p>
    </>
  );
}

export default function WritingPractice() {
  const params = useSearchParams();
  const today = useToday();
  const days = useDays();
  const data = {
    bookmarks: useBookmarks(),
    collections: useCollections(),
    difficult: useDifficult(),
    mistakes: useMistakes(),
    notes: useNotes(),
    progress: useProgress(),
    skills: useSkills(),
  };

  if (!today) {
    return <div className="min-h-96" />;
  }

  function find() {
    const list = params.get("list");
    const level = wordLevels.find((item) => item === params.get("level"));
    if (params.get("kanji")) {
      return [...params.get("kanji")!];
    }
    if (list === "mistakes") {
      // Kanji that were written wrong, then those of the words that went wrong.
      return notebookItems(list, data)
        .sort((left, right) => Number(right.startsWith("kanji:")) - Number(left.startsWith("kanji:")))
        .flatMap((item) => [...item.slice(item.indexOf(":") + 1)]);
    }
    if (list) {
      return notebookItems(list, data).flatMap((item) => [...item.slice(item.indexOf(":") + 1)]);
    }
    if (level) {
      return kanjiOf(level, Number(params.get("chapter")) || 1).map(({ kanji }) => kanji);
    }
    return studiedToday(days, today).kanji.map(({ kanji }) => kanji);
  }

  return <Queue key={params.toString()} find={find} data={data} />;
}
