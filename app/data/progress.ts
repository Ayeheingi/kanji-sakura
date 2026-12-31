import { clearDays, forgetToday, metBefore, recordToday } from "./days";
import { kanjiList, type KanjiEntry } from "./kanjiList";
import { wordsByLevel, type LevelWord, type WordLevel } from "./levelWords";
import { clearPractice } from "./practice";
import {
  clearReviews,
  isDue,
  markReview,
  readReview,
  recordReview,
  restoreReview,
  startReview,
  type Reviews,
} from "./reviews";
import {
  clearMistakes,
  readMistake,
  recordMistake,
  restoreMistake,
  type Mistake,
} from "./mistakes";
import {
  clearSkills,
  readItemSkills,
  recordSkill,
  restoreItemSkills,
  type ItemSkills,
  type Skill,
} from "./skills";
import { createStore, isRecord } from "./store";

export type QuizMode =
  | "word-reading"
  | "word-meaning"
  | "kanji-choice"
  | "kanji-meaning"
  | "reading-choice"
  | "meaning-choice"
  | "sentence-fill";

export const quizModes: QuizMode[] = [
  "word-reading",
  "word-meaning",
  "reading-choice",
  "meaning-choice",
  "kanji-choice",
  "sentence-fill",
  "kanji-meaning",
];

export const mixedModes: QuizMode[] = [
  "meaning-choice",
  "reading-choice",
  "kanji-choice",
  "sentence-fill",
];

// The latest result of each question: true = right, false = wrong.
export type Progress = Record<string, boolean>;

const store = createStore<Progress>("kanji-sakura-progress", {}, (value) =>
  isRecord(value) ? (value as Progress) : {},
);

export const useProgress = store.use;

// How a question stood before an answer, so that a result can be taken back.
export type Before = {
  result: boolean | null;
  review: Reviews[string] | null;
  mistake?: Mistake | null;
  skills?: ItemSkills | null;
};

// What a question can show. Marks ("known:") show nothing.
const skillOf: Partial<Record<string, Skill>> = {
  "word-reading": "reading",
  "reading-choice": "reading",
  "word-meaning": "meaning",
  "meaning-choice": "meaning",
  "kanji-meaning": "meaning",
  "kanji-choice": "shape",
  "sentence-fill": "context",
  writing: "writing",
};

const modeOf = (key: string) => key.slice(0, key.indexOf(":"));
const skillItem = (key: string) =>
  `${["kanji-meaning", "writing"].includes(modeOf(key)) ? "kanji" : "word"}:${itemOf(key)}`;

const itemOf = (key: string) => key.slice(key.indexOf(":") + 1);

export function readBefore(key: string): Before {
  return {
    result: store.read()[key] ?? null,
    review: readReview(itemOf(key)),
    mistake: readMistake(key),
    skills: readItemSkills(skillItem(key)),
  };
}

// The learner's own words were right after all: the wrong result never counts.
export function acceptResult(key: string, before: Before | null, daily = false) {
  if (before) {
    const next = { ...store.read() };
    if (before.result === null) {
      delete next[key];
    } else {
      next[key] = before.result;
    }
    store.write(next);
    restoreMistake(key, before.mistake ?? null);
    restoreItemSkills(skillItem(key), before.skills ?? null);
    if (key.startsWith("word-")) {
      restoreReview(itemOf(key), before.review);
    }
  }
  saveResult(key, true, "", daily);
}

function recordEvidence(key: string, correct: boolean, given: string) {
  const skill = skillOf[modeOf(key)];
  if (skill) {
    recordSkill(skillItem(key), skill, correct);
    recordMistake(key, correct, given);
  }
}

// Written from memory, without the guide. It says something about the hand, not
// about knowing the word, so it moves no review.
export function saveWriting(kanji: string, correct: boolean) {
  recordEvidence(`writing:${kanji}`, correct, "");
  if (correct) {
    recordToday(kanji, "kanji");
  }
}

// The daily count of new words takes a word in once, on the day it is learned:
// in a lesson, by marking it, or in the round of today's words (`daily`). A right
// answer in any other quiz makes the word learned too, but is only practice.
export function saveResult(key: string, correct: boolean, given = "", daily = false) {
  const saved = store.read();
  const next = { ...saved, [key]: correct };
  const item = itemOf(key);
  const wasDue = isDue(item);

  if (key.startsWith("word-")) {
    if (correct) {
      delete next[`known:${item}`];
    } else if (knows(saved, item)) {
      // Forgotten is not unlearned: the word comes back as a review.
      next[`studied:${item}`] = true;
    }
    recordReview(item, correct);
  }

  store.write(next);
  recordEvidence(key, correct, given);
  if (correct) {
    recordToday(
      item,
      key.startsWith("kanji-meaning:")
        ? "kanji"
        : (daily || key.startsWith("known:")) &&
            !knows(saved, item) &&
            knows(next, item) &&
            !metBefore(item)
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
  clearMistakes();
  clearSkills();
  clearPractice();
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
  mode: QuizMode | "mixed",
) {
  return (mode === "mixed" ? quizModes : [mode])
    .flatMap((item) => questionKeys(level, item))
    .filter((key) => progress[key] === false).length;
}

// A word is learned after its lesson, after one right answer, or when the
// learner marks it.
// Taking the mark off also counts, until the next right answer.
function knows(progress: Progress, word: string) {
  return (
    progress[`known:${word}`] ??
    Boolean(
      progress[`studied:${word}`] ||
        progress[`word-reading:${word}`] ||
        progress[`word-meaning:${word}`],
    )
  );
}

export function isLearned(progress: Progress, word: LevelWord) {
  return knows(progress, word.word);
}

// The learner finished a lesson with these words. Each new one is reviewed
// tomorrow for the first time. Gives back how many were new.
export function studyWords(words: LevelWord[]) {
  const saved = store.read();
  const added = words.filter((word) => !isLearned(saved, word));
  if (!added.length) {
    return 0;
  }

  const next = { ...saved };
  added.forEach(({ word }) => {
    delete next[`known:${word}`];
    next[`studied:${word}`] = true;
  });
  store.write(next);
  const fresh = added.filter(({ word }) => !metBefore(word));
  added.forEach((item) => {
    recordToday(item.word, fresh.includes(item) ? "new" : "practice");
    startReview(item.word);
  });
  return fresh.length;
}

export function setLearned(word: LevelWord, learned: boolean) {
  saveResult(`known:${word.word}`, learned);
  markReview(word.word, learned);
  if (!learned) {
    forgetToday(word.word);
  }
}

export function countKanjiKnown(progress: Progress, level: WordLevel) {
  return questionKeys(level, "kanji-meaning").filter((key) => progress[key]).length;
}

export function countLearned(progress: Progress, words: LevelWord[]) {
  return words.filter((word) => isLearned(progress, word)).length;
}
