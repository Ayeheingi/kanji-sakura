import { useSyncExternalStore } from "react";
import { createStore, isRecord } from "./store";

// Who is signed in, remembered on the device. This file stays small: the
// Firebase code in account.ts is only loaded when somebody has an account.
export type Account = { uid: string; email: string };

export const ACCOUNT_KEY = "kanji-sakura-account";

const store = createStore<Account | null>(ACCOUNT_KEY, null, (value) =>
  isRecord(value) && typeof value.uid === "string"
    ? { uid: value.uid, email: typeof value.email === "string" ? value.email : "" }
    : null,
);

export const useAccount = store.use;
export const readAccount = store.read;
export const writeAccount = store.write;

export type SyncState = "waiting" | "saving" | "saved" | "failed";

let syncState: SyncState = "waiting";
const listeners = new Set<() => void>();

export function setSyncState(next: SyncState) {
  syncState = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSyncState() {
  return useSyncExternalStore(
    subscribe,
    () => syncState,
    () => "waiting" as const,
  );
}
