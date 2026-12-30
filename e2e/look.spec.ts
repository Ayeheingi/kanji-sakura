import { expect, test } from "@playwright/test";

const pages = [
  "/", "/search", "/plan", "/profile", "/quiz", "/practice", "/guide", "/account",
  "/study?level=N5", "/review", "/saved", "/saved?list=mistakes", "/write?kanji=海", "/stats", "/today", "/chapter?level=N5&chapter=1", "/learn", "/learn?level=N5", "/words?level=N5", "/words/chapter?level=N5&chapter=1",
  "/learn/n5/chapter/1", "/words/n5-1",
];

test("the largest text fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.addInitScript(() => {
    localStorage.setItem("kanji-sakura-language", "my");
    localStorage.setItem("kanji-sakura-view", JSON.stringify({ size: "largest" }));
  });
  for (const path of pages) {
    await page.goto(path);
    await page.waitForFunction(() => document.documentElement.lang === "my");
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sideways, path).toBeLessThanOrEqual(0);
  }
});

for (const width of [320, 390, 768, 1280]) {
  test(`Burmese text has room at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => localStorage.setItem("kanji-sakura-language", "my"));

    for (const path of pages) {
      await page.goto(path);
      await page.waitForFunction(() => document.documentElement.lang === "my");
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => {
        const burmese = /[\u1000-\u109f]/;
        const texts = [...document.querySelectorAll("body *")].filter(
          (element) =>
            element.getClientRects().length > 0 &&
            [...element.childNodes].some(
              (node) => node.nodeType === Node.TEXT_NODE && burmese.test(node.textContent!),
            ),
        );
        return {
          sideways: document.documentElement.scrollWidth - window.innerWidth,
          tight: texts
            .filter((element) => {
              const style = getComputedStyle(element);
              const wanted = parseFloat(style.fontSize) >= 24 ? 1.5 : 1.55;
              return (
                element.tagName !== "OPTION" &&
                parseFloat(style.lineHeight) / parseFloat(style.fontSize) < wanted
              );
            })
            .map((element) => `${element.tagName} ${element.textContent!.slice(0, 30)}`),
          font: [...document.fonts].some(
            (font) => font.family.includes("Noto Sans Myanmar") && font.status === "loaded",
          ),
        };
      });
      expect(result, path).toEqual({ sideways: 0, tight: [], font: true });
    }
  });
}

test("a dark app never opens light", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("kanji-sakura-theme", "dark");
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const look = () => {
      if (document.body) {
        seen.add(getComputedStyle(document.body).backgroundColor);
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await page.route("**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start with N5" })).toBeVisible();
  const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
  expect(seen).toEqual(["rgb(43, 23, 34)"]);
});

test("text stays readable while the theme changes", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("kanji-sakura-theme", "light"));
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start with N5" })).toBeVisible();

  const lowest = await page.evaluate(async () => {
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const light = (color: string) => {
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((value) => {
        const part = value / 255;
        return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const pairs = [...document.querySelectorAll("a, button")]
      .filter(
        (element) =>
          element.textContent!.trim() &&
          getComputedStyle(element).backgroundColor !== "rgba(0, 0, 0, 0)",
      )
      .map((element) => [
        element,
        [...element.querySelectorAll("span")]
          .filter((span) => !span.children.length && span.textContent!.trim())
          .pop() ?? element,
      ]);
    let worst = 99;
    document.querySelector<HTMLButtonElement>('header button[aria-label="Dark"]')!.click();
    const start = performance.now();
    while (performance.now() - start < 500) {
      await new Promise(requestAnimationFrame);
      for (const [card, words] of pairs) {
        const back = light(getComputedStyle(card).backgroundColor);
        const front = light(getComputedStyle(words).color);
        worst = Math.min(
          worst,
          (Math.max(back, front) + 0.05) / (Math.min(back, front) + 0.05),
        );
      }
    }
    return worst;
  });
  expect(lowest).toBeGreaterThanOrEqual(4.5);
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the app opens offline and keeps the quiz", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true);
  await context.setOffline(true);
  await page.goto("/quiz/?mode=word-reading&level=N4");
  await expect(page.getByText("1 of 10", { exact: true })).toBeVisible();
  await page.goto("/study/?level=N2");
  await expect(page.getByRole("button", { name: "I studied this, next" })).toBeVisible();
  await page.goto("/plan/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("a new release does not interrupt a quiz", async ({ page }) => {
  await page.route("**/version.json", (route) => route.fulfill({ json: { build: "newer" } }));
  await page.goto("/quiz?mode=word-reading&level=N5");
  await expect(page.getByRole("button", { name: "Update", exact: true })).toBeVisible();
  await expect(page.getByText("1 of 10", { exact: true })).toBeVisible();
});

test("a returning learner never sees the welcome of a new one", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("kanji-sakura-level", '"N3"'));
  await page.route("**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator(".known-only")).toBeAttached();
  await expect(page.getByText("Little by little, kanji will bloom")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What to study next");
});

test("the main steps work with the keyboard alone", async ({ page }) => {
  await page.goto("/study?level=N5&kanji=二");
  const button = page.getByRole("button", { name: "Stroke order", exact: true });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button).toBeFocused();

  const word = page.getByRole("button", { name: "About this word" }).first();
  await word.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Look around" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(word).toBeFocused();
  const ring = await word.evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(ring).not.toBe("none");
});
