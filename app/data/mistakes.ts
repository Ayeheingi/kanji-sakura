import { dayKey } from "./days";
import { createStore, isRecord } from "./store";

// Every question that went wrong, under its key ("word-reading:海外"): how
// often, what was answered last, and how often it was right since then.
export type Mistake = {
  n: number;
  given: string;
  at: number;
  ok: number; // right answers since, at most one a day
  day: string; // the last day it was answered
};
export type Mistakes = Record<string, Mistake>;

// Right on two later days: the mistake is put behind.
const FIXED = 2;
const KEPT = 600;
const LONGEST = 60;

const store = createStore<Mistakes>("kanji-sakura-mistakes", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, Mistake] =>
            isRecord(entry[1]) &&
            typeof entry[1].n === "number" &&
            typeof entry[1].given === "string" &&
            typeof entry[1].at === "number" &&
            typeof entry[1].ok === "number" &&
            typeof entry[1].day === "string",
        ),
      )
    : {},
);

export const useMistakes = store.use;
export const readMistake = (key: string): Mistake | null => store.read()[key] ?? null;
export const isFixed = (mistake: Mistake) => mistake.ok >= FIXED;

export function restoreMistake(key: string, mistake: Mistake | null) {
  const { [key]: current, ...rest } = store.read();
  if (current || mistake) {
    store.write(mistake ? { ...rest, [key]: mistake } : rest);
  }
}

export function recordMistake(key: string, right: boolean, given = "") {
  const saved = store.read();
  const old = saved[key];
  const today = dayKey(new Date());

  if (right) {
    if (old && !isFixed(old) && old.day !== today) {
      store.write({ ...saved, [key]: { ...old, ok: old.ok + 1, day: today } });
    }
    return;
  }

  const next: Mistakes = {
    ...saved,
    [key]: {
      n: (old?.n ?? 0) + 1,
      given: given.trim().slice(0, LONGEST),
      at: Date.now(),
      ok: 0,
      day: today,
    },
  };
  const all = Object.entries(next);
  store.write(
    all.length > KEPT
      ? Object.fromEntries(
          all
            .sort(
              ([, left], [, right]) =>
                Number(isFixed(left)) - Number(isFixed(right)) || right.at - left.at,
            )
            .slice(0, KEPT),
        )
      : next,
  );
}

// What is still open, newest first. Answers from before this list existed have
// no details, only that they were wrong.
export function openMistakes(mistakes: Mistakes, progress: Record<string, boolean>) {
  const known = Object.entries(mistakes)
    .filter(([, mistake]) => !isFixed(mistake))
    .sort(([, left], [, right]) => right.at - left.at);
  const old = Object.keys(progress).filter((key) => progress[key] === false && !(key in mistakes));
  return [...known, ...old.map((key): [string, null] => [key, null])];
}

export const clearMistakes = () => store.write({});
