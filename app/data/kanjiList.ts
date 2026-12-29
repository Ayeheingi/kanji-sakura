import { allLevelWords, type LevelWord, type WordLevel } from "./levelWords";

export type KanjiEntry = {
  kanji: string;
  level: WordLevel;
  chapter: number;
  meaning: string;
  meaningMM: string;
  onyomi: string;
  kunyomi: string;
  words: LevelWord[];
};

const entries = new Map<string, KanjiEntry>();

for (const word of allLevelWords) {
  const kanji = word.sourceKanji ?? word.word[0];
  const entry = entries.get(kanji);

  if (entry) {
    entry.words.push(word);
  } else {
    entries.set(kanji, {
      kanji,
      level: word.level,
      chapter: word.chapter ?? 1,
      meaning: word.sourceKanjiMeaning ?? "",
      meaningMM: word.sourceKanjiMeaningMM ?? "",
      onyomi: word.sourceKanjiOnyomi ?? "",
      kunyomi: word.sourceKanjiKunyomi ?? "",
      words: [word],
    });
  }
}

export const kanjiList: KanjiEntry[] = Array.from(entries.values());

export function findKanji(kanji: string) {
  return entries.get(kanji);
}

export function countKanji(level: WordLevel) {
  return kanjiList.filter((item) => item.level === level).length;
}

export function kanjiHref(item: KanjiEntry) {
  return `/learn/${item.level.toLowerCase()}/chapter/${item.chapter}#${item.kanji}`;
}
