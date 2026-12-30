import { createStore, isRecord } from "./store";

// Saved for later, with the time it was saved. A bookmark never counts as
// studied: it is only a place to come back to.
export type Bookmarks = Record<string, number>;

const store = createStore<Bookmarks>("kanji-sakura-bookmarks", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, number] => typeof entry[1] === "number",
        ),
      )
    : {},
);

export const useBookmarks = store.use;

export function toggleBookmark(item: string) {
  const next = { ...store.read() };
  if (item in next) {
    delete next[item];
  } else {
    next[item] = Date.now();
  }
  store.write(next);
}

// Newest first, without the "kanji:" or "word:" in front.
export function savedOf(bookmarks: Bookmarks, kind: "kanji" | "word") {
  return Object.entries(bookmarks)
    .filter(([item]) => item.startsWith(`${kind}:`))
    .sort((left, right) => right[1] - left[1])
    .map(([item]) => item.slice(kind.length + 1));
}
