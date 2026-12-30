import type { Bookmarks } from "./bookmarks";
import type { Collections } from "./collections";
import type { Difficult } from "./difficult";
import { difficultWords } from "./difficult";
import { wordItem } from "./itemKeys";
import { findKanji, type KanjiEntry } from "./kanjiList";
import { allLevelWords, type LevelWord } from "./levelWords";
import type { Mistakes } from "./mistakes";
import { openMistakes } from "./mistakes";
import type { Notes } from "./notes";
import type { Progress } from "./progress";
import { skillState, type Skill, type Skills } from "./skills";

export type NotebookData = {
  bookmarks: Bookmarks;
  collections: Collections;
  difficult: Difficult;
  mistakes: Mistakes;
  notes: Notes;
  progress: Progress;
  skills: Skills;
};

const wordsByText = new Map(allLevelWords.map((word) => [word.word, word]));

export type Entry =
  | { item: string; word: LevelWord; kanji?: undefined }
  | { item: string; kanji: KanjiEntry; word?: undefined };

export function entryOf(item: string): Entry | null {
  const name = item.slice(item.indexOf(":") + 1);
  const kanji = item.startsWith("kanji:") ? findKanji(name) : undefined;
  const word = item.startsWith("word:") ? wordsByText.get(name) : undefined;
  return kanji ? { item, kanji } : word ? { item, word } : null;
}

// The question "kanji-meaning:一" or "writing:一" is about a kanji, the rest
// are about words.
export function itemOfQuestion(key: string) {
  const at = key.indexOf(":");
  const mode = key.slice(0, at);
  return `${mode === "kanji-meaning" || mode === "writing" ? "kanji" : "word"}:${key.slice(at + 1)}`;
}

// The items of one page of the notebook, newest first.
export function notebookItems(list: string, data: NotebookData): string[] {
  const byTime = (saved: Record<string, number>) =>
    Object.keys(saved).sort((left, right) => saved[right] - saved[left]);

  switch (list) {
    case "saved":
      return byTime(data.bookmarks);
    case "notes":
      return Object.keys(data.notes).sort((left, right) => data.notes[right].at - data.notes[left].at);
    case "difficult":
      return [
        ...new Set([
          ...byTime(data.difficult),
          ...difficultWords(
            // A kanji marked as difficult is listed itself, not its words.
            Object.fromEntries(Object.entries(data.difficult).filter(([item]) => item.startsWith("word:"))),
            data.progress,
          ).map(wordItem),
        ]),
      ];
    case "mistakes":
      return [
        ...new Set(
          openMistakes(data.mistakes, data.progress).map(([key]) => itemOfQuestion(key)),
        ),
      ];
    default:
      // "weak-reading": the last answer about the reading was wrong.
      if (list.startsWith("weak-")) {
        const skill = list.slice(5) as Skill;
        return Object.keys(data.skills).filter((item) => skillState(data.skills[item], skill) === "weak");
      }
      return data.collections[list]?.items ?? [];
  }
}

// What a round of questions about these items asks: a kanji stands for its words.
export function wordsOfItems(items: string[]) {
  return [
    ...new Set(
      items.flatMap((item) => {
        const entry = entryOf(item);
        return !entry ? [] : entry.word ? [entry.word] : entry.kanji.words;
      }),
    ),
  ];
}
