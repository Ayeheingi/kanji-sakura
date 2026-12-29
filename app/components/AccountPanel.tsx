"use client";

import Link from "next/link";
import { useState } from "react";
import { accountError } from "../data/accountErrors";
import { useAccount, useSyncState } from "../data/accountState";
import { useText } from "./Text";
import type { UiKey } from "../data/uiText";

const lightButton =
  "rounded-full bg-white px-5 py-3 text-sm font-black text-rose-800 disabled:opacity-60";
const mainButton =
  "rounded-full bg-rose-700 px-5 py-3 text-sm font-black text-white hover:bg-rose-800 disabled:opacity-60";

export default function AccountPanel() {
  const text = useText();
  const account = useAccount();
  const sync = useSyncState();
  const [asking, setAsking] = useState<"" | "leave" | "remove">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<UiKey | "">("");

  if (!account) {
    return (
      <div className="mt-5 border-t border-rose-200 pt-4">
        <p className="text-sm leading-6 text-stone-700">{text("guestNote")}</p>
        <p className="mt-1 text-sm leading-6 text-stone-700">{text("accountWhy")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/account?new=1" className={mainButton}>
            {text("signUp")}
          </Link>
          <Link href="/account" className={lightButton}>
            {text("signIn")}
          </Link>
        </div>
      </div>
    );
  }

  async function run() {
    setBusy(true);
    setError("");
    try {
      const { leaveAccount, removeAccount } = await import("../data/account");
      await (asking === "leave" ? leaveAccount() : removeAccount());
    } catch (reason) {
      setError(accountError(reason));
    }
    setAsking("");
    setBusy(false);
  }

  return (
    <div className="mt-5 border-t border-rose-200 pt-4">
      <p role="status" className="text-sm font-bold leading-6 text-stone-700">
        {text(
          sync === "saved"
            ? "syncSaved"
            : sync === "failed"
              ? "syncFailed"
              : "syncSaving",
        )}
      </p>
      {asking ? (
        <p className="mt-2 leading-7 text-stone-950">
          {text(asking === "leave" ? "signOutNote" : "deleteSure")}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 font-bold leading-7 text-rose-800">
          {text(error)}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {asking ? (
          <>
            <button type="button" disabled={busy} onClick={run} className={mainButton}>
              {text(busy ? "pleaseWait" : asking === "leave" ? "signOut" : "yesDelete")}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setAsking("")}
              className={lightButton}
            >
              {text("cancel")}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setAsking("leave")} className={lightButton}>
              {text("signOut")}
            </button>
            <button
              type="button"
              onClick={() => setAsking("remove")}
              className="px-3 py-3 text-sm font-bold text-rose-800 underline"
            >
              {text("deleteAccount")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
