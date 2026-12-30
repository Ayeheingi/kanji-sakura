import { useSyncExternalStore } from "react";
import {
  FOUND,
  readCollections,
  removeFromAll,
  restoreCollections,
  setInCollection,
  type Collections,
} from "./collections";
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

// Newest first, without the "kanji:" or "word:" in front.
export function savedOf(bookmarks: Bookmarks, kind: "kanji" | "word") {
  return Object.entries(bookmarks)
    .filter(([item]) => item.startsWith(`${kind}:`))
    .sort((left, right) => right[1] - left[1])
    .map(([item]) => item.slice(kind.length + 1));
}

// The last tap, for a moment, so that it can be taken back.
type Tap = { item: string; saved: boolean; before: Bookmarks; lists: Collections };
const UNDO_TIME = 6_000;
const listeners = new Set<() => void>();
let tap: Tap | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function setTap(next: Tap | null) {
  clearTimeout(timer);
  tap = next;
  if (next) {
    timer = setTimeout(() => setTap(null), UNDO_TIME);
  }
  listeners.forEach((listener) => listener());
}

export const useLastTap = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => tap,
    () => null,
  );

export const forgetTap = () => setTap(null);

export function undoTap() {
  if (tap) {
    const { item, before } = tap;
    const rest = { ...store.read() };
    delete rest[item];
    store.write(item in before ? { ...rest, [item]: before[item] } : rest);
    restoreCollections(tap.lists);
    setTap(null);
  }
}

// `found` = saved while looking around.
export function toggleBookmark(item: string, found = false) {
  const before = store.read();
  const lists = readCollections();
  const next = { ...before };
  if (item in next) {
    delete next[item];
    removeFromAll(item);
  } else {
    next[item] = Date.now();
    if (found) {
      setInCollection(FOUND, item, true);
    }
  }
  store.write(next);
  setTap({ item, saved: item in next, before, lists });
}

// Putting something in a list also saves it.
export function keepIn(id: string, item: string, inside: boolean) {
  if (inside && !(item in store.read())) {
    store.write({ ...store.read(), [item]: Date.now() });
  }
  setInCollection(id, item, inside);
  setTap(null); // what was done since must not be taken back with it
}
