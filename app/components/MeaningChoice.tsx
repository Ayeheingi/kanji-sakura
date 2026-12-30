"use client";

import { meaningChoices, saveSettings, useSettings } from "../data/settings";
import { useText } from "./Text";

export default function MeaningChoice() {
  const text = useText();
  const settings = useSettings();

  return (
    <fieldset className="mt-4 rounded-3xl border border-rose-200 bg-white p-5">
      <legend className="float-left mb-3 w-full font-black">{text("meaningLanguage")}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {meaningChoices.map((meaning) => (
          <button
            key={meaning}
            type="button"
            aria-pressed={settings.meaning === meaning}
            onClick={() => saveSettings({ ...settings, meaning })}
            className={`min-h-11 rounded-xl px-4 py-2 font-black ${
              settings.meaning === meaning ? "bg-rose-700 text-white" : "bg-rose-50 text-stone-950"
            }`}
          >
            {text(`meaning_${meaning}`)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
