import type { KeyboardEvent } from "react";

export function normalize(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/\u200b/g, "")
    .replace(/\s+/g, " ");
}

// ア and あ count as the same reading, and an okurigana dot is ignored.
export function normalizeReading(value: string) {
  return normalize(value)
    .replace(/[ \u30fb.-]/g, "")
    .replace(/[\u30a1-\u30f6]/g, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0x60),
    );
}

// စားသည်, စားတယ် and စားခြင်း are the same answer, and spaces do not matter.
function stripMyanmarEnding(value: string) {
  if (!/[\u1000-\u109f]/.test(value)) {
    return value;
  }

  const word = value.replace(/[\s\u104a\u104b]/g, "");
  const stem = word.replace(/(သည်|တယ်|သော|တဲ့|ခြင်း|တာ|မှု)$/, "");
  return stem.length > 1 ? stem : word;
}

function normalizeMeaning(value: string) {
  const text = normalize(value.replace(/\([^)]*\)/g, " "))
    .replace(/^(to be|to|a|an|the) /, "")
    .replace(/[.!?]+$/, "");

  return stripMyanmarEnding(text);
}

export function meaningMatches(answer: string, meanings: string[]) {
  const value = normalizeMeaning(answer);

  return (
    value !== "" &&
    meanings
      .flatMap((meaning) => [meaning, ...meaning.split(/[,;/\u3001\u104a]/)])
      .some((meaning) => normalizeMeaning(meaning) === value)
  );
}

export function readingMatches(answer: string, readings: string) {
  const value = normalizeReading(answer);

  return (
    value !== "" &&
    readings.split(/[,\u3001/]/).some((item) => normalizeReading(item) === value)
  );
}

// Enter also confirms a word in a Japanese keyboard; that must not submit.
export function isSubmitKey(event: KeyboardEvent) {
  return event.key === "Enter" && !event.nativeEvent.isComposing;
}
