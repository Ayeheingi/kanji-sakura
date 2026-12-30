"use client";

import { useState, type FormEvent } from "react";
import { keepIn } from "../data/bookmarks";
import {
  COLLECTION_NAME_LENGTH,
  FOUND,
  makeCollection,
  useCollections,
  type Collections,
} from "../data/collections";
import { useText } from "./Text";

export const ownLists = (collections: Collections) =>
  Object.entries(collections)
    .filter(([id]) => id !== FOUND)
    .sort(([, left], [, right]) => left.at - right.at);

export function NewList({ onMade }: { onMade: (id: string) => void }) {
  const text = useText();
  const [name, setName] = useState("");

  function make(event: FormEvent) {
    event.preventDefault();
    const id = makeCollection(name);
    if (id) {
      setName("");
      onMade(id);
    }
  }

  return (
    <form onSubmit={make} className="flex gap-2">
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={COLLECTION_NAME_LENGTH}
        aria-label={text("listName")}
        placeholder={text("listExample")}
        className="min-h-11 min-w-0 flex-1 rounded-xl border border-rose-200 bg-white px-3 text-base text-stone-950"
      />
      <button
        type="submit"
        disabled={!name.trim()}
        className="min-h-11 shrink-0 rounded-xl bg-rose-700 px-4 text-sm font-black text-white disabled:opacity-50"
      >
        {text("saveIt")}
      </button>
    </form>
  );
}

// Which of the learner's own lists hold this item.
export default function ListMenu({ item }: { item: string }) {
  const text = useText();
  const lists = ownLists(useCollections());
  const inside = lists.filter(([, list]) => list.items.includes(item));

  return (
    <details className="text-left">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-black leading-7 text-rose-700">
        {inside.length
          ? `${text("inLists")}: ${inside.map(([, list]) => list.name).join(", ")}`
          : text("putInList")}
      </summary>
      <div className="mt-1 grid gap-2 rounded-2xl bg-rose-50 p-3">
        {lists.map(([id, list]) => (
          <label key={id} className="flex min-h-11 items-center gap-3 font-bold leading-7 text-stone-950">
            <input
              type="checkbox"
              checked={list.items.includes(item)}
              onChange={(event) => keepIn(id, item, event.target.checked)}
              className="h-6 w-6 shrink-0 accent-rose-700"
            />
            <span className="min-w-0 break-words">{list.name}</span>
          </label>
        ))}
        <NewList onMade={(id) => keepIn(id, item, true)} />
      </div>
    </details>
  );
}
