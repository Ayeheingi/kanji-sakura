// How a kanji or a word is named in bookmarks and reports.
export const kanjiItem = (item: { kanji: string }) => `kanji:${item.kanji}`;
export const wordItem = (word: { word: string }) => `word:${word.word}`;
