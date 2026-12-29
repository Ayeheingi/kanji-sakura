import { useSyncExternalStore } from "react";

// A value saved on this device only. `clean` turns whatever was saved into a
// valid value, so a damaged save can never break the app.
export function createStore<T>(key: string, empty: T, clean: (value: unknown) => T) {
  const listeners = new Set<() => void>();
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
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage is full or blocked: keep the value until the app closes.
      saved = next;
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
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
