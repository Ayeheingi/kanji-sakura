import type { AppLanguage } from "../components/PreferencesProvider";
import { parseDay } from "./days";

// Many browsers have no Myanmar date names, so they are written here.
const myWeekdays = ["တနင်္ဂနွေ", "တနင်္လာ", "အင်္ဂါ", "ဗုဒ္ဓဟူး", "ကြာသပတေး", "သောကြာ", "စနေ"];
const myShortWeekdays = ["နွေ", "လာ", "ဂါ", "ဟူး", "တေး", "ကြာ", "နေ"];
const myMonths = [
  "ဇန်နဝါရီ",
  "ဖေဖော်ဝါရီ",
  "မတ်",
  "ဧပြီ",
  "မေ",
  "ဇွန်",
  "ဇူလိုင်",
  "ဩဂုတ်",
  "စက်တင်ဘာ",
  "အောက်တိုဘာ",
  "နိုဝင်ဘာ",
  "ဒီဇင်ဘာ",
];

const styles = {
  // 4 July 2027
  date: { day: "numeric", month: "long", year: "numeric" },
  // Sun 4 Jul
  dayAndDate: { weekday: "short", day: "numeric", month: "short" },
  weekday: { weekday: "short" },
  narrowWeekday: { weekday: "narrow" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export function formatDay(
  day: string,
  language: AppLanguage,
  style: keyof typeof styles,
) {
  const date = parseDay(day);

  if (language !== "my") {
    return new Intl.DateTimeFormat(
      language === "ja" ? "ja-JP" : "en-GB",
      styles[style],
    ).format(date);
  }

  const weekday = myWeekdays[date.getDay()];
  const month = `${myMonths[date.getMonth()]} ${date.getDate()}`;

  return {
    date: `${date.getFullYear()} ${month}`,
    dayAndDate: `${weekday} ${month}`,
    weekday,
    narrowWeekday: myShortWeekdays[date.getDay()],
  }[style];
}
