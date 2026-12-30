import { useSyncExternalStore } from "react";
import { createStore, isRecord } from "./store";

// Looking around from a lesson. The path ("kanji:制", "word:制度", ...) is kept in
// the browser history, so Back goes one kanji back, the page below never moves,
// and a reload opens the same place. Nothing here touches the progress.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function readTrail(): string {
  const state: unknown = window.history.state;
  return isRecord(state) && typeof state.explore === "string" ? state.explore : "";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

const split = (trail: string) => trail.split(" ").filter(Boolean);

export function useTrail() {
  return split(useSyncExternalStore(subscribe, readTrail, () => ""));
}

export function explore(item: string) {
  const trail = split(readTrail());
  if (trail.at(-1) === item) {
    return;
  }
  window.history.pushState({ explore: [...trail, item].join(" ") }, "");
  const others = Object.entries(history.read()).filter(([other]) => other !== item);
  history.write(Object.fromEntries([[item, Date.now()], ...others].slice(0, KEPT)));
  notify();
}

// Back to the item at this place in the path; 0 closes the panel.
export function exploreBackTo(length: number) {
  const steps = split(readTrail()).length - length;
  if (steps > 0) {
    window.history.go(-steps);
  }
}

// What was looked at last, on this device only.
const KEPT = 50;
const history = createStore<Record<string, number>>("kanji-sakura-explored", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, number] => typeof entry[1] === "number",
        ),
      )
    : {},
);

export const useExplored = history.use;
export const clearExplored = () => history.write({});
