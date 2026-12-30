import { expect, test } from "@playwright/test";

const pages = [
  "/", "/search", "/plan", "/profile", "/quiz?mode=mixed&level=N5", "/practice?level=N5", "/guide", "/account",
  "/study?level=N5", "/review", "/saved", "/saved?list=mistakes", "/write?kanji=海", "/stats", "/today",
  "/chapter?level=N5&chapter=1", "/learn?level=N5", "/words?level=N1", "/learn/n5/chapter/1", "/words/n5-1",
];
const today = () => {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};

for (const theme of ["light", "dark"]) {
  test(`every page can be read and named in the ${theme} theme`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(
      ([mode, day]) => {
        const save = (name: string, value: unknown) =>
          localStorage.setItem(`kanji-sakura-${name}`, JSON.stringify(value));
        localStorage.setItem("kanji-sakura-theme", mode);
        save("level", "N5");
        save("bookmarks", { "kanji:海": 1, "word:一人": 2 });
        save("notes", { "kanji:海": { text: "sea", at: 1 } });
        save("progress", { "word-meaning:一人": false, "word-reading:一人": true });
        save("mistakes", { "word-meaning:一人": { n: 1, given: "two", at: 1, ok: 1, day: "" } });
        save("days", { [day]: ["new:一人", "review:二つ"] });
        save("reviews", { 一人: { step: 1, due: day } });
      },
      [theme, today()] as const,
    );
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator("main h1").first()).toBeAttached();
      await page.waitForTimeout(250);
      const problems = await page.evaluate(() => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const colour = (value: string) => {
          canvas.clearRect(0, 0, 1, 1);
          canvas.fillStyle = value;
          canvas.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
          return { rgb: [r, g, b], a: a / 255 };
        };
        const light = (rgb: number[]) => {
          const [r, g, b] = rgb.map((part) => {
            const value = part / 255;
            return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const mix = (top: { rgb: number[]; a: number }, under: number[]) =>
          top.rgb.map((part, index) => part * top.a + under[index] * (1 - top.a));
        const behind = (element: Element | null): number[] => {
          if (!element) {
            return [255, 255, 255];
          }
          const back = colour(getComputedStyle(element).backgroundColor);
          return back.a === 1 ? back.rgb : mix(back, behind(element.parentElement));
        };
        const seen = [...document.querySelectorAll<HTMLElement>("body *")].filter(
          (element) =>
            element.getClientRects().length &&
            getComputedStyle(element).visibility === "visible" &&
            !element.closest(".sr-only, svg, option, [disabled]"),
        );
        const found: string[] = [];
        for (const element of seen) {
          const style = getComputedStyle(element);
          const own = [...element.childNodes]
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => node.textContent!.trim())
            .join("");
          if (own) {
            const back = behind(element);
            const front = mix(colour(style.color), back);
            const [high, low] = [light(front), light(back)].sort((left, right) => right - left);
            const size = parseFloat(style.fontSize);
            const wanted = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
            const ratio = (high + 0.05) / (low + 0.05);
            if (ratio < wanted) {
              found.push(`contrast ${ratio.toFixed(2)}: ${own.slice(0, 30)}`);
            }
          }
          if (element.matches("button, a[href], input, select, textarea")) {
            const field = element as HTMLInputElement;
            const name =
              element.getAttribute("aria-label") ||
              element.textContent!.trim() ||
              [...(field.labels ?? [])].map((label) => label.textContent).join("") ||
              element.title;
            if (!name) {
              found.push(`no name: ${element.outerHTML.slice(0, 80)}`);
            }
            const box = element.getBoundingClientRect();
            const inText = element.matches("a") && style.display === "inline";
            if (!inText && (box.width < 24 || box.height < 24)) {
              found.push(`small ${Math.round(box.width)}x${Math.round(box.height)}: ${name}`);
            }
          }
        }
        if (document.querySelectorAll("main h1").length !== 1) {
          found.push(`${document.querySelectorAll("main h1").length} h1`);
        }
        const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
        if (new Set(ids).size !== ids.length) {
          found.push("an id is used twice");
        }
        return [...new Set(found)];
      });
      expect.soft(problems, path).toEqual([]);
    }
  });
}
