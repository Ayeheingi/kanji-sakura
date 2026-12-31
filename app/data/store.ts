import { useSyncExternalStore } from "react";

const listeners = new Map<string, Set<() => void>>();
const editListeners = new Set<(key: string) => void>();

function notify(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

// Hears every change the learner makes, but not the ones a sync brings in.
export function onEdit(listener: (key: string) => void) {
  editListeners.add(listener);
  return () => {
    editListeners.delete(listener);
  };
}

// null = nothing there, or damaged. That is not the same as an empty save, which
// says that the learner removed everything.
export function loadSaved(key: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

export const readSaved = (key: string) => loadSaved(key) ?? {};

// What this device and the account had in common after the last sync.
export const baseKey = (key: string) => key.replace("kanji-sakura-", "kanji-sakura-sync-");

export function writeSaved(key: string, value: Record<string, unknown> | null) {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    return false;
  }
  notify(key);
  return true;
}

// A value saved on this device only. `clean` turns whatever was saved into a
// valid value, so a damaged save can never break the app.
export function createStore<T>(key: string, empty: T, clean: (value: unknown) => T) {
  let savedText: string | null = null;
  let saved = empty;

  function read() {
    let text: string | null;

    try {
      text = window.localStorage.getItem(key);
    } catch {
      return saved;
    }

    if (text !== savedText) {
      savedText = text;
      try {
        saved = text === null ? empty : clean(JSON.parse(text));
      } catch {
        saved = empty;
      }
    }

    return saved;
  }

  function write(next: T) {
    // Starting again after a lost or damaged save: the account must not take
    // what is missing here for something the learner removed.
    if (loadSaved(key) === null) {
      writeSaved(baseKey(key), null);
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage is full or blocked: keep the value until the app closes.
      saved = next;
    }
    notify(key);
    editListeners.forEach((listener) => listener(key));
  }

  function subscribe(listener: () => void) {
    const group = listeners.get(key) ?? new Set();
    listeners.set(key, group.add(listener));
    window.addEventListener("storage", listener);
    return () => {
      group.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  return {
    read,
    write,
    use: () => useSyncExternalStore(subscribe, read, () => empty),
  };
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
