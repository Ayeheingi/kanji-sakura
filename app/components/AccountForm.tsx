"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { accountError } from "../data/accountErrors";
import { useAccount } from "../data/accountState";
import { usePreferences } from "./PreferencesProvider";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";
import type { UiKey } from "../data/uiText";

type Mode = "signIn" | "signUp" | "reset";

const loadAccount = () => import("../data/account");
type AccountCode = Awaited<ReturnType<typeof loadAccount>>;

const field =
  "mt-2 w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-lg font-bold";
const mainButton =
  "w-full rounded-full bg-rose-700 px-6 py-4 font-black text-white transition hover:bg-rose-800 disabled:opacity-60";

export default function AccountForm() {
  const text = useText();
  const { language } = usePreferences();
  const router = useRouter();
  const account = useAccount();
  const isNew = useSearchParams().get("new") === "1";
  const [mode, setMode] = useState<Mode>(isNew ? "signUp" : "signIn");
  const [code, setCode] = useState<AccountCode | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<UiKey | "">("");
  const [sent, setSent] = useState(false);

  // Loaded early: browsers block the Google window unless it opens at once.
  useEffect(() => {
    let open = true;
    const load = () =>
      loadAccount()
        .then((loaded) => {
          if (open) {
            setCode(loaded);
            setError("");
          }
        })
        .catch(() => open && setError("errorOffline"));

    load();
    window.addEventListener("online", load);
    return () => {
      open = false;
      window.removeEventListener("online", load);
    };
  }, []);

  // Already signed in, here or in another tab.
  useEffect(() => {
    if (account && !busy) {
      router.replace("/profile");
    }
  }, [account, busy, router]);

  function change(next: Mode) {
    setMode(next);
    setError("");
    setSent(false);
  }

  async function run(work: (loaded: AccountCode) => Promise<User | void>) {
    if (!code) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      const user = await work(code);
      if (user) {
        // Signed in. If the first save fails, it is tried again later.
        await code.openAccount(user).catch(() => {});
      }
    } catch (reason) {
      setError(accountError(reason));
    }
    setBusy(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    run(async (loaded) => {
      if (mode === "reset") {
        await loaded.resetPassword(email.trim(), language);
        setSent(true);
        return;
      }
      return mode === "signUp"
        ? loaded.signUpWithEmail(email.trim(), password)
        : loaded.signInWithEmail(email.trim(), password);
    });
  }

  const waiting = busy || !code;

  return (
    <>
      <div className="text-center">
        <SakuraFlower face className="mx-auto h-24 w-24" />
        <h1 className="mt-3 text-3xl font-black">{text("account")}</h1>
        <p className="mt-2 leading-7 text-stone-600">{text("accountWhy")}</p>
      </div>

      <section className="mt-6 rounded-3xl border border-rose-200 bg-white p-5">
        {mode === "reset" ? (
          <h2 className="text-xl font-black">{text("forgot")}</h2>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-rose-100 p-1">
              {(["signIn", "signUp"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={mode === item}
                  onClick={() => change(item)}
                  className={`min-h-11 rounded-xl px-2 py-2 text-sm font-black ${
                    mode === item ? "bg-white text-rose-800" : "text-stone-700"
                  }`}
                >
                  {text(item)}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={waiting}
              onClick={() => run((loaded) => loaded.signInWithGoogle(language))}
              className="mt-5 flex w-full items-center justify-center gap-3 rounded-full border border-rose-200 bg-white px-6 py-4 font-black text-stone-950 transition hover:bg-rose-50 disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                <path fill="#4285f4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z" />
                <path fill="#34a853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
                <path fill="#fbbc05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
                <path fill="#ea4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8L20 3.2A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z" />
              </svg>
              {text("withGoogle")}
            </button>
            <p className="mt-5 text-center text-sm font-bold text-stone-500">
              {text("orEmail")}
            </p>
          </>
        )}

        <form onSubmit={submit} className="mt-4 grid gap-4">
          <label className="font-black">
            {text("email")}
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={field}
            />
          </label>
          {mode !== "reset" ? (
            <label className="font-black">
              {text("password")}
              <input
                type="password"
                name="password"
                autoComplete={mode === "signUp" ? "new-password" : "current-password"}
                required
                minLength={mode === "signUp" ? 8 : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={field}
              />
              {mode === "signUp" ? (
                <span className="mt-1 block text-sm font-bold text-stone-600">
                  {text("passwordRule")}
                </span>
              ) : null}
            </label>
          ) : null}
          {error ? (
            <p role="alert" className="rounded-xl bg-rose-100 p-3 font-bold leading-7 text-rose-800">
              {text(error)}
            </p>
          ) : null}
          {sent ? (
            <p role="status" className="rounded-xl bg-rose-50 p-3 font-bold leading-7">
              {text("resetSent")}
            </p>
          ) : null}
          <button type="submit" disabled={waiting} className={mainButton}>
            {text(busy ? "pleaseWait" : mode === "reset" ? "sendReset" : mode)}
          </button>
        </form>

        {mode !== "signUp" ? (
          <button
            type="button"
            onClick={() => change(mode === "reset" ? "signIn" : "reset")}
            className="mt-4 w-full py-2 text-sm font-bold text-rose-700 underline"
          >
            {text(mode === "reset" ? "backToSignIn" : "forgot")}
          </button>
        ) : null}
      </section>

      <p className="mt-4 text-sm leading-6 text-stone-600">
        {text("guestKeeps")} {text("accountData")}
      </p>
      <Link
        href="/profile"
        className="mt-4 block py-2 text-center font-black text-rose-700 underline"
      >
        {text("stayGuest")}
      </Link>
    </>
  );
}
