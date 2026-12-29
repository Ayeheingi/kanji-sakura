import { useSyncExternalStore } from "react";
import { kanjiList, type KanjiEntry } from "./kanjiList";
import { wordsByLevel, type LevelWord, type WordLevel } from "./levelWords";

export type QuizMode = "word-reading" | "word-meaning" | "kanji-meaning";

// The latest result of each question: true = right, false = wrong.
export type Progress = Record<string, boolean>;

const STORAGE_KEY = "kanji-sakura-progress";
const EMPTY: Progress = {};
const listeners = new Set<() => void>();

let savedText: string | null = null;
let saved: Progress = EMPTY;

function read(): Progress {
  let text: string | null = null;

  try {
    text = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return saved;
  }

  if (text !== savedText) {
    savedText = text;
    try {
      const value: unknown = JSON.parse(text ?? "{}");
      saved = value && typeof value === "object" ? (value as Progress) : EMPTY;
    } catch {
      saved = EMPTY;
    }
  }

  return saved;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function write(next: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked: keep the result until the app closes.
    saved = next;
  }
  listeners.forEach((listener) => listener());
}

export function useProgress() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function saveResult(key: string, correct: boolean) {
  write({ ...read(), [key]: correct });
}

export function clearProgress() {
  write({});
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

export function countLearned(progress: Progress, level: WordLevel) {
  return wordsByLevel[level].filter(
    (word) =>
      progress[wordKey("word-reading", word)] ||
      progress[wordKey("word-meaning", word)],
  ).length;
}
