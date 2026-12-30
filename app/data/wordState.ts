import type { LevelWord } from "./levelWords";
import { isLearned, type Progress } from "./progress";
import type { Reviews } from "./reviews";
import { skillState, type Skills } from "./skills";

// new        = not studied yet
// studied    = a lesson, a right answer or the learner's own mark
// due        = time to review it again
// remembered = still right after a rest of two weeks or more
// mastered   = still right after two months, and both the reading and the
//              meaning were right on three different days
export type WordState = "new" | "studied" | "due" | "remembered" | "mastered";

// After four right reviews, each after a longer rest, the next rest is a month.
const REMEMBERED_STEP = 4;
const MASTERED_STEP = 6;

// Only a lesson, an answer or the learner's own mark moves a word on.
export function wordState(
  progress: Progress,
  reviews: Reviews,
  today: string,
  word: LevelWord,
  skills: Skills = {},
): WordState {
  if (!isLearned(progress, word)) {
    return "new";
  }
  const review = reviews[word.word];
  if (review && today && review.due <= today) {
    return "due";
  }
  if (!review || review.step < REMEMBERED_STEP) {
    return "studied";
  }
  const shown = skills[`word:${word.word}`];
  return review.step >= MASTERED_STEP &&
    skillState(shown, "reading") === "strong" &&
    skillState(shown, "meaning") === "strong"
    ? "mastered"
    : "remembered";
}

export function countMastered(
  progress: Progress,
  reviews: Reviews,
  skills: Skills,
  words: LevelWord[],
) {
  return words.filter((word) => wordState(progress, reviews, "", word, skills) === "mastered").length;
}

export function countRemembered(progress: Progress, reviews: Reviews, words: LevelWord[]) {
  // A word that is due again was still remembered last time.
  return words.filter((word) => wordState(progress, reviews, "", word) === "remembered").length;
}
