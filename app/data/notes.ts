import { createStore, isRecord } from "./store";

// The learner's own words about a kanji or a word. They are kept apart from the
// content of the app and are only ever saved to the learner's own account.
export type Note = { text: string; at: number };
export type Notes = Record<string, Note>;

export const NOTE_LENGTH = 2000;
// The account takes about 1 MB for each part, and Burmese needs 3 bytes a letter.
const LARGEST = 700_000;

const store = createStore<Notes>("kanji-sakura-notes", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, Note] =>
            isRecord(entry[1]) &&
            typeof entry[1].text === "string" &&
            typeof entry[1].at === "number",
        ),
      )
    : {},
);

export const useNotes = store.use;

// False when there is no room left. An empty note is removed.
export function saveNote(item: string, text: string) {
  const { [item]: old, ...rest } = store.read();
  const kept = text.slice(0, NOTE_LENGTH);
  if (!kept.trim()) {
    if (old) {
      store.write(rest);
    }
    return true;
  }
  if (old?.text === kept) {
    return true;
  }
  const next = { ...rest, [item]: { text: kept, at: Date.now() } };
  if (
    kept.length > (old?.text.length ?? 0) &&
    new TextEncoder().encode(JSON.stringify(next)).length > LARGEST
  ) {
    return false;
  }
  store.write(next);
  return true;
}

// Both devices changed the same note: keep both texts, nothing is thrown away.
export function joinNotes(local: unknown, remote: unknown) {
  if (!isRecord(local) || !isRecord(remote)) {
    return remote;
  }
  const here = String(local.text);
  const there = String(remote.text);
  if (there.includes(here)) {
    return remote;
  }
  const at = Math.max(Number(local.at), Number(remote.at));
  return { text: here.includes(there) ? here : `${there}\n---\n${here}`, at };
}
