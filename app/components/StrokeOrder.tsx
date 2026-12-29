"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useText } from "./Text";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SECONDS = 0.5;

export default function StrokeOrder({ kanji }: { kanji: string }) {
  const text = useText();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [paths, setPaths] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
    }
  }, [open]);

  async function show() {
    setOpen(true);
    setFailed(false);
    setRound((value) => value + 1);

    try {
      const code = kanji.codePointAt(0)!.toString(16);
      const response = await fetch(`${base}/strokes/${code}.json`);
      if (!response.ok) {
        throw new Error("missing");
      }
      setPaths(await response.json());
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-2 text-sm font-black text-rose-800 transition hover:bg-rose-100"
      >
        <Icon name="practice" className="h-5 w-5" />
        {text("strokes")}
      </button>

      {open ? (
        <dialog
          ref={dialog}
          aria-label={`${kanji} ${text("strokes")}`}
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              event.currentTarget.close();
            }
          }}
          className="m-auto w-[min(22rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-stone-950 backdrop:bg-black/40"
        >
          <div className="p-5 text-center">
            <h2 className="text-xl font-black">{text("strokes")}</h2>
            {failed ? (
              <p className="py-10 font-bold text-stone-600">
                {text("strokesOffline")}
              </p>
            ) : (
              <>
                <svg
                  key={round}
                  viewBox="0 0 109 109"
                  role="img"
                  aria-label={kanji}
                  className="mt-4 aspect-square w-full rounded-2xl bg-rose-50"
                >
                  <path
                    d="M54.5 4v101M4 54.5h101"
                    className="stroke-rose-200"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                  />
                  {paths?.map((path, index) => (
                    <path key={`g${index}`} d={path} className="stroke-guide" />
                  ))}
                  {paths?.map((path, index) => (
                    <path
                      key={index}
                      d={path}
                      pathLength={1}
                      className="stroke-draw"
                      style={{ animationDelay: `${0.3 + index * SECONDS}s` }}
                    />
                  ))}
                </svg>
                <p className="mt-3 font-black text-rose-700">
                  {paths ? text("strokeCount", { n: paths.length }) : "\u00a0"}
                </p>
              </>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={show}
                className="rounded-xl bg-rose-700 px-3 py-3 font-black text-white"
              >
                {text("playAgain")}
              </button>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="rounded-xl border border-rose-200 bg-white px-3 py-3 font-black text-stone-950"
              >
                {text("close")}
              </button>
            </div>
            <p className="mt-4 text-xs text-stone-500">
              <a href="https://kanjivg.tagaini.net" className="underline">
                {text("strokeCredit")}
              </a>
            </p>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
