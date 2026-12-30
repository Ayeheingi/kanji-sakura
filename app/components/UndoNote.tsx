"use client";

import { forgetTap, undoTap, useLastTap } from "../data/bookmarks";
import { useTrail } from "../data/explore";
import { useText } from "./Text";

// Says for a moment what was saved or removed, with the way to take it back.
// An open panel covers the page, so it shows its own.
export default function UndoNote({ inPanel = false }: { inPanel?: boolean }) {
  const text = useText();
  const tap = useLastTap();
  const panelOpen = useTrail().length > 0;

  return (
    <div
      role="status"
      className={`pointer-events-none inset-x-0 z-50 flex justify-center px-4 ${
        inPanel ? "absolute bottom-24" : "fixed bottom-24 md:bottom-8"
      }`}
    >
      {tap && panelOpen === inPanel ? (
        <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-2xl bg-stone-950 py-1 pl-4 pr-1 text-sm font-bold text-stone-50 shadow-lg">
          <span className="min-w-0 truncate leading-8">
            {text(tap.saved ? "savedNow" : "removedNow", {
              item: tap.item.slice(tap.item.indexOf(":") + 1),
            })}
          </span>
          <button
            type="button"
            onClick={undoTap}
            className="min-h-11 shrink-0 rounded-xl px-3 font-black underline underline-offset-4"
          >
            {text("undo")}
          </button>
          <button
            type="button"
            aria-label={text("close")}
            onClick={forgetTap}
            className="min-h-11 min-w-11 shrink-0 rounded-xl font-black"
          >
            ✕
          </button>
        </div>
      ) : null}
    </div>
  );
}
