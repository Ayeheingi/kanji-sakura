import { addDays, dayKey } from "./days";
import { allLevelWords } from "./levelWords";
import { createStore, isRecord } from "./store";

// Each learned word comes back after a longer and longer rest. A wrong answer
// starts it again from the first step.
export type Reviews = Record<string, { step: number; due: string }>;

const RESTS = [1, 3, 7, 14, 30, 60, 120];
const MARKED_STEP = 2;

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

function plan(step: number, today: string) {
  const safeStep = Math.min(Math.max(step, 0), RESTS.length - 1);
  return { step: safeStep, due: addDays(today, RESTS[safeStep]) };
}

export function recordReview(word: string, correct: boolean) {
  const reviews = store.read();
  const today = dayKey(new Date());
  const current = reviews[word];

  if (!correct) {
    if (current) {
      store.write({ ...reviews, [word]: plan(0, today) });
    }
  } else if (!current) {
    store.write({ ...reviews, [word]: plan(0, today) });
  } else if (current.due <= today) {
    // Answering early changes nothing: the rest is what makes it stick.
    store.write({ ...reviews, [word]: plan(current.step + 1, today) });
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

export function dueWords(reviews: Reviews, today: string) {
  return today
    ? allLevelWords.filter((word) => {
        const review = reviews[word.word];
        return review && review.due <= today;
      })
    : [];
}

export function clearReviews() {
  store.write({});
}
