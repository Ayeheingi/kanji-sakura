"use client";

import { useState, type ReactNode } from "react";
import { findKanji, type KanjiEntry } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import type { LevelWord } from "../data/levelWords";
import {
  differenceOf,
  familiesOf,
  noteFor,
  partsOf,
  radicalOf,
  sameRadical,
  sameReadings,
  sameSoundWords,
  sharedOn,
  similarTo,
  type Place,
} from "../data/relations";
import type { UiKey } from "../data/uiText";
import ExploreButton from "./ExploreButton";
import KanjiPicture from "./KanjiPicture";
import Meaning, { MeaningIn } from "./Meaning";
import { usePreferences } from "./PreferencesProvider";
import { useText } from "./Text";

const places: Record<Place, UiKey> = {
  l: "placeLeft",
  r: "placeRight",
  t: "placeTop",
  b: "placeBottom",
  a: "placeOver",
  n: "placeUnder",
  k: "placeAround",
};

// A closed section. Its contents are only worked out when it is opened.
function Section({ title, children }: { title: string; children: () => ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <details
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="rounded-2xl border border-rose-200 bg-white"
    >
      <summary className="min-h-12 cursor-pointer px-4 py-3 font-black leading-7 text-stone-950">
        {title}
      </summary>
      {open ? <div className="grid gap-4 px-4 pb-4">{children()}</div> : null}
    </details>
  );
}

// The first few, and all of them when asked for.
function Few<T>({ items, first = 4, children }: { items: T[]; first?: number; children: (item: T) => ReactNode }) {
  const text = useText();
  const [all, setAll] = useState(false);

  return (
    <>
      <ul className="grid gap-2">{(all ? items : items.slice(0, first)).map(children)}</ul>
      {!all && items.length > first ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="mt-2 min-h-11 rounded-full bg-rose-100 px-5 text-sm font-black text-rose-800"
        >
          {text("viewAll", { n: items.length })}
        </button>
      ) : null}
    </>
  );
}

function KanjiRow({ item, mark }: { item: KanjiEntry; mark?: string[] }) {
  const text = useText();

  return (
    <li>
      <ExploreButton
        item={`kanji:${item.kanji}`}
        className="flex w-full items-center gap-3 rounded-2xl bg-rose-50 p-3 text-left hover:bg-rose-100"
      >
        <span className="text-4xl font-black leading-tight text-stone-950">{item.kanji}</span>
        <span className="min-w-0 flex-1 text-sm leading-6 text-stone-700">
          <span className="block font-bold">
            <Meaning of={[item.meaningMM, item.meaning]} />
          </span>
          <span className="block text-rose-700">
            {[item.onyomi, item.kunyomi].filter(Boolean).join(" / ")}
          </span>
          {mark?.length ? (
            <span className="block font-bold">✓ {text("sameReading", { reading: mark.join("、") })}</span>
          ) : null}
        </span>
        <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-black ${levelThemes[item.level].badge}`}>
          {item.level}
        </span>
      </ExploreButton>
    </li>
  );
}

function SimilarPair({ item, other }: { item: KanjiEntry; other: KanjiEntry }) {
  const text = useText();
  const { language } = usePreferences();
  const difference = differenceOf(item.kanji, other.kanji);
  const note = noteFor(item.kanji, other.kanji);
  const named = (parts: { shape: string }[]) => parts.every(({ shape }) => shape !== "・");
  const sides = [
    [item, difference?.own ?? []],
    [other, difference?.other ?? []],
  ] as const;

  return (
    <li className="rounded-2xl bg-rose-50 p-3">
      <div className="grid grid-cols-2 gap-2 text-center">
        {sides.map(([side, parts]) => {
          const facts = (
            <>
              <span className="flex justify-center">
                <KanjiPicture kanji={side.kanji} marked={parts.flatMap(({ strokes }) => strokes)} />
              </span>
              <span className="mt-1 block text-sm font-bold leading-6 text-stone-950">
                <Meaning of={[side.meaningMM, side.meaning]} />
              </span>
              <span className="block text-sm leading-6 text-rose-700">
                {[side.onyomi, side.kunyomi].filter(Boolean).join(" / ")}
              </span>
              <span className="block text-sm leading-6 text-stone-700">
                {side.words[0].word}（{side.words[0].reading}）
              </span>
            </>
          );
          return side === item ? (
            <div key={side.kanji} className="min-w-0 p-1">{facts}</div>
          ) : (
            <ExploreButton
              key={side.kanji}
              item={`kanji:${side.kanji}`}
              className="min-w-0 rounded-xl bg-white p-1 hover:bg-rose-100"
            >
              {facts}
            </ExploreButton>
          );
        })}
      </div>
      {note ? (
        <p className="mt-2 text-sm leading-7 text-stone-700">{note[language]}</p>
      ) : difference && named(difference.own) && named(difference.other) ? (
        <p className="mt-2 text-sm leading-7 text-stone-700">
          {text("differentPart", {
            own: difference.own.map(({ shape }) => shape).join("・"),
            other: difference.other.map(({ shape }) => shape).join("・"),
          })}
        </p>
      ) : null}
    </li>
  );
}

function PartsSection({ item }: { item: KanjiEntry }) {
  const text = useText();
  const radical = radicalOf(item.kanji)!;
  const parts = partsOf(item.kanji);
  const others = sameRadical(item);

  return (
    <>
      {parts.length ? (
        <ul className="grid grid-cols-2 gap-2 text-center sm:grid-cols-3">
          {parts.map((part, index) => {
            const known = findKanji(part.shape);
            return (
              <li key={index} className="rounded-2xl bg-rose-50 p-3 text-sm leading-6 text-stone-700">
                <span className="flex justify-center">
                  <KanjiPicture kanji={item.kanji} marked={part.strokes} />
                </span>
                <span className="mt-1 block font-black text-stone-950">
                  {part.shape === radical.shape
                    ? `${part.shape} ${text("radical")}`
                    : part.sound
                      ? `${part.shape} ${text("soundPart")}`
                      : text("otherPart")}
                </span>
                {part.sound ? <span className="block">{text("sameReading", { reading: part.sound })}</span> : null}
                {known && known !== item ? (
                  <ExploreButton
                    item={`kanji:${part.shape}`}
                    className="mt-1 min-h-11 rounded-full bg-white px-4 font-black text-rose-800"
                  >
                    {text("lookAt", { kanji: part.shape })}
                  </ExploreButton>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="leading-7 text-stone-700">{text("noParts")}</p>
      )}
      <div>
        <h4 className="font-black leading-7 text-stone-950">
          {text("radical")}: {radical.shape}（{radical.name}）
        </h4>
        <p className="leading-7 text-stone-700">
          <MeaningIn language="my">{radical.my}. </MeaningIn>
          <MeaningIn language="en">{radical.en}. </MeaningIn>
          {radical.place ? text(places[radical.place]) : null}
        </p>
        <p className="mt-1 text-sm leading-7 text-stone-600">{text("radicalNote")}</p>
      </div>
      {others.length ? (
        <div>
          <h4 className="mb-2 font-black leading-7 text-stone-950">{text("sameRadical")}</h4>
          <Few key={item.kanji} items={others}>
            {(other) => <KanjiRow key={other.kanji} item={other} />}
          </Few>
        </div>
      ) : null}
      <DataCredit />
    </>
  );
}

export function DataCredit() {
  const text = useText();

  return (
    <p className="text-xs leading-6 text-stone-500">
      {text("dataFrom")}{" "}
      {[
        ["KanjiVG (CC BY-SA 3.0)", "https://kanjivg.tagaini.net"],
        ["KANJIDIC2, EDRDG (CC BY-SA 4.0)", "https://www.edrdg.org/edrdg/licence.html"],
        ["Kanji alive (CC BY 4.0)", "https://kanjialive.com"],
      ].map(([name, href], index) => (
        <span key={name}>
          {index ? ", " : ""}
          <a href={href} className="underline">{name}</a>
        </span>
      ))}
    </p>
  );
}

function WordRow({ word }: { word: LevelWord }) {
  return (
    <li>
      <ExploreButton
        item={`word:${word.word}`}
        className="block w-full rounded-2xl bg-rose-50 p-3 text-left leading-7 hover:bg-rose-100"
      >
        <span className="text-xl font-black text-stone-950">{word.word}</span>{" "}
        <span className="text-sm font-bold text-rose-700">{word.reading}</span>
        <span className="block text-sm leading-7 text-stone-700">
          <Meaning of={word.meanings} />
        </span>
      </ExploreButton>
    </li>
  );
}

// Words that sound the same but mean something else.
export function SameSoundWords({ word }: { word: LevelWord }) {
  const text = useText();
  const words = sameSoundWords(word);

  return words.length ? (
    <Section title={text("sameSoundWords", { reading: word.reading })}>
      {() => (
        <div>
          <Few items={words}>{(other) => <WordRow key={other.slug} word={other} />}</Few>
        </div>
      )}
    </Section>
  ) : null;
}

export default function Relations({ item }: { item: KanjiEntry }) {
  const text = useText();
  const similar = similarTo(item);
  const families = familiesOf(item);
  const readings = sameReadings(item);

  return (
    <div className="grid gap-2">
      <Section title={text("partsTitle")}>{() => <PartsSection item={item} />}</Section>
      {similar.length ? (
        <Section title={text("similarTitle")}>
          {() => (
            <div>
              <Few items={similar} first={3}>
                {(other) => <SimilarPair key={other.kanji} item={item} other={other} />}
              </Few>
            </div>
          )}
        </Section>
      ) : null}
      {families.length ? (
        <Section title={text("familyTitle")}>
          {() => (
            <>
              <p className="text-sm leading-7 text-stone-600">{text("familyNote")}</p>
              {families.map((family) => (
                <div key={family.shape}>
                  <h4 className="mb-2 font-black leading-7 text-stone-950">
                    {text("withPart", { part: family.shape })}
                  </h4>
                  <Few items={family.members}>
                    {(other) => <KanjiRow key={other.kanji} item={other} mark={sharedOn(item, other)} />}
                  </Few>
                </div>
              ))}
            </>
          )}
        </Section>
      ) : null}
      {readings.length ? (
        <Section title={text("sameReadingTitle")}>
          {() => (
            <>
              <p className="text-sm leading-7 text-stone-600">{text("sameReadingNote")}</p>
              {readings.map(({ reading, members }) => (
                <div key={reading}>
                  <h4 className="mb-2 font-black leading-7 text-stone-950">{reading}</h4>
                  <Few items={members}>{(other) => <KanjiRow key={other.kanji} item={other} />}</Few>
                </div>
              ))}
            </>
          )}
        </Section>
      ) : null}
      {item.words.map((word) => (
        <SameSoundWords key={word.slug} word={word} />
      ))}
    </div>
  );
}
