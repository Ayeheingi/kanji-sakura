"use client";

import { useEffect, useId, useRef, useState } from "react";
import { NOTE_LENGTH, saveNote, useNotes } from "../data/notes";
import { useText } from "./Text";

const PAUSE = 500;

// The learner's own note, next to the content of the app and never mixed with
// it. It saves itself while typing, so leaving the page loses nothing.
export default function NoteEditor({ item, cover = false }: { item: string; cover?: boolean }) {
  const text = useText();
  const id = useId();
  const note = useNotes()[item]?.text ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const [state, setState] = useState<"" | "saving" | "saved" | "full">("");
  // A note can hold the answer, so it stays closed where answers are hidden.
  const [closed, setClosed] = useState(cover);
  const waiting = useRef<string | null>(null);

  // What was typed last is saved when the editor goes away.
  useEffect(() => {
    const save = () => {
      if (waiting.current !== null) {
        saveNote(item, waiting.current);
        waiting.current = null;
      }
    };
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [item]);

  useEffect(() => {
    if (draft === null || waiting.current === null) {
      return;
    }
    const timer = setTimeout(() => {
      waiting.current = null;
      setState(saveNote(item, draft) ? "saved" : "full");
    }, PAUSE);
    return () => clearTimeout(timer);
  }, [draft, item]);

  if (draft === null) {
    if (note && closed) {
      return (
        <button
          type="button"
          onClick={() => setClosed(false)}
          className="min-h-11 rounded-lg bg-rose-100 px-4 py-1 text-sm font-black text-rose-800"
        >
          {text("showNote")}
        </button>
      );
    }
    return note ? (
      <section className="rounded-2xl border border-dashed border-rose-300 bg-rose-50 p-4 text-left">
        <h3 className="text-sm font-black leading-6 text-stone-600">{text("myNote")}</h3>
        <p className="mt-1 whitespace-pre-wrap break-words leading-7 text-stone-950">{note}</p>
        <button
          type="button"
          onClick={() => setDraft(note)}
          className="min-h-11 text-sm font-black text-rose-700 underline underline-offset-4"
        >
          {text("edit")}
        </button>
      </section>
    ) : (
      <button
        type="button"
        onClick={() => setDraft("")}
        className="min-h-11 justify-self-start text-sm font-black text-rose-700 underline underline-offset-4"
      >
        {text("addNote")}
      </button>
    );
  }

  return (
    <section className="rounded-2xl border border-dashed border-rose-300 bg-rose-50 p-4 text-left">
      <label htmlFor={id} className="text-sm font-black leading-6 text-stone-600">
        {text("myNote")}
      </label>
      <textarea
        id={id}
        value={draft}
        rows={4}
        maxLength={NOTE_LENGTH}
        autoFocus
        placeholder={text("noteHint")}
        onChange={(event) => {
          waiting.current = event.target.value;
          setDraft(event.target.value);
          setState("saving");
        }}
        className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-base leading-7 text-stone-950"
      />
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="text-sm leading-7 text-stone-600">
          {state === "saving"
            ? text("noteSaving")
            : state === "saved"
              ? text("noteSaved")
              : state === "full"
                ? text("noteFull")
                : ""}
        </p>
        <button
          type="button"
          onClick={() => {
            const kept = saveNote(item, draft);
            waiting.current = null;
            setState(kept ? "" : "full");
            if (kept) {
              setDraft(null);
            }
          }}
          className="min-h-11 shrink-0 rounded-full bg-rose-700 px-5 text-sm font-black text-white"
        >
          {text("noteDone")}
        </button>
      </div>
    </section>
  );
}
