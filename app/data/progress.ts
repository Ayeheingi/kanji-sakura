import { clearDays, forgetToday, recordToday } from "./days";
import { kanjiList, type KanjiEntry } from "./kanjiList";
import { wordsByLevel, type LevelWord, type WordLevel } from "./levelWords";
import {
  clearReviews,
  isDue,
  markReview,
  readReview,
  recordReview,
  restoreReview,
  type Reviews,
} from "./reviews";
import { createStore, isRecord } from "./store";

export type QuizMode =
  | "word-reading"
  | "word-meaning"
  | "kanji-choice"
  | "kanji-meaning";

// The latest result of each question: true = right, false = wrong.
export type Progress = Record<string, boolean>;

const store = createStore<Progress>("kanji-sakura-progress", {}, (value) =>
  isRecord(value) ? (value as Progress) : {},
);

export const useProgress = store.use;

// How a question stood before an answer, so that a result can be taken back.
export type Before = { result: boolean | null; review: Reviews[string] | null };

const itemOf = (key: string) => key.slice(key.indexOf(":") + 1);

export function readBefore(key: string): Before {
  return {
    result: store.read()[key] ?? null,
    review: readReview(itemOf(key)),
  };
}

// The learner's own words were right after all: the wrong result never counts.
export function acceptResult(key: string, before: Before | null) {
  if (before) {
    const next = { ...store.read() };
    if (before.result === null) {
      delete next[key];
    } else {
      next[key] = before.result;
    }
    store.write(next);
    if (key.startsWith("word-")) {
      restoreReview(itemOf(key), before.review);
    }
  }
  saveResult(key, true);
}

export function saveResult(key: string, correct: boolean) {
  const saved = store.read();
  const next = { ...saved, [key]: correct };
  const item = itemOf(key);
  const wasDue = isDue(item);

  if (key.startsWith("word-")) {
    if (correct) {
      delete next[`known:${item}`];
    }
    recordReview(item, correct);
  }

  store.write(next);
  if (correct) {
    recordToday(
      item,
      key.startsWith("kanji-meaning:")
        ? "kanji"
        : !knows(saved, item) && knows(next, item)
          ? "new"
          : wasDue && key.startsWith("word-")
            ? "review"
            : "practice",
    );
  }
}

export function clearProgress() {
  store.write({});
  clearDays();
  clearReviews();
}

// Keys use the text itself, so they stay right when chapters are reordered.
export function wordKey(mode: QuizMode, word: LevelWord) {
  return `${mode}:${word.word}`;
}

export function kanjiKey(kanji: string) {
  return `kanji-meaning:${kanji}`;
}

export function questionKeys(level: WordLevel, mode: QuizMode) {
  return mode === "kanji-meaning"
    ? kanjiList
        .filter((item) => item.level === level)
        .map((item: KanjiEntry) => kanjiKey(item.kanji))
    : wordsByLevel[level].map((word) => wordKey(mode, word));
}

export function countMistakes(
  progress: Progress,
  level: WordLevel,
  mode: QuizMode,
) {
  return questionKeys(level, mode).filter((key) => progress[key] === false)
    .length;
}

// A word is learned after one right answer, or when the learner marks it.
// Taking the mark off also counts, until the next right answer.
function knows(progress: Progress, word: string) {
  return (
    progress[`known:${word}`] ??
    Boolean(progress[`word-reading:${word}`] || progress[`word-meaning:${word}`])
  );
}

export function isLearned(progress: Progress, word: LevelWord) {
  return knows(progress, word.word);
}

export function setLearned(word: LevelWord, learned: boolean) {
  saveResult(`known:${word.word}`, learned);
  markReview(word.word, learned);
  if (!learned) {
    forgetToday(word.word);
  }
}

// The first chapter that still has a word to learn, or null when none is left.
export function nextChapter(progress: Progress, level: WordLevel) {
  const word = wordsByLevel[level].find((item) => !isLearned(progress, item));
  return word ? (word.chapter ?? 1) : null;
}

export function countKanjiKnown(progress: Progress, level: WordLevel) {
  return questionKeys(level, "kanji-meaning").filter((key) => progress[key]).length;
}

export function countLearned(progress: Progress, words: LevelWord[]) {
  return words.filter((word) => isLearned(progress, word)).length;
}
