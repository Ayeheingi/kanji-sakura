import { beforeEach, vi } from "vitest";

// The saved data only needs localStorage, so no browser is started here.
const saved = new Map<string, string>();

vi.stubGlobal("window", {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  },
});

beforeEach(() => {
  saved.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 30, 10));
});
