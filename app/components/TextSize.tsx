"use client";

import { useEffect } from "react";
import { saveStudyView, textSizes, useStudyView } from "../data/studyView";
import { useText } from "./Text";

export function ApplyTextSize() {
  const { size } = useStudyView();
  useEffect(() => {
    document.documentElement.dataset.textSize = size;
  }, [size]);
  return null;
}

export default function TextSizeChoice() {
  const text = useText();
  const view = useStudyView();

  return (
    <fieldset className="mt-4 rounded-3xl border border-rose-200 bg-white p-5">
      <legend className="float-left mb-3 w-full font-black">{text("textSize")}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {textSizes.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={view.size === size}
            onClick={() => saveStudyView({ ...view, size })}
            className={`min-h-11 rounded-xl px-4 py-2 font-black ${
              view.size === size ? "bg-rose-700 text-white" : "bg-rose-50 text-stone-950"
            }`}
          >
            {text(`size_${size}`)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
