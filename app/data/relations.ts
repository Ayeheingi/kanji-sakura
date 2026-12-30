import { kanjiParts, radicals } from "./kanjiParts";
import { findKanji, kanjiList, type KanjiEntry } from "./kanjiList";
import { allLevelWords, type LevelWord } from "./levelWords";
import { lookalikesOf } from "./lookalikes";
import { similarNotes } from "./similarNotes";

export type Place = "l" | "r" | "t" | "b" | "a" | "n" | "k";
export type Part = {
  shape: string; // "・" for a shape that has no letter of its own
  strokes: number[]; // counted from 1, in writing order
  sound: string; // the reading it shares with the kanji, if it gives the sound
};

export type Radical = { number: number; shape: string; place: Place | ""; name: string; en: string; my: string };

function readStrokes(text: string) {
  return text.split(",").flatMap((range) => {
    const [from, to = from] = range.split("-").map(Number);
    return Array.from({ length: to - from + 1 }, (_, index) => from + index);
  });
}

type Built = { radical: Radical; parts: Part[] };
const built = new Map<string, Built>();

function build(kanji: string): Built | undefined {
  const saved = built.get(kanji);
  const text = kanjiParts[kanji];
  if (saved || !text) {
    return saved;
  }

  const [head, tail] = text.split("|");
  const [, number, shape, place] = head.match(/^(\d+)(.)(\w?)$/u)!;
  const { shapes, en, my } = radicals[Number(number)];
  const result: Built = {
    radical: {
      number: Number(number),
      shape,
      place: place as Place | "",
      name: shapes[shape],
      en,
      my,
    },
    parts: tail
      ? tail.split(" ").map((part) => {
          const [, partShape, strokes, sound = ""] = part.match(/^(.)([\d,-]+)(?:\*(.+))?$/u)!;
          return { shape: partShape, strokes: readStrokes(strokes), sound };
        })
      : [],
  };
  built.set(kanji, result);
  return result;
}

export const radicalOf = (kanji: string) => build(kanji)?.radical;

// The parts of a kanji, or none when it is learned as one shape.
export const partsOf = (kanji: string) => build(kanji)?.parts ?? [];

function groupBy<T, K>(items: T[], keysOf: (item: T) => K[]) {
  const groups = new Map<K, T[]>();
  items.forEach((item) =>
    new Set(keysOf(item)).forEach((key) => {
      const group = groups.get(key);
      if (group) {
        group.push(item);
      } else {
        groups.set(key, [item]);
      }
    }),
  );
  return groups;
}

// Made when they are first needed: most pages never ask.
function once<T>(make: () => T) {
  let value: T | undefined;
  return () => (value ??= make());
}

const splitReadings = (text: string) => text.split("\u3001").filter(Boolean);

const byRadical = once(() => groupBy(kanjiList, ({ kanji }) => [radicalOf(kanji)!.number]));
const byPart = once(() =>
  groupBy(kanjiList, (item) =>
    partsOf(item.kanji)
      .filter(({ shape, sound }) => {
        const self = findKanji(shape);
        return (
          sound ||
          shape !== radicalOf(item.kanji)!.shape ||
          (self && sharedOn(item, self).length > 0)
        );
      })
      .map(({ shape }) => shape),
  ),
);
const byOn = once(() => groupBy(kanjiList, ({ onyomi }) => splitReadings(onyomi)));
const listedBy = once(() => {
  const lists = new Map<string, string[]>();
  kanjiList.forEach(({ kanji }) =>
    lookalikesOf(kanji)
      .slice(0, 3)
      .forEach((other) => lists.set(other, [...(lists.get(other) ?? []), kanji])),
  );
  return lists;
});
const byWordReading = once(() => groupBy(allLevelWords, ({ reading }) => [reading]));

// The learner's own level first; otherwise the order of the book.
function near(level: string, list: KanjiEntry[]) {
  return [...list.filter((item) => item.level === level), ...list.filter((item) => item.level !== level)];
}

export function sharedOn(left: KanjiEntry, right: KanjiEntry) {
  const other = splitReadings(right.onyomi);
  return splitReadings(left.onyomi).filter((reading) => other.includes(reading));
}

export function sameRadical(item: KanjiEntry) {
  const list = byRadical().get(radicalOf(item.kanji)!.number) ?? [];
  return near(item.level, list.filter((other) => other !== item));
}

export function withRadical(number: number) {
  return byRadical().get(number) ?? [];
}

export type Family = { shape: string; sound: string; members: KanjiEntry[] };

// Kanji that share a part other than the radical, those with the same reading
// first. The part itself is in the family when it is a kanji of its own.
export function familiesOf(item: KanjiEntry): Family[] {
  const shapes = [
    ...partsOf(item.kanji).filter(({ shape, sound }) => sound || shape !== radicalOf(item.kanji)!.shape),
    { shape: item.kanji, sound: "" },
  ];
  return shapes
    .filter(({ shape }, index) => shapes.findIndex((other) => other.shape === shape) === index)
    .map(({ shape, sound }) => {
      const self = findKanji(shape);
      const members = near(
        item.level,
        [...(self ? [self] : []), ...(byPart().get(shape) ?? [])].filter(
          (other, index, list) => other !== item && list.indexOf(other) === index,
        ),
      );
      return {
        shape,
        sound,
        members: [
          ...members.filter((other) => sharedOn(item, other).length),
          ...members.filter((other) => !sharedOn(item, other).length),
        ],
      };
    })
    .filter(({ shape, members }) => shape !== "・" && members.length)
    .sort((left, right) => Number(Boolean(right.sound)) - Number(Boolean(left.sound)));
}

export function sameReadings(item: KanjiEntry) {
  return splitReadings(item.onyomi)
    .map((reading) => ({
      reading,
      members: near(
        item.level,
        (byOn().get(reading) ?? []).filter((other) => other !== item),
      ),
    }))
    .filter(({ members }) => members.length);
}

export function sameSoundWords(word: LevelWord) {
  return (byWordReading().get(word.reading) ?? []).filter((other) => other !== word);
}

export type Difference = { own: Part[]; other: Part[]; shared: string[] };

// What differs between two kanji built from some of the same parts. Nothing
// when their parts are not known, or say nothing about the difference.
export function differenceOf(kanji: string, other: string): Difference | null {
  const left = partsOf(kanji);
  const right = partsOf(other);
  const rest = [...right];
  const own: Part[] = [];
  const shared: string[] = [];

  left.forEach((part) => {
    const at = rest.findIndex(({ shape }) => shape === part.shape);
    if (at < 0) {
      own.push(part);
    } else {
      rest.splice(at, 1);
      shared.push(part.shape);
    }
  });
  return shared.length && own.length && rest.length ? { own, other: rest, shared } : null;
}

export function noteFor(kanji: string, other: string) {
  return similarNotes.find(({ pair }) => pair.includes(kanji) && pair.includes(other));
}

// Kanji with a written note first, then those that share a part.
export function similarTo(item: KanjiEntry) {
  const noted = similarNotes
    .filter(({ pair }) => pair.includes(item.kanji))
    .map(({ pair }) => pair.replace(item.kanji, ""));
  // Two kanji look alike both ways, also where only one of them lists the other.
  const others = Array.from(
    new Set([...lookalikesOf(item.kanji), ...(listedBy().get(item.kanji) ?? [])]),
  ).filter((kanji) => !noted.includes(kanji));
  return [
    ...noted,
    ...others.filter((kanji) => differenceOf(item.kanji, kanji)),
    ...others.filter((kanji) => !differenceOf(item.kanji, kanji)),
  ].flatMap((kanji) => findKanji(kanji) ?? []);
}
