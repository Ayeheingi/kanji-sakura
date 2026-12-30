// Compares a stroke drawn by hand with the strokes of KanjiVG. Everything is
// in the 109 x 109 box of those drawings.
export type Point = [x: number, y: number];

const SAMPLES = 16;
const distance = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(ax - bx, ay - by);

// The path commands KanjiVG uses: M, L, C and S, both kinds.
export function pathPoints(path: string): Point[] {
  const tokens = path.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const points: Point[] = [];
  let at = 0;
  let command = "";
  let here: Point = [0, 0];
  let handle: Point | null = null;

  const pair = (from: Point): Point => {
    const point: Point = [from[0] + Number(tokens[at]), from[1] + Number(tokens[at + 1])];
    at += 2;
    return point;
  };

  while (at < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[at])) {
      command = tokens[at];
      at += 1;
    }
    const kind = command.toLowerCase();
    const from: Point = command === kind ? here : [0, 0];

    if (kind === "m" || kind === "l") {
      here = pair(from);
      points.push(here);
      handle = null;
      if (kind === "m") {
        command = command === "m" ? "l" : "L";
      }
    } else if (kind === "c" || kind === "s") {
      const first: Point =
        kind === "c"
          ? pair(from)
          : handle
            ? [2 * here[0] - handle[0], 2 * here[1] - handle[1]]
            : here;
      const second = pair(from);
      const end = pair(from);
      for (let step = 1; step <= 8; step += 1) {
        const t = step / 8;
        const u = 1 - t;
        const along = (axis: 0 | 1) =>
          u ** 3 * here[axis] +
          3 * u * u * t * first[axis] +
          3 * u * t * t * second[axis] +
          t ** 3 * end[axis];
        points.push([along(0), along(1)]);
      }
      here = end;
      handle = second;
    } else {
      break;
    }
  }
  return points;
}

const lengthOf = (points: Point[]) =>
  points.slice(1).reduce((sum, point, index) => sum + distance(points[index], point), 0);

// The same number of points, evenly spread, whatever the speed of the hand.
export function spread(points: Point[], count = SAMPLES): Point[] {
  const total = lengthOf(points);
  if (!total) {
    return Array.from({ length: count }, () => points[0] ?? [0, 0]);
  }
  const result: Point[] = [points[0]];
  let walked = 0;
  for (let index = 1; index < points.length; index += 1) {
    const step = distance(points[index - 1], points[index]);
    while (step && result.length < count - 1 && walked + step >= (total * result.length) / (count - 1)) {
      const t = ((total * result.length) / (count - 1) - walked) / step;
      result.push([
        points[index - 1][0] + (points[index][0] - points[index - 1][0]) * t,
        points[index - 1][1] + (points[index][1] - points[index - 1][1]) * t,
      ]);
    }
    walked += step;
  }
  while (result.length < count) {
    result.push(points[points.length - 1]);
  }
  return result;
}

const apart = (left: Point[], right: Point[]) =>
  left.reduce((sum, point, index) => sum + distance(point, right[index]), 0) / left.length;

export type StrokeResult = "right" | "backwards" | "order" | "shape";

const NEAR = 17;
// A shaky line is not a longer one, so only its main course is measured.
const reach = (points: Point[]) => lengthOf(spread(points, 5));

export function checkStroke(drawn: Point[], strokes: string[], index: number): StrokeResult {
  const hand = spread(drawn);
  const wanted = pathPoints(strokes[index]);
  const own = apart(hand, spread(wanted));
  const ratio = reach(drawn) / Math.max(reach(wanted), 1);
  const dots = reach(drawn) < 22 && reach(wanted) < 22;
  const fits = dots || (ratio > 0.4 && ratio < 2.5);

  const others = strokes
    .slice(index + 1)
    .map((stroke) => apart(hand, spread(pathPoints(stroke))));
  const best = Math.min(...others, Infinity);

  if (best < NEAR && best < own * 0.6) {
    return "order";
  }
  if (own < NEAR && fits) {
    const back = apart([...hand].reverse(), spread(wanted));
    return back < own * 0.6 && lengthOf(wanted) > 12 ? "backwards" : "right";
  }
  return fits && apart([...hand].reverse(), spread(wanted)) < NEAR ? "backwards" : "shape";
}
