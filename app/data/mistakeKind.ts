import { meaningMatches } from "./answers";
import { findWord } from "./questions";
import { sameSoundWords } from "./relations";

export type MistakeKind = "reading" | "meaning" | "similar" | "homophone" | "context" | "writing";

// The kind follows from the question that was asked. "Same sound" is only said
// when the answer really fits another word with the same reading.
export function mistakeKind(key: string, given: string): MistakeKind {
  const at = key.indexOf(":");
  const mode = key.slice(0, at);
  const word = findWord(key.slice(at + 1));

  switch (mode) {
    case "word-reading":
    case "reading-choice":
      return "reading";
    case "kanji-choice":
      return "similar";
    case "sentence-fill":
      return word && sameSoundWords(word).some((other) => other.word === given) ? "homophone" : "context";
    case "writing":
      return "writing";
    default:
      return mode === "word-meaning" &&
        word &&
        given &&
        sameSoundWords(word).some((other) => meaningMatches(given, other.meanings))
        ? "homophone"
        : "meaning";
  }
}
