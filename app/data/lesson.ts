import { findKanji, kanjiList, type KanjiEntry } from "./kanjiList";
import type { WordLevel } from "./levelWords";
import { isLearned, type Progress } from "./progress";
import { createStore, isRecord } from "./store";

// The kanji that was on screen last, for each level, and when that was.
type Places = Partial<Record<WordLevel, { kanji: string; at: number }>>;

const store = createStore<Places>("kanji-sakura-lesson", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          ([level, place]) =>
            isRecord(place) &&
            typeof place.at === "number" &&
            findKanji(String(place.kanji))?.level === level,
        ),
      )
    : {},
);

export const usePlaces = store.use;

export function savePlace(item: KanjiEntry) {
  if (store.read()[item.level]?.kanji !== item.kanji) {
    store.write({
      ...store.read(),
      [item.level]: { kanji: item.kanji, at: Date.now() },
    });
  }
}

export function kanjiOf(level: WordLevel, chapter?: number) {
  return kanjiList.filter(
    (item) => item.level === level && (!chapter || item.chapter === chapter),
  );
}

export function isKanjiStudied(progress: Progress, item: KanjiEntry) {
  return item.words.every((word) => isLearned(progress, word));
}

// Where a lesson opens: the kanji asked for, then the place it was left, then
// the first kanji that is not studied yet.
export function lessonStart(
  level: WordLevel,
  asked: { chapter?: number; kanji?: string | null },
  places: Places,
  progress: Progress,
): KanjiEntry {
  const wanted = asked.kanji ? findKanji(asked.kanji) : undefined;
  if (wanted) {
    return wanted;
  }

  const inChapter = kanjiOf(level, asked.chapter);
  const list = inChapter.length ? inChapter : kanjiOf(level);
  const left = findKanji(places[level]?.kanji ?? "");
  return (
    (left && list.includes(left) ? left : undefined) ??
    list.find((item) => !isKanjiStudied(progress, item)) ??
    list[0]
  );
}

export function lessonHref(level: WordLevel, item?: KanjiEntry) {
  return `/study?level=${item?.level ?? level}${item ? `&kanji=${item.kanji}` : ""}`;
}
