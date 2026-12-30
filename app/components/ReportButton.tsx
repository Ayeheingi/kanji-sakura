"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { useAccount } from "../data/accountState";
import type { ReportPart } from "../data/reports";
import { useText } from "./Text";

const parts: ReportPart[] = ["reading", "meaning", "sentence", "strokes", "other"];

// Tells the owner of the app about a mistake in a kanji or a word.
export default function ReportButton({ item }: { item: string }) {
  const text = useText();
  const id = useId();
  const signedIn = useAccount() !== null;
  const [open, setOpen] = useState(false);
  const [part, setPart] = useState<ReportPart>("meaning");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"" | "sending" | "sent" | "failed">("");
  const name = item.slice(item.indexOf(":") + 1);

  async function send(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    try {
      const { sendReport } = await import("../data/reports");
      await sendReport(item, part, note);
      setState("sent");
      setNote("");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <p role="status" className="font-bold leading-7 text-rose-700">
        {text("reportSent")}
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="min-h-11 text-sm font-bold text-stone-600 underline underline-offset-4"
      >
        {text("report", { item: name })}
      </button>
      {!open ? null : signedIn ? (
        <form
          onSubmit={send}
          className="mt-2 rounded-2xl border border-rose-200 bg-white p-4 text-left"
        >
          <fieldset>
            <legend className="font-black text-stone-950">{text("reportWhat")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {parts.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={part === value}
                  onClick={() => setPart(value)}
                  className={`min-h-11 rounded-xl px-4 py-2 text-sm font-black ${
                    part === value ? "bg-rose-700 text-white" : "bg-rose-50 text-stone-950"
                  }`}
                >
                  {text(`report_${value}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor={id} className="mt-4 block font-black text-stone-950">
            {text("reportNote")}
          </label>
          <textarea
            id={id}
            value={note}
            required
            maxLength={500}
            rows={3}
            onChange={(event) => setNote(event.target.value)}
            className="mt-2 w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-base text-stone-950"
          />
          <p className="mt-1 text-sm leading-6 text-stone-600">{text("reportPrivacy")}</p>
          {state === "failed" ? (
            <p role="alert" className="mt-2 font-bold leading-7 text-rose-700">
              {text("reportFailed")}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={state === "sending" || !note.trim()}
            className="mt-3 min-h-11 rounded-full bg-rose-700 px-6 py-3 text-sm font-black text-white disabled:opacity-50"
          >
            {text("reportSend")}
          </button>
        </form>
      ) : (
        <p className="mt-1 leading-7 text-stone-700">
          {text("reportSignIn")}{" "}
          <Link href="/account" className="font-black text-rose-700 underline">
            {text("signIn")}
          </Link>
        </p>
      )}
    </div>
  );
}
