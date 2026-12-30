"use client";

import { toggleBookmark, useBookmarks } from "../data/bookmarks";
import Icon from "./Icon";
import { useText } from "./Text";

export default function BookmarkButton({
  item,
  label = false,
  found = false,
  className = "",
}: {
  item: string;
  label?: boolean;
  found?: boolean; // saved while looking around
  className?: string;
}) {
  const text = useText();
  const saved = item in useBookmarks();
  const name = item.slice(item.indexOf(":") + 1);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label ? undefined : `${name}: ${text("bookmark")}`}
      title={text(saved ? "bookmarkRemove" : "bookmark")}
      onClick={() => toggleBookmark(item, found)}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-black transition ${
        saved ? "bg-rose-700 text-white" : "bg-stone-50 text-stone-600"
      } ${label ? "px-4 text-sm" : ""} ${className}`}
    >
      <Icon name="bookmark" className="h-6 w-6" />
      {label ? text(saved ? "bookmarked" : "bookmark") : null}
    </button>
  );
}
