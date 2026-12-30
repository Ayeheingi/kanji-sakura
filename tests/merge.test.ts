import { expect, test } from "vitest";
import { merge, savedParts } from "../app/data/merge";

const join = (name: string, base: object, local: object, remote: object) =>
  merge(
    base as never,
    local as never,
    remote as never,
    savedParts.find((part) => part.name === name)!.resolve,
  );

test("guest progress is added to the account", () => {
  expect(join("progress", {}, { "known:一人": true }, { "known:二つ": true })).toEqual({
    "known:一人": true,
    "known:二つ": true,
  });
});

test("one day studied on two devices keeps both", () => {
  expect(
    join("days", {}, { d: ["new:一人"] }, { d: ["new:二つ", "kanji:一"] }),
  ).toEqual({ d: ["new:二つ", "kanji:一", "new:一人"] });
});

test("a removed mark stays removed after a sync", () => {
  const base = { d: ["new:一人", "new:二つ"] };
  expect(join("days", base, { d: ["new:二つ"] }, base)).toEqual({ d: ["new:二つ"] });
});

test("the further review step wins when both devices changed it", () => {
  const far = { step: 3, due: "2027-01-13" };
  const near = { step: 1, due: "2027-01-02" };
  expect(join("reviews", {}, { a: far }, { a: near })).toEqual({ a: far });
  expect(join("reviews", {}, { a: near }, { a: far })).toEqual({ a: far });
});

test("the place visited last wins, and a removed bookmark stays removed", () => {
  const old = { N5: { kanji: "一", at: 1 } };
  const late = { N5: { kanji: "三", at: 2 } };
  expect(join("lesson", {}, late, old)).toEqual(late);
  expect(join("lesson", {}, old, late)).toEqual(late);
  expect(join("bookmarks", { "kanji:一": 1 }, {}, { "kanji:一": 1, "word:一人": 2 })).toEqual({
    "word:一人": 2,
  });
});
