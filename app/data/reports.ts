import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore/lite";
import { auth, db } from "./firebase";

export type ReportPart = "reading" | "meaning" | "sentence" | "strokes" | "other";
export const NOTE_LENGTH = 500;

// One report for each learner and item: sending again replaces the first one.
export async function sendReport(item: string, part: ReportPart, note: string) {
  await auth.authStateReady();
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw Object.assign(new Error(), { code: "auth/requires-recent-login" });
  }
  await setDoc(doc(db, "reports", `${uid}_${item}`), {
    uid,
    item,
    part,
    note: note.trim().slice(0, NOTE_LENGTH),
    created: serverTimestamp(),
  });
}

export async function deleteReports(uid: string) {
  const mine = await getDocs(query(collection(db, "reports"), where("uid", "==", uid)));
  await Promise.all(mine.docs.map((item) => deleteDoc(item.ref)));
}
