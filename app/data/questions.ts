import { meaningMatches, readingMatches } from "./answers";
import { altReadings } from "./altReadings";
import { findKanji, kanjiHref } from "./kanjiList";
import { allLevelWords, wordsByLevel, type LevelWord } from "./levelWords";
import { lookalikeWords } from "./lookalikes";
import type { QuizMode } from "./progress";
import { hasSentence, type Sentence } from "./sentences";
import { pickMeaning, type MeaningChoice } from "./settings";

export type Question = {
  key: string;
  mode: QuizMode;
  item: string; // for bookmarks: "word:海外"
  text: string;
  hint?: string;
  choices?: string[];
  answer: string;
  href: string;
  word?: LevelWord;
  isCorrect: (answer: string) => boolean;
};

const wordsByText = new Map(allLevelWords.map((word) => [word.word, word]));
export const findWord = (text: string) => wordsByText.get(text);

// The same question always gets the same order, also after a reload.
function stableShuffle<T>(items: T[], seed: string) {
  let state = Array.from(seed).reduce(
    (sum, letter) => Math.imul(sum ^ letter.codePointAt(0)!, 16777619),
    2166136261,
  );
  const random = () => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) + 1;
    return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
  };
  return items
    .map((item) => ({ item, at: random() }))
    .sort((left, right) => left.at - right.at)
    .map(({ item }) => item);
}

const partsOfWord = new Map<LevelWord, Set<string>>();

function meaningParts(word: LevelWord) {
  let parts = partsOfWord.get(word);
  if (!parts) {
    parts = new Set(
      word.meanings
        .flatMap((meaning) => meaning.toLowerCase().split(/[,;/()\u104a\u104b]/))
        .map((part) => part.replace(/^\s*(to|a|an|the|my|someone's)\s+/, "").trim())
        .filter(Boolean),
    );
    partsOfWord.set(word, parts);
  }
  return parts;
}

// Words that could also be the right answer must never be offered as wrong.
function meansTheSame(left: LevelWord, right: LevelWord) {
  const parts = meaningParts(left);
  return [...meaningParts(right)].some((part) => parts.has(part));
}

const readingsOf = (word: LevelWord) => [word.reading, ...(altReadings[word.word] ?? [])];

// Other words from the same chapter first, then from the rest of the level.
function others(word: LevelWord, key: string, fits: (other: LevelWord) => boolean) {
  const level = wordsByLevel[word.level].filter(
    (other) => other.word !== word.word && !meansTheSame(word, other) && fits(other),
  );
  const near = level.filter((other) => other.chapter === word.chapter);
  const far = level.filter((other) => other.chapter !== word.chapter);
  return [...stableShuffle(near, key), ...stableShuffle(far, key)];
}

function firstThree(values: string[], answer: string) {
  return [...new Set(values)].filter((value) => value !== answer).slice(0, 3);
}

const ending = (text: string) => text.match(/[\u3041-\u3096]$/)?.[0] ?? "";

export function getQuestion(
  key: string | undefined,
  language: MeaningChoice,
  sentence?: Sentence,
): Question | null {
  const [mode, text] = (key ?? "").split(":") as [QuizMode, string | undefined];
  if (!key || !text) {
    return null;
  }

  if (mode === "kanji-meaning") {
    const kanji = findKanji(text);
    return kanji
      ? {
          key,
          mode,
          item: `kanji:${text}`,
          text,
          answer: pickMeaning([kanji.meaning, kanji.meaningMM], language).join(" / "),
          href: kanjiHref(kanji),
          isCorrect: (answer) => meaningMatches(answer, [kanji.meaning, kanji.meaningMM]),
        }
      : null;
  }

  const word = findWord(text);
  if (!word) {
    return null;
  }

  const meaningOf = (item: LevelWord) => pickMeaning(item.meanings, language).join("; ");
  const base = {
    key,
    mode,
    item: `word:${text}`,
    href: `/words/${word.slug}`,
    word,
    text,
  };
  const pick = (answer: string, wrong: string[]) => ({
    choices: stableShuffle([answer, ...firstThree(wrong, answer)], key),
    answer,
    isCorrect: (given: string) => given === answer,
  });

  switch (mode) {
    case "kanji-choice":
      return {
        ...base,
        text: word.reading,
        hint: meaningOf(word),
        ...pick(text, lookalikeWords(text, word.sourceKanji ?? "")),
      };
    case "reading-choice": {
      const right = readingsOf(word);
      // Readings of about the same length, so that length is no hint.
      const gap = (other: LevelWord) =>
        Math.max(1, Math.abs(other.reading.length - word.reading.length));
      const near = others(word, key, (other) => !right.includes(other.reading)).sort(
        (left, other) => gap(left) - gap(other),
      );
      // The same last kana, so that the ending does not give the answer away.
      const same = near.filter(
        (other) => gap(other) === 1 && ending(other.word) === ending(text),
      );
      return { ...base, ...pick(word.reading, [...same, ...near].map((other) => other.reading)) };
    }
    case "meaning-choice":
      return {
        ...base,
        ...pick(meaningOf(word), others(word, key, () => true).map(meaningOf)),
      };
    case "sentence-fill": {
      // The sentences could not be loaded: ask for the reading instead.
      if (!sentence) {
        return getQuestion(`word-reading:${text}`, language);
      }
      const wrong = others(word, key, (other) => !sentence.ja.includes(other.word));
      const same = wrong.filter((other) => ending(other.word) === ending(text));
      return {
        ...base,
        text: sentence.ja.replaceAll(text, "＿＿"),
        hint: pickMeaning([sentence.my, sentence.en], language).join(" / "),
        ...pick(text, [...same, ...wrong].map((other) => other.word)),
      };
    }
    case "word-reading":
      return {
        ...base,
        answer: word.reading,
        isCorrect: (answer) => readingMatches(answer, readingsOf(word).join("、")),
      };
    case "word-meaning":
      return {
        ...base,
        answer: meaningOf(word),
        isCorrect: (answer) => meaningMatches(answer, word.meanings),
      };
    default:
      return null;
  }
}

const mixedModes: QuizMode[] = [
  "meaning-choice",
  "reading-choice",
  "kanji-choice",
  "sentence-fill",
];

export const canAsk = (mode: QuizMode, word: LevelWord) =>
  mode !== "sentence-fill" || hasSentence(word);

// Every word once with one kind of question, then again with the next kind.
// Words without a sentence are typed instead.
export function mixedKeys(words: LevelWord[]) {
  return mixedModes.flatMap((_, pass) =>
    words.map((word, index) => {
      const mode = mixedModes[(index + pass) % mixedModes.length];
      return `${canAsk(mode, word) ? mode : "word-reading"}:${word.word}`;
    }),
  );
}
