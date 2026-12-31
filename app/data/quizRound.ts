import { quizModes, type Before, type QuizMode } from "./progress";
import { wordLevels, type WordLevel } from "./levelWords";
import { createStore, isRecord } from "./store";

// today = the words studied today, or the next ones of the study plan
// due = words to review again, picked = the kanji in `kanji`
// notebook = one list of My Notebook, its id in `kanji`
// test = the test at the end of a chapter
export type Source =
  | "all"
  | "studied"
  | "difficult"
  | "saved"
  | "mistakes"
  | "today"
  | "due"
  | "picked"
  | "notebook"
  | "test";

export type RoundMode = QuizMode | "mixed";

export type Settings = {
  level: WordLevel;
  mode: RoundMode;
  chapter: number; // 0 = all chapters
  shuffled: boolean;
  source: Source;
  size: number; // questions in one round, 0 = all of them
  kanji: string; // for "picked", or the list of "notebook"
};

export const sources: Source[] = [
  "all", "studied", "difficult", "saved", "mistakes", "today", "due", "picked", "notebook", "test",
];
export const sizes = [5, 10, 20, 50, 0];
export const DEFAULT_SIZE = 10;

export type Round = {
  settings: Settings;
  keys: string[]; // every question that was found, in the order asked
  from: number; // where this round starts in keys
  index: number; // the question on screen, counted from `from`
  score: { right: number; total: number };
  answer: string;
  checked: boolean;
  accepted: boolean;
  before: Before | null; // to take back a wrong result
  wrong: string[]; // questions of this round that were not known
  retry?: boolean; // asks the wrong ones of the round before again
};

export type SavedRound = { address: string; day: string; round: Round };

export function newRound(settings: Settings, keys: string[], from = 0): Round {
  return {
    settings,
    keys,
    from,
    index: 0,
    score: { right: 0, total: 0 },
    answer: "",
    checked: false,
    accepted: false,
    before: null,
    wrong: [],
  };
}

export function roundLength({ keys, from, settings }: Round) {
  const left = keys.length - from;
  return settings.size ? Math.min(settings.size, left) : left;
}

export function questionsAfter(round: Round) {
  return round.keys.length - round.from - roundLength(round);
}

const isCount = (value: unknown) => Number.isInteger(value) && Number(value) >= 0;

function isRound(value: unknown): value is Round {
  if (!isRecord(value) || !isRecord(value.settings) || !isRecord(value.score)) {
    return false;
  }
  const { settings, score } = value;
  return (
    wordLevels.includes(settings.level as WordLevel) &&
    (settings.mode === "mixed" || quizModes.includes(settings.mode as QuizMode)) &&
    sources.includes(settings.source as Source) &&
    sizes.includes(settings.size as number) &&
    isCount(settings.chapter) &&
    typeof settings.shuffled === "boolean" &&
    typeof settings.kanji === "string" &&
    Array.isArray(value.wrong) &&
    value.wrong.every((key) => typeof key === "string") &&
    Array.isArray(value.keys) &&
    value.keys.every((key) => typeof key === "string") &&
    isCount(value.from) &&
    isCount(value.index) &&
    isCount(score.right) &&
    isCount(score.total) &&
    typeof value.answer === "string" &&
    typeof value.checked === "boolean" &&
    typeof value.accepted === "boolean" &&
    (value.before === null || isRecord(value.before))
  );
}

const store = createStore<SavedRound | null>("kanji-sakura-quiz", null, (value) =>
  isRecord(value) &&
  typeof value.address === "string" &&
  typeof value.day === "string" &&
  isRound(value.round)
    ? (value as SavedRound)
    : null,
);

export const saveRound = store.write;

// The unfinished round of today that was started from the same link.
export function openRound(address: string, day: string) {
  const saved = store.read();
  return saved &&
    saved.address === address &&
    saved.day === day &&
    saved.round.index < roundLength(saved.round)
    ? saved.round
    : null;
}
