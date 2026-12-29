import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
} from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore/lite";
import { readAccount } from "./accountState";

// These values are public in every Firebase web app. What protects the data
// is firestore.rules.
const app = initializeApp({
  apiKey: "AIzaSyD0VZNE6K7D1M2xPUhWqjV0zFzCSEa7ZL0",
  authDomain: "kanji-sakura.firebaseapp.com",
  projectId: "kanji-sakura",
  storageBucket: "kanji-sakura.firebasestorage.app",
  messagingSenderId: "677335797203",
  appId: "1:677335797203:web:c23bdc84770a1d35317326",
});

export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  // Phones block the Google window unless its code is loaded before the tap.
  // Someone who is signed in already does not need it.
  popupRedirectResolver: readAccount() ? undefined : browserPopupRedirectResolver,
});
export const db = getFirestore(app);

if (process.env.NEXT_PUBLIC_FIREBASE_EMULATOR) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
