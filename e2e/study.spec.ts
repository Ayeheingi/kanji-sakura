import { expect, test, type Page } from "@playwright/test";
import { wordsByLevel, type WordLevel } from "../app/data/levelWords";

const wordOf = (level: WordLevel, text: string) =>
  wordsByLevel[level].find((item) => item.word === text)!;

function dayBefore(count: number) {
  const date = new Date();
  date.setDate(date.getDate() - count);
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const plan = (level: WordLevel) => ({
  "kanji-sakura-plan": { level, perDay: 10, weekdays: [0, 1, 2, 3, 4, 5, 6], exam: "" },
});

// Puts saved data in place before the app starts, once per test.
async function withSaves(page: Page, saves: Record<string, unknown>, theme = "light") {
  await page.addInitScript(
    ([data, mode]) => {
      if (!localStorage.getItem("test-ready")) {
        localStorage.setItem("test-ready", "1");
        localStorage.setItem("kanji-sakura-theme", mode as string);
        for (const [key, value] of Object.entries(data as object)) {
          localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
        }
      }
    },
    [saves, theme] as const,
  );
}

const question = (page: Page) => page.locator("section p.font-black.text-5xl");

// The page is drawn before the app starts, so wait for the app itself.
const levelSaved = (page: Page, level: WordLevel) =>
  expect
    .poll(() => page.evaluate(() => localStorage.getItem("kanji-sakura-level")))
    .toBe(`"${level}"`);

test("the daily target counts new words of the plan only", async ({ page }) => {
  await withSaves(page, plan("N5"));
  await page.goto("/plan");
  const list = page.locator("main ul li");
  await expect(list).toHaveCount(10);
  await list.first().getByRole("button").click();
  await expect(list).toHaveCount(9);

  await page.goto("/practice?level=N5");
  await page.getByPlaceholder("Type the meaning").fill("one");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Correct", { exact: true })).toBeVisible();

  await page.goto("/quiz?mode=word-reading&level=N1");
  const word = (await question(page).textContent())!;
  await page.locator("#quiz-answer").fill(wordOf("N1", word).reading);
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^Correct/)).toBeVisible();

  await page.goto("/plan");
  await expect(page.getByText("1 of 10 new words today").first()).toBeVisible();
  await expect(list).toHaveCount(9);

  await page.goto("/profile");
  await expect(page.getByText("1 of 318 words")).toBeVisible();
  await expect(page.getByText("1 of 1,778 words")).toBeVisible();
  await expect(page.getByText("Kanji meanings answered right: 1 of 159")).toBeVisible();
});

test("the level is kept on every page", async ({ page }) => {
  await withSaves(page, plan("N3"));
  const quiz = page.locator("header nav").getByRole("link", { name: "Quiz" });

  await page.goto("/search");
  await expect(quiz).toHaveAttribute("href", /level=N3/);
  await page.goto("/learn/n1/chapter/1");
  await levelSaved(page, "N1");
  await expect(quiz).toHaveAttribute("href", /level=N1/);
  for (const path of ["/plan", "/profile", "/search", "/", "/guide"]) {
    await page.goto(path);
    await expect(quiz).toHaveAttribute("href", /level=N1/);
    await expect(page.locator('main a[href*="level=N5"][href*="quiz"]')).toHaveCount(
      path === "/profile" ? 1 : 0, // My Page has one quiz link for each level
    );
  }

  // Looking up an N5 word is not a change of level.
  await page.goto("/words/n5-1");
  await page.goto("/search");
  await expect(quiz).toHaveAttribute("href", /level=N1/);

  await page.goto("/practice");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("N1");
});

test("the home page knows a returning learner", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start with N5" })).toBeVisible();

  await page.goto("/learn/n1/chapter/2");
  await levelSaved(page, "N1");
  await page.goto("/");
  const next = page.getByRole("link", { name: /^Continue N1/ });
  await expect(next).toHaveAttribute("href", /\/learn\/n1\/chapter\/1/);
  await expect(page.getByRole("link", { name: "Start with N5" })).toHaveCount(0);
});

test("a quiz has ten questions and keeps its place", async ({ page }) => {
  await page.goto("/quiz?mode=word-reading&level=N1");
  await expect(page.getByText("1 of 10", { exact: true })).toBeVisible();
  for (let skip = 0; skip < 3; skip += 1) {
    await page.getByRole("button", { name: "Skip" }).click();
  }
  const word = await question(page).textContent();
  await page.reload();
  await expect(page.getByText("4 of 10", { exact: true })).toBeVisible();
  await expect(question(page)).toHaveText(word!);

  for (let skip = 0; skip < 7; skip += 1) {
    await page.getByRole("button", { name: "Skip" }).click();
  }
  await page.getByRole("button", { name: "Next 10 questions" }).click();
  await expect(page.getByText("1 of 10", { exact: true })).toBeVisible();

  await page.locator("summary").click();
  await page
    .getByRole("group", { name: "Questions in one round" })
    .getByRole("button", { name: "All" })
    .click();
  await expect(page.getByText("1 of 1,778", { exact: true })).toBeVisible();
});

test("an accepted answer keeps the review step, also after a reload", async ({ page }) => {
  const word = wordsByLevel.N5[0].word;
  await withSaves(page, {
    "kanji-sakura-reviews": { [word]: { step: 4, due: dayBefore(1) } },
    "kanji-sakura-progress": { [`word-meaning:${word}`]: true },
  });
  await page.goto("/quiz?mode=word-meaning&source=due");
  await page.locator("#quiz-answer").fill("a single human");
  await page.keyboard.press("Enter");
  await page.reload();
  await page.getByRole("button", { name: "My answer means the same" }).click();
  const step = () =>
    page.evaluate(
      (key) => JSON.parse(localStorage.getItem("kanji-sakura-reviews")!)[key].step,
      word,
    );
  await expect.poll(step).toBe(5);

  await page.locator("summary").click();
  await expect(
    page.getByRole("group", { name: "Quiz type" }).getByRole("button"),
  ).toHaveCount(2);
});

test("saves from the last live version open unchanged", async ({ page }) => {
  const [first, second] = wordsByLevel.N5;
  await withSaves(page, {
    ...plan("N5"),
    "kanji-sakura-progress": { [`known:${first.word}`]: true, [`word-reading:${second.word}`]: true },
    "kanji-sakura-days": { [dayBefore(1)]: [first.word], [dayBefore(0)]: [second.word] },
    "kanji-sakura-reviews": { [first.word]: { step: 2, due: dayBefore(0) } },
  });
  await page.goto("/profile");
  await expect(page.getByText("2 of 318 words")).toBeVisible();
  await expect(page.getByText("1 of 10 new words today").first()).toBeVisible();
  await expect(page.getByText(/^2-day study streak/).first()).toBeVisible();
  await page.goto("/quiz?mode=word-meaning&source=due");
  await expect(question(page)).toHaveText(first.word);
});
