"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { saveWriting } from "../data/progress";
import { checkStroke, type Point, type StrokeResult } from "../data/strokes";
import { loadStrokes } from "./KanjiPicture";
import { useText } from "./Text";

const line = (points: Point[]) => points.map(([x, y]) => `${x},${y}`).join(" ");

// Writing by hand. Each stroke is compared with the next one of KanjiVG: its
// place, direction and order. Only writing from memory is saved.
export default function WritingPad({ kanji, onNext }: { kanji: string; onNext?: () => void }) {
  const text = useText();
  const pad = useRef<SVGSVGElement>(null);
  const [strokes, setStrokes] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [written, setWritten] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [helped, setHelped] = useState(false);
  const [guide, setGuide] = useState(false);
  const [hint, setHint] = useState(0);
  const [result, setResult] = useState<StrokeResult | "">("");
  const [drawing, setDrawing] = useState<Point[]>([]);
  const drawn = useRef<Point[]>([]);

  useEffect(() => {
    let here = true;
    loadStrokes(kanji).then(
      (paths) => here && setStrokes(paths),
      () => here && setFailed(true),
    );
    return () => {
      here = false;
    };
  }, [kanji]);

  if (failed) {
    return <p className="py-10 text-center font-bold leading-7 text-stone-600">{text("strokesOffline")}</p>;
  }
  if (!strokes) {
    return <div className="aspect-square w-full" />;
  }

  const total = strokes.length;
  const done = written === total;

  function pointOf(event: PointerEvent): Point {
    const box = pad.current!.getBoundingClientRect();
    return [
      ((event.clientX - box.left) / box.width) * 109,
      ((event.clientY - box.top) / box.height) * 109,
    ];
  }

  function start(event: PointerEvent) {
    if (done || !event.isPrimary) {
      return;
    }
    pad.current!.setPointerCapture(event.pointerId);
    drawn.current = [pointOf(event)];
    setDrawing(drawn.current);
  }

  function move(event: PointerEvent) {
    if (drawn.current.length && event.isPrimary) {
      drawn.current = [...drawn.current, pointOf(event)];
      setDrawing(drawn.current);
    }
  }

  function end() {
    const points = drawn.current;
    drawn.current = [];
    setDrawing([]);
    if (points.length < 2) {
      return;
    }

    const now = checkStroke(points, strokes!, written);
    setResult(now);
    if (now !== "right") {
      setMissed([...new Set([...missed, written])]);
      return;
    }
    setHint(0);
    setWritten(written + 1);
    if (written + 1 === total && !helped && !guide) {
      saveWriting(kanji, missed.length === 0);
    }
  }

  function again() {
    setWritten(0);
    setMissed([]);
    setHelped(guide);
    setHint(0);
    setResult("");
  }

  const small = "min-h-11 rounded-xl px-3 py-2 text-sm font-black";

  return (
    <div>
      <svg
        ref={pad}
        viewBox="0 0 109 109"
        role="img"
        aria-label={text("drawHere")}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={() => {
          drawn.current = [];
          setDrawing([]);
        }}
        className="aspect-square w-full cursor-crosshair touch-none select-none rounded-2xl bg-rose-50"
      >
        <path d="M54.5 4v101M4 54.5h101" className="stroke-rose-200" strokeWidth="0.8" strokeDasharray="3 3" />
        {guide && !done
          ? strokes.slice(written).map((path, index) => (
              <path key={`g${index}`} d={path} className="stroke-guide" />
            ))
          : null}
        {strokes.slice(0, written).map((path, index) => (
          <path
            key={index}
            d={path}
            fill="none"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={done && missed.includes(index) ? "stroke-amber-500" : "stroke-stone-950"}
          />
        ))}
        {hint && !done ? (
          <path key={`h${hint}`} d={strokes[written]} pathLength={1} className="stroke-draw" />
        ) : null}
        {drawing.length > 1 ? (
          <polyline
            points={line(drawing)}
            fill="none"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-rose-700"
          />
        ) : null}
      </svg>

      <p role="status" className="mt-2 min-h-14 text-center font-bold leading-7 text-stone-700">
        {done
          ? text("write_done", { n: missed.length })
          : result
            ? text(`write_${result}`)
            : text("writeCounts")}
        {!done ? (
          <span className="block text-sm text-stone-600">
            {text("strokeOf", { n: written + 1, total })}
          </span>
        ) : null}
      </p>

      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {!done ? (
          <>
            <button
              type="button"
              aria-pressed={guide}
              onClick={() => {
                setGuide(!guide);
                setHelped(true);
              }}
              className={`${small} ${guide ? "bg-rose-700 text-white" : "bg-rose-100 text-stone-950"}`}
            >
              {text("guideOn")}
            </button>
            <button
              type="button"
              onClick={() => {
                setHint(hint + 1);
                setHelped(true);
              }}
              className={`${small} bg-rose-100 text-stone-950`}
            >
              {text("hintStroke")}
            </button>
          </>
        ) : null}
        <button type="button" onClick={again} className={`${small} bg-rose-100 text-stone-950`}>
          {text("startOver")}
        </button>
      </div>
      {onNext ? (
        <button
          type="button"
          onClick={onNext}
          className={`mt-4 w-full rounded-full px-6 py-4 font-black ${
            done ? "bg-rose-700 text-white" : "border border-rose-200 bg-white text-stone-950"
          }`}
        >
          {text("nextKanji")}
        </button>
      ) : null}
    </div>
  );
}
