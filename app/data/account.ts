import {
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { doc, runTransaction, serverTimestamp, writeBatch } from "firebase/firestore/lite";
import type { AppLanguage } from "../components/PreferencesProvider";
import { readAccount, setSyncState, writeAccount } from "./accountState";
import { auth, db } from "./firebase";
import { merge, savedParts, type Saved } from "./merge";
import { NAME_LENGTH } from "./profile";
import { deleteReports } from "./reports";
import { isRecord, onEdit, readSaved, writeSaved } from "./store";

const EDIT_DELAY = 3_000;
const OPEN_DELAY = 60_000;

// Never sent to the account, but still about the learner.
const deviceOnly = [
  "kanji-sakura-quiz",
  "kanji-sakura-level",
  "kanji-sakura-summary",
  "kanji-sakura-explored",
];

// Refused until the owner publishes the newest firestore.rules. That must not
// stop a learner from saving the rest, signing out or deleting the account.
const newParts = [
  "lesson", "bookmarks", "settings", "difficult", "tests",
  "skills", "mistakes", "notes", "collections",
];
const isRefused = (error: unknown) =>
  isRecord(error) && error.code === "permission-denied";

const OWNER_KEY = "kanji-sakura-sync-owner";
const baseKey = (name: string) => `kanji-sakura-sync-${name}`;
const partDoc = (uid: string, name: string) => doc(db, "users", uid, "saves", name);

function parse(text: unknown): Saved {
  try {
    const value: unknown = JSON.parse(String(text));
    return isRecord(value) ? value : {};
  } catch {
    return {};
  }
}

// Two open tabs must not sync at the same time.
async function alone(work: () => Promise<void>) {
  if (navigator.locks) {
    await navigator.locks.request("kanji-sakura-sync", work);
  } else {
    await work();
  }
}

function forgetSync() {
  savedParts.forEach(({ name }) => writeSaved(baseKey(name), null));
  writeSaved(OWNER_KEY, null);
}

function clearDevice() {
  savedParts.forEach(({ key }) => writeSaved(key, null));
  deviceOnly.forEach((key) => writeSaved(key, null));
  forgetSync();
}

async function syncPart(uid: string, { name, key, resolve }: (typeof savedParts)[number]) {
  const local = readSaved(key);
  const base = readSaved(baseKey(name));
  const ref = partDoc(uid, name);

  const merged = await runTransaction(db, async (transaction) => {
    const saved = await transaction.get(ref);
    const remote = saved.exists() ? parse(saved.data().text) : {};
    const next = merge(base, local, remote, resolve);

    if (JSON.stringify(next) !== JSON.stringify(remote)) {
      transaction.set(ref, {
        text: JSON.stringify(next),
        updated: serverTimestamp(),
      });
    }
    return next;
  });

  // The learner may have answered something while this was on its way.
  if (auth.currentUser?.uid === uid) {
    writeSaved(baseKey(name), merged);
    writeSaved(key, merge(local, readSaved(key), merged, (here) => here));
  }
}

async function syncNow(user: User) {
  let complete = true;
  setSyncState("saving");
  try {
    await alone(async () => {
      // Someone else used this device: never mix their data into this account.
      const owner = readSaved(OWNER_KEY).uid;
      if (owner && owner !== user.uid) {
        clearDevice();
      }
      writeSaved(OWNER_KEY, { uid: user.uid });
      // One part that fails must not hold back the others.
      const results = await Promise.allSettled(
        savedParts.map((part) => syncPart(user.uid, part)),
      );
      for (const [index, result] of results.entries()) {
        if (result.status === "rejected") {
          if (!isRefused(result.reason) || !newParts.includes(savedParts[index].name)) {
            throw result.reason;
          }
          complete = false;
        }
      }
    });
    setSyncState(complete ? "saved" : "failed");
  } catch (error) {
    setSyncState("failed");
    throw error;
  }
}

let started = false;

export function startSync() {
  if (started) {
    return;
  }
  started = true;

  let timer = 0;
  let lastOpen = 0;

  const sync = () => {
    window.clearTimeout(timer);
    timer = 0;
    if (auth.currentUser) {
      syncNow(auth.currentUser).catch(() => {});
    }
  };

  onAuthStateChanged(auth, (user) => {
    if (user) {
      const account = readAccount();
      if (account?.uid !== user.uid) {
        writeAccount({ uid: user.uid, email: user.email ?? "" });
      }
      lastOpen = Date.now();
      sync();
    } else if (readAccount()) {
      writeAccount(null);
    }
  });

  onEdit((key) => {
    if (savedParts.some((part) => part.key === key)) {
      window.clearTimeout(timer);
      timer = window.setTimeout(sync, EDIT_DELAY);
    }
  });

  window.addEventListener("online", sync);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      // Leaving the app: send what is still waiting.
      if (timer) {
        sync();
      }
    } else if (Date.now() - lastOpen > OPEN_DELAY) {
      lastOpen = Date.now();
      sync();
    }
  });
}

export async function signInWithGoogle(language: AppLanguage) {
  auth.languageCode = language;
  const { user } = await signInWithPopup(
    auth,
    new GoogleAuthProvider(),
    browserPopupRedirectResolver,
  );
  return user;
}

export async function signInWithEmail(email: string, password: string) {
  return (await signInWithEmailAndPassword(auth, email, password)).user;
}

export async function signUpWithEmail(email: string, password: string) {
  return (await createUserWithEmailAndPassword(auth, email, password)).user;
}

export async function resetPassword(email: string, language: AppLanguage) {
  auth.languageCode = language;
  await sendPasswordResetEmail(auth, email);
}

// Fetches the account's data. A Google account can fill in a missing name.
export async function openAccount(user: User) {
  startSync();
  await syncNow(user);

  const profile = readSaved("kanji-sakura-profile");
  const newName = (user.displayName ?? "").slice(0, NAME_LENGTH);
  if (!profile.name && newName) {
    writeSaved("kanji-sakura-profile", {
      name: newName,
      avatar: profile.avatar ?? "sakura",
    });
    await syncNow(user);
  }
}

// Saves everything first, so nothing is lost when the device is cleared.
export async function leaveAccount() {
  await auth.authStateReady();
  if (auth.currentUser) {
    await syncNow(auth.currentUser);
    await signOut(auth);
  }
  writeAccount(null);
  clearDevice();
}

// The learned words stay on this device; the account and its copy are removed.
export async function removeAccount() {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw Object.assign(new Error(), { code: "auth/requires-recent-login" });
  }

  const signedInAt = Date.parse(user.metadata.lastSignInTime ?? "");
  if (!(Date.now() - signedInAt < 4 * 60_000)) {
    // Firebase would refuse later, after the data is already gone.
    throw Object.assign(new Error(), { code: "auth/requires-recent-login" });
  }

  await alone(async () => {
    await deleteReports(user.uid).catch((error) => {
      if (!isRefused(error)) {
        throw error;
      }
    });
    const batch = writeBatch(db);
    savedParts.forEach(({ name }) => batch.delete(partDoc(user.uid, name)));
    await batch.commit();
    await deleteUser(user);
  });
  writeAccount(null);
  forgetSync();
}
