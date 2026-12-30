"use client";

import { useEffect, useRef, useState } from "react";
import { pathPoints } from "../data/strokes";
import Icon from "./Icon";
import { loadStrokes } from "./KanjiPicture";
import { useText } from "./Text";
import WritingPad from "./WritingPad";

const SECONDS = 0.5;
const SLOW = 1.4;

function Watch({ kanji }: { kanji: string }) {
  const text = useText();
  const [paths, setPaths] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  const [slow, setSlow] = useState(false);
  const [numbers, setNumbers] = useState(false);
  const [step, setStep] = useState(-1); // -1 = the whole kanji plays

  useEffect(() => {
    let here = true;
    loadStrokes(kanji).then(
      (strokes) => {
        if (here) {
          setPaths(strokes);
          setFailed(false);
        }
      },
      () => here && setFailed(true),
    );
    return () => {
      here = false;
    };
  }, [kanji, round]);

  function play(slowly = slow) {
    setSlow(slowly);
    setStep(-1);
    setRound((value) => value + 1);
  }

  const total = paths?.length ?? 0;
  const shown = step < 0 ? (paths ?? []) : (paths ?? []).slice(0, step);
  const pace = slow ? SLOW : SECONDS;
  const small = "min-h-11 rounded-xl px-3 py-2 text-sm font-black disabled:opacity-40";
  const toggle = (on: boolean) => `${small} ${on ? "bg-rose-700 text-white" : "bg-rose-100 text-stone-950"}`;

  if (failed) {
    return (
      <>
        <p className="py-10 font-bold leading-7 text-stone-600">{text("strokesOffline")}</p>
        <button type="button" onClick={() => play()} className={`${small} bg-rose-700 text-white`}>
          {text("playAgain")}
        </button>
      </>
    );
  }

  return (
    <>
      <svg
        key={round}
        viewBox="0 0 109 109"
        role="img"
        aria-label={kanji}
        className="aspect-square w-full rounded-2xl bg-rose-50"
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
        {shown.map((path, index) => (
          <path
            key={index}
            d={path}
            pathLength={1}
            className="stroke-draw"
            style={
              step < 0
                ? { animationDelay: `${0.3 + index * pace}s`, animationDuration: `${pace * 0.9}s` }
                : index < step - 1
                  ? { animation: "none", strokeDashoffset: 0 }
                  : undefined
            }
          />
        ))}
        {numbers
          ? shown.map((path, index) => {
              const [[x, y]] = pathPoints(path);
              return (
                <text
                  key={`n${index}`}
                  x={Math.max(3, x - 5)}
                  y={Math.max(8, y - 1)}
                  fontSize="8"
                  fontWeight="800"
                  className="fill-rose-700"
                >
                  {index + 1}
                </text>
              );
            })
          : null}
      </svg>
      <p role="status" className="mt-2 font-black leading-7 text-rose-700">
        {!paths
          ? "\u00a0"
          : step < 0
            ? text("strokeCount", { n: total })
            : text("strokeOf", { n: step, total })}
      </p>
      <div className="mt-2 grid grid-cols-[auto_1fr_auto] gap-2">
        <button
          type="button"
          aria-label={text("stepBack")}
          disabled={step === 0}
          onClick={() => setStep((step < 0 ? total : step) - 1)}
          className={`${small} min-w-12 bg-rose-100 text-stone-950`}
        >
          ◀
        </button>
        <button type="button" onClick={() => play()} className={`${small} bg-rose-700 text-white`}>
          {text("playAgain")}
        </button>
        <button
          type="button"
          aria-label={text("stepOn")}
          disabled={step === total}
          onClick={() => setStep(step < 0 ? 1 : step + 1)}
          className={`${small} min-w-12 bg-rose-100 text-stone-950`}
        >
          ▶
        </button>
      </div>
      <div className="mt-2 flex justify-center gap-2">
        <button type="button" aria-pressed={slow} onClick={() => play(!slow)} className={toggle(slow)}>
          {text("slowly")}
        </button>
        <button
          type="button"
          aria-pressed={numbers}
          onClick={() => setNumbers(!numbers)}
          className={toggle(numbers)}
        >
          {text("numbers")}
        </button>
      </div>
    </>
  );
}

export default function StrokeOrder({ kanji }: { kanji: string }) {
  const text = useText();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-rose-50 px-3 py-2 text-sm font-black text-rose-800 transition hover:bg-rose-100"
      >
        <Icon name="practice" className="h-5 w-5" />
        {text("strokes")}
      </button>

      {open ? (
        <dialog
          ref={dialog}
          aria-label={`${kanji} ${text("strokes")}`}
          onClose={() => {
            setOpen(false);
            setWriting(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              event.currentTarget.close();
            }
          }}
          className="m-auto max-h-[calc(100dvh-1rem)] w-[min(22rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-stone-950 backdrop:bg-black/40"
        >
          <div className="p-4 text-center">
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-2xl bg-rose-100 p-1">
              {[false, true].map((value) => (
                <button
                  key={String(value)}
                  type="button"
                  aria-pressed={writing === value}
                  onClick={() => setWriting(value)}
                  className={`min-h-11 rounded-xl px-2 py-1 text-sm font-black ${
                    writing === value ? "bg-white text-rose-800" : "text-stone-700"
                  }`}
                >
                  {text(value ? "writeStrokes" : "watchStrokes")}
                </button>
              ))}
            </div>
            {writing ? <WritingPad kanji={kanji} /> : <Watch kanji={kanji} />}
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="mt-3 min-h-11 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 font-black text-stone-950"
            >
              {text("close")}
            </button>
            <p className="mt-3 text-xs leading-6 text-stone-500">
              {writing ? `${text("writeCheck")} ` : null}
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
