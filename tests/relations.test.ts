import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { findKanji, kanjiList } from "../app/data/kanjiList";
import { findWord } from "../app/data/questions";
import {
  differenceOf, familiesOf, noteFor, partsOf, radicalOf, sameRadical, sameReadings, sameSoundWords, sharedOn, similarTo,
} from "../app/data/relations";
import { similarNotes } from "../app/data/similarNotes";

const names = (list: { kanji: string }[]) => list.map(({ kanji }) => kanji);
const kanji = (text: string) => findKanji(text)!;

test("every kanji has a named radical, and its parts cover every stroke once", () => {
  const broken = kanjiList.filter((item) => {
    const radical = radicalOf(item.kanji);
    const strokes = JSON.parse(
      readFileSync(`public/strokes/${item.kanji.codePointAt(0)!.toString(16)}.json`, "utf8"),
    ).length;
    const parts = partsOf(item.kanji);
    const covered = parts.flatMap((part) => part.strokes).sort((a, b) => a - b);
    return (
      !radical?.name || !radical.en || !radical.my ||
      (parts.length > 0 && covered.join() !== Array.from({ length: strokes }, (_, i) => i + 1).join())
    );
  });
  expect(names(broken)).toEqual([]);
});

test("the examples of the plan are found", () => {
  expect(radicalOf("海")).toMatchObject({ shape: "氵", name: "さんずい", place: "l" });
  expect(names(sameRadical(kanji("海")))).toEqual(expect.arrayContaining(["湖", "河", "泳", "洗"]));
  expect(partsOf("情").map(({ shape, sound }) => shape + sound)).toEqual(["忄", "青セイ"]);
  expect(names(familiesOf(kanji("情"))[0].members)).toEqual(
    expect.arrayContaining(["青", "清", "晴", "精", "請", "静"]),
  );
  expect(names(familiesOf(kanji("制")).at(-1)!.members)).toContain("製");
  expect(names(sameReadings(kanji("情")).flatMap(({ members }) => members))).toEqual(
    expect.arrayContaining(["場", "常"]),
  );
  expect(names(similarTo(kanji("待")))).toContain("持");
  expect(differenceOf("待", "持")).toMatchObject({ own: [{ shape: "彳" }], other: [{ shape: "扌" }], shared: ["寺"] });
  expect(noteFor("末", "未")?.en).toContain("longer");
});

test("a part that gives the sound really shares the reading", () => {
  expect(sharedOn(kanji("清"), kanji("晴"))).toContain("セイ");
  const wrong = kanjiList.flatMap((item) =>
    partsOf(item.kanji).filter(({ sound, shape }) => sound && !/^[ァ-ー・]+$/.test(sound) && shape),
  );
  expect(wrong).toEqual([]);
});

test("same sound means same reading, never the word itself", () => {
  const word = findWord("公園")!;
  sameSoundWords(word).forEach((other) => {
    expect(other.reading).toBe(word.reading);
    expect(other.word).not.toBe(word.word);
  });
});

test("every note is about two kanji of the app", () => {
  similarNotes.forEach(({ pair }) =>
    expect(Array.from(pair).filter(findKanji), pair).toHaveLength(2),
  );
  expect(new Set(similarNotes.map(({ pair }) => Array.from(pair).sort().join(""))).size).toBe(similarNotes.length);
});
