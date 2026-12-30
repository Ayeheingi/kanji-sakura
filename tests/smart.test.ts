import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { keepIn, toggleBookmark, undoTap } from "../app/data/bookmarks";
import { joinCollections, makeCollection, readCollections } from "../app/data/collections";
import { kanjiList } from "../app/data/kanjiList";
import { wordsByLevel } from "../app/data/levelWords";
import { isFixed, type Mistakes } from "../app/data/mistakes";
import { mistakeKind } from "../app/data/mistakeKind";
import { notebookItems, wordsOfItems, type NotebookData } from "../app/data/notebook";
import { joinNotes, saveNote } from "../app/data/notes";
import { acceptResult, readBefore, saveResult, saveWriting, type Progress } from "../app/data/progress";
import { dueWords, type Reviews } from "../app/data/reviews";
import { skillState, weakestSkill, type Skills } from "../app/data/skills";
import { readSaved, writeSaved } from "../app/data/store";
import { checkStroke, pathPoints, type Point } from "../app/data/strokes";
import { wordState } from "../app/data/wordState";

const [first, second, third] = wordsByLevel.N5;
const key = `word-reading:${first.word}`;
const reviews = () => readSaved("kanji-sakura-reviews") as Reviews;
const skills = () => readSaved("kanji-sakura-skills") as Skills;
const mistakes = () => readSaved("kanji-sakura-mistakes") as Mistakes;
const onDay = (day: number) => vi.setSystemTime(new Date(2026, 11, day, 10));

test("a forgotten word comes back more often than one never forgotten", () => {
  writeSaved("kanji-sakura-reviews", {
    [first.word]: { step: 3, due: "2026-12-30" },
    [second.word]: { step: 2, due: "2026-12-30", miss: 2 },
  });
  saveResult(key, true);
  saveResult(`word-reading:${second.word}`, true);
  expect(reviews()[first.word]).toEqual({ step: 4, due: "2027-01-29" });
  expect(reviews()[second.word]).toEqual({ step: 3, due: "2027-01-08", miss: 2 });
});

test("wrong many times on one day is one forgetting", () => {
  writeSaved("kanji-sakura-reviews", { [first.word]: { step: 3, due: "2026-12-30" } });
  for (let time = 0; time < 4; time += 1) {
    saveResult(key, false, "x");
  }
  expect(reviews()[first.word]).toEqual({ step: 0, due: "2026-12-31", miss: 1 });
  saveResult(key, true);
  expect(reviews()[first.word].step).toBe(0);
});

test("a word known after twice its rest moves two steps", () => {
  writeSaved("kanji-sakura-reviews", { [first.word]: { step: 1, due: "2026-12-20" } });
  saveResult(key, true);
  expect(reviews()[first.word]).toEqual({ step: 3, due: "2027-01-13" });
});

test("the most urgent reviews come first", () => {
  const list = dueWords(
    {
      [first.word]: { step: 5, due: "2026-12-29" },
      [second.word]: { step: 0, due: "2026-12-27" },
      [third.word]: { step: 1, due: "2026-12-30", miss: 3 },
    },
    "2026-12-30",
  );
  expect(list.map(({ word }) => word)).toEqual([third.word, second.word, first.word]);
});

test("a skill is strong after three different days, not after three answers", () => {
  for (let time = 0; time < 5; time += 1) {
    saveResult(key, true);
  }
  const state = () => skillState(skills()[`word:${first.word}`], "reading");
  expect(state()).toBe("growing");
  onDay(31);
  saveResult(key, true);
  onDay(32);
  saveResult(key, true);
  expect(state()).toBe("strong");
  saveResult(key, false, "x");
  expect(state()).toBe("weak");
  // Right after seeing the answer proves nothing.
  saveResult(key, true);
  expect(state()).toBe("weak");
  expect(skillState(skills()[`word:${first.word}`], "meaning")).toBe("none");
});

test("mastered needs time and both reading and meaning", () => {
  const progress: Progress = { [key]: true };
  const review = { [first.word]: { step: 6, due: "2027-05-01" } };
  const item = `word:${first.word}`;
  const strong: [number, number, number, 1] = [3, 0, 20000, 1];
  const state = (saved: Skills) => wordState(progress, review, "2026-12-30", first, saved);
  expect(state({})).toBe("remembered");
  expect(state({ [item]: { reading: strong } })).toBe("remembered");
  expect(state({ [item]: { reading: strong, meaning: strong } })).toBe("mastered");
  expect(
    wordState(progress, { [first.word]: { step: 4, due: "2027-05-01" } }, "2026-12-30", first, {
      [item]: { reading: strong, meaning: strong },
    }),
  ).toBe("remembered");
});

test("bookmarks, notes and lists never count as studying", () => {
  toggleBookmark(`word:${first.word}`, true);
  saveNote(`word:${first.word}`, "မှတ်စု");
  keepIn(makeCollection("N1 Study"), `word:${first.word}`, true);
  for (const part of ["progress", "days", "reviews", "skills"]) {
    expect(readSaved(`kanji-sakura-${part}`), part).toEqual({});
  }
});

test("a mistake keeps the answer, counts, and is fixed on two later days", () => {
  saveResult(key, false, "ひとつ");
  saveResult(key, false, "いちにん");
  expect(mistakes()[key]).toMatchObject({ n: 2, given: "いちにん", ok: 0 });
  saveResult(key, true);
  expect(mistakes()[key].ok).toBe(0);
  onDay(31);
  saveResult(key, true);
  saveResult(key, true);
  expect(isFixed(mistakes()[key])).toBe(false);
  onDay(32);
  saveResult(key, true);
  expect(isFixed(mistakes()[key])).toBe(true);
});

test("an accepted answer leaves no mistake behind", () => {
  const meaning = `word-meaning:${first.word}`;
  const before = readBefore(meaning);
  saveResult(meaning, false, "a single human");
  acceptResult(meaning, before);
  expect(mistakes()).toEqual({});
  expect(skillState(skills()[`word:${first.word}`], "meaning")).toBe("growing");
});

test("the kind of a mistake follows from the question", () => {
  expect(mistakeKind(key, "x")).toBe("reading");
  expect(mistakeKind(`kanji-choice:${first.word}`, "x")).toBe("similar");
  expect(mistakeKind("kanji-meaning:一", "x")).toBe("meaning");
  expect(mistakeKind("writing:一", "")).toBe("writing");
});

test("writing by hand moves no review", () => {
  saveWriting("一", false);
  expect(mistakes()["writing:一"].n).toBe(1);
  expect(readSaved("kanji-sakura-reviews")).toEqual({});
  expect(readSaved("kanji-sakura-progress")).toEqual({});
});

test("the weakest skill needs enough answers", () => {
  const make = (count: number, ok: 0 | 1) =>
    Object.fromEntries(
      wordsByLevel.N4.slice(0, count).map(({ word }) => [`word:${word}`, { reading: [1, 1, 1, ok] }]),
    ) as Skills;
  expect(weakestSkill(make(3, 0))).toBeNull();
  expect(weakestSkill(make(10, 1))).toBeNull();
  expect(weakestSkill(make(10, 0))).toMatchObject({ skill: "reading", weak: 10 });
});

test("taking a bookmark off can be undone, lists included", () => {
  const item = `word:${first.word}`;
  const id = makeCollection("Exam");
  expect(makeCollection(" Exam ")).toBe(id);
  keepIn(id, item, true);
  toggleBookmark(item);
  expect(readCollections()[id].items).toEqual([]);
  undoTap();
  expect(readCollections()[id].items).toEqual([item]);
  expect(readSaved("kanji-sakura-bookmarks")).toHaveProperty([item]);
});

test("two devices never lose a note or a list entry", () => {
  expect(joinNotes({ text: "a", at: 1 }, { text: "b", at: 2 })).toEqual({ text: "b\n---\na", at: 2 });
  expect(joinNotes({ text: "ab", at: 1 }, { text: "b", at: 2 })).toMatchObject({ text: "ab" });
  expect(joinCollections({ name: "x", at: 1, items: ["1"] }, { name: "y", at: 1, items: ["2"] })).toEqual({
    name: "y", at: 1, items: ["2", "1"],
  });
});

test("the notebook lists what belongs to each page", () => {
  const data: NotebookData = {
    bookmarks: { "word:一人": 1, "kanji:二": 2 },
    collections: { c1: { name: "x", at: 1, items: ["kanji:二"] } },
    difficult: { "kanji:一": 5 },
    mistakes: { "kanji-meaning:一": { n: 1, given: "", at: 1, ok: 0, day: "" }, "word-reading:一人": { n: 1, given: "", at: 2, ok: 2, day: "" } },
    notes: { "word:二つ": { text: "x", at: 1 } },
    progress: { "word-reading:一番": false },
    skills: { "word:二階": { reading: [1, 1, 5, 0] }, "word:一人": { reading: [1, 0, 5, 1] } },
  };
  expect(notebookItems("saved", data)).toEqual(["kanji:二", "word:一人"]);
  expect(notebookItems("difficult", data)).toEqual(["kanji:一", "word:一番"]);
  expect(notebookItems("mistakes", data)).toEqual(["kanji:一", "word:一番"]);
  expect(notebookItems("weak-reading", data)).toEqual(["word:二階"]);
  expect(notebookItems("notes", data)).toEqual(["word:二つ"]);
  expect(wordsOfItems(notebookItems("c1", data)).map(({ word }) => word)).toEqual(["二つ", "二階"]);
});

const strokesOf = (kanji: string) =>
  JSON.parse(readFileSync(`public/strokes/${kanji.codePointAt(0)!.toString(16)}.json`, "utf8")) as string[];
const shake = (points: Point[], by: number) =>
  points.map(([x, y], index): Point => [x + by * Math.sin(index), y + by * Math.cos(index)]);

test("a careful hand passes every stroke of every kanji", () => {
  const failed: string[] = [];
  kanjiList.forEach(({ kanji }) => {
    const strokes = strokesOf(kanji);
    strokes.forEach((stroke, index) => {
      const result = checkStroke(shake(pathPoints(stroke), 2.5), strokes, index);
      if (result !== "right") {
        failed.push(`${kanji}${index + 1}:${result}`);
      }
    });
  });
  expect(failed).toEqual([]);
}, 60_000);

test("wrong order, direction and shape are told apart", () => {
  const three = strokesOf("三");
  const middle = pathPoints(three[1]);
  expect(checkStroke(middle, three, 0)).toBe("order");
  expect(checkStroke([...pathPoints(three[0])].reverse(), three, 0)).toBe("backwards");
  expect(checkStroke([[54, 10], [54, 100]], three, 0)).toBe("shape");
  expect(checkStroke([[50, 30], [52, 30]], three, 0)).toBe("shape");
});
