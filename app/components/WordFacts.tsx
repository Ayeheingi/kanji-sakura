"use client";

import type { LevelWord } from "../data/levelWords";
import { useSentences } from "../data/sentences";
import { TapWord } from "./ExploreButton";
import Meaning, { MeaningIn } from "./Meaning";
import Speak from "./Speak";

// The full answer after a question: reading, meaning and a sentence.
export default function WordFacts({ word }: { word: LevelWord }) {
  const sentence = useSentences(word.level)?.[word.word];

  return (
    <div className="leading-7">
      <p>
        <TapWord word={word.word} className="text-2xl font-black text-stone-950" />{" "}
        <span className="font-bold text-rose-700">{word.reading}</span>{" "}
        <Speak say={word.reading} className="align-middle" />
      </p>
      <p className="text-stone-700">
        <Meaning of={word.meanings} />
      </p>
      {sentence ? (
        <div className="mt-2">
          <p lang="ja" className="font-bold text-stone-950">
            {sentence.ja}
          </p>
          <MeaningIn language="my">
            <p className="text-sm leading-7 text-stone-600">{sentence.my}</p>
          </MeaningIn>
          <MeaningIn language="en">
            <p className="text-sm leading-7 text-stone-600">{sentence.en}</p>
          </MeaningIn>
        </div>
      ) : null}
    </div>
  );
}
