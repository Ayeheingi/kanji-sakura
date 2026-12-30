import type { LevelWord } from "./levelWords";
import { isLearned, type Progress } from "./progress";
import type { Reviews } from "./reviews";

export type WordState = "new" | "studied" | "due" | "remembered";

// After four right reviews, each after a longer rest, the next rest is a month.
const REMEMBERED_STEP = 4;

// Only a lesson, an answer or the learner's own mark moves a word on.
export function wordState(
  progress: Progress,
  reviews: Reviews,
  today: string,
  word: LevelWord,
): WordState {
  if (!isLearned(progress, word)) {
    return "new";
  }
  const review = reviews[word.word];
  if (review && today && review.due <= today) {
    return "due";
  }
  return review && review.step >= REMEMBERED_STEP ? "remembered" : "studied";
}

export function countRemembered(progress: Progress, reviews: Reviews, words: LevelWord[]) {
  // A word that is due again was still remembered last time.
  return words.filter((word) => wordState(progress, reviews, "", word) === "remembered").length;
}
