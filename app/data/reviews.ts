import { addDays, dayKey, parseDay } from "./days";
import { allLevelWords } from "./levelWords";
import { createStore, isRecord } from "./store";

// Each learned word comes back after a longer and longer rest.
// - Right on the day it is due, or later: one step on. Right although it waited
//   twice as long as planned: two steps, it was known better than expected.
// - Right before it is due: nothing changes, the rest is what makes it stick.
// - Wrong: back to the first step, and `miss` goes up. Each time a word was
//   forgotten makes its later rests 20 % shorter, so hard words come more often.
// - Reaching a long rest again takes one `miss` away.
export type Review = { step: number; due: string; miss?: number };
export type Reviews = Record<string, Review>;

const RESTS = [1, 3, 7, 14, 30, 60, 120];
const MARKED_STEP = 2;
const LONG_STEP = 4;
const MOST_MISSES = 5;

const store = createStore<Reviews>("kanji-sakura-reviews", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, Reviews[string]] =>
            isRecord(entry[1]) &&
            typeof entry[1].step === "number" &&
            typeof entry[1].due === "string",
        ),
      )
    : {},
);

export const useReviews = store.use;

const restOf = (step: number, miss = 0) =>
  Math.max(1, Math.round(RESTS[Math.min(step, RESTS.length - 1)] * 0.8 ** miss));

function plan(step: number, today: string, miss = 0): Review {
  const safeStep = Math.min(Math.max(step, 0), RESTS.length - 1);
  const left = safeStep >= LONG_STEP ? Math.max(0, miss - 1) : miss;
  return {
    step: safeStep,
    due: addDays(today, restOf(safeStep, left)),
    ...(left ? { miss: left } : {}),
  };
}

export function recordReview(word: string, correct: boolean) {
  const reviews = store.read();
  const today = dayKey(new Date());
  const current = reviews[word];

  if (!correct) {
    if (current) {
      // Wrong again on the same day is still the same forgetting.
      const again = current.step === 0 && current.due === addDays(today, 1);
      const miss = Math.min(MOST_MISSES, (current.miss ?? 0) + (again ? 0 : 1));
      store.write({ ...reviews, [word]: plan(0, today, miss) });
    }
  } else if (!current) {
    store.write({ ...reviews, [word]: plan(0, today) });
  } else if (current.due <= today) {
    const rest = restOf(current.step, current.miss);
    const steps = addDays(current.due, rest) <= today && !current.miss ? 2 : 1;
    store.write({ ...reviews, [word]: plan(current.step + steps, today, current.miss) });
  }
}

// The learner could not remember it: the word starts again from the first step.
export function failReview(word: string) {
  recordReview(word, false);
}

export function startReview(word: string) {
  if (!store.read()[word]) {
    store.write({ ...store.read(), [word]: plan(0, dayKey(new Date())) });
  }
}

export function markReview(word: string, learned: boolean) {
  const rest = { ...store.read() };
  delete rest[word];
  store.write(
    learned ? { ...rest, [word]: plan(MARKED_STEP, dayKey(new Date())) } : rest,
  );
}

export function readReview(word: string): Reviews[string] | null {
  return store.read()[word] ?? null;
}

export function restoreReview(word: string, review: Reviews[string] | null) {
  const rest = { ...store.read() };
  delete rest[word];
  store.write(review ? { ...rest, [word]: review } : rest);
}

export function isDue(word: string) {
  const review = readReview(word);
  return review !== null && review.due <= dayKey(new Date());
}

// The most urgent first: often forgotten, then late compared with the rest it
// was given. A learner who stops halfway has done the part that matters most.
export function dueWords(reviews: Reviews, today: string) {
  if (!today) {
    return [];
  }
  const day = parseDay(today).getTime();
  const urgency = ({ step, due, miss = 0 }: Review) =>
    miss * 2 + (day - parseDay(due).getTime()) / 86_400_000 / restOf(step, miss);

  return allLevelWords
    .filter((word) => reviews[word.word]?.due <= today)
    .map((word) => ({ word, at: urgency(reviews[word.word]) }))
    .sort((left, right) => right.at - left.at)
    .map(({ word }) => word);
}

export function clearReviews() {
  store.write({});
}
