import { useEffect, useSyncExternalStore } from "react";
import type { LevelWord, WordLevel } from "./levelWords";
import { n5Sentences } from "./n5Sentences";
import { base } from "./offline";

// Short example sentences written for this app. `reading` is the whole
// sentence in kana, for learners who cannot read the other kanji yet.
// All of them were written by Claude. No person has checked them yet.
export type Sentence = { ja: string; reading: string; my: string; en: string };
export type Sentences = Record<string, Sentence>;

// N5 is part of the app. The other levels are files in public/sentences that
// load when they are needed, so that they do not slow down every page.
// sw.js saves the same files for offline use.
export const sentenceLevels: readonly WordLevel[] = ["N5", "N4", "N3", "N2", "N1"];

const none: Sentences = {};
const loaded: Partial<Record<WordLevel, Sentences>> = { N5: n5Sentences };
const loading: Partial<Record<WordLevel, Promise<void>>> = {};
const listeners = new Set<() => void>();

const read = (level: WordLevel) =>
  loaded[level] ?? (sentenceLevels.includes(level) ? undefined : none);

function load(level: WordLevel) {
  // After a failure (`none`), the next page that needs the level tries again.
  if (!sentenceLevels.includes(level) || (loaded[level] && loaded[level] !== none)) {
    return;
  }
  loading[level] ??= fetch(`${base}/sentences/${level.toLowerCase()}.json`, {
    signal: AbortSignal.timeout(10_000),
  })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<Sentences>;
    })
    .catch(() => none)
    .then((sentences) => {
      loaded[level] = sentences;
      delete loading[level];
      listeners.forEach((listener) => listener());
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// undefined while the sentences are on their way, empty when there are none.
export function useSentences(level: WordLevel) {
  useEffect(() => load(level), [level]);
  return useSyncExternalStore(
    subscribe,
    () => read(level),
    () => (level === "N5" ? n5Sentences : undefined),
  );
}

export const hasSentence = (word: LevelWord) => sentenceLevels.includes(word.level);
