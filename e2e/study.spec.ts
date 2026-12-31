import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { pathPoints } from "../app/data/strokes";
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
  await expect(page.getByText("1 of 1,906 words")).toBeVisible();
  await expect(page.getByText("Kanji meanings answered right: 1 of 159")).toBeVisible();
});

test("the level is kept on every page", async ({ page }) => {
  await withSaves(page, plan("N3"));
  const study = page.locator("header nav").getByRole("link", { name: "Learn" });

  await page.goto("/search");
  await expect(study).toHaveAttribute("href", /level=N3/);
  await page.goto("/learn/n1/chapter/1");
  await levelSaved(page, "N1");
  await expect(study).toHaveAttribute("href", /level=N1/);
  for (const path of ["/plan", "/profile", "/search", "/", "/guide"]) {
    await page.goto(path);
    await expect(study).toHaveAttribute("href", /level=N1/);
    await expect(page.locator('main a[href*="level=N5"][href*="quiz"]')).toHaveCount(
      path === "/profile" ? 1 : 0, // My Page has one quiz link for each level
    );
  }

  // Looking up an N5 word is not a change of level.
  await page.goto("/words/n5-1");
  await page.goto("/search");
  await expect(study).toHaveAttribute("href", /level=N1/);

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
  await expect(next).toHaveAttribute("href", /\/study\/\?level=N1/);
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
  await expect(page.getByText("1 of 1,906", { exact: true })).toBeVisible();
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
  ).toHaveCount(3);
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

test("a lesson counts words, keeps its place and offers recall", async ({ page }) => {
  await withSaves(page, {
    "kanji-sakura-plan": { level: "N5", perDay: 5, weekdays: [0, 1, 2, 3, 4, 5, 6], exam: "" },
  });
  const kanji = page.getByRole("heading", { level: 1 });
  await page.goto("/study?level=N5");
  await expect(kanji).toHaveText("一");
  await expect(page.getByText("一人で日本へ行きます。")).toBeVisible();

  // Turning the page is not studying.
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(kanji).toHaveText("二");
  await expect(page.getByText("0 of 14 kanji studied")).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();

  await page.getByRole("button", { name: "I studied this, next" }).click();
  await expect(kanji).toHaveText("二");
  await expect(page.getByText("1 of 14 kanji studied")).toBeVisible();

  // A look at a word, and back.
  await page.getByRole("button", { name: "About this word" }).nth(1).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "二階" })).toBeAttached();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(kanji).toHaveText("二");

  // Leaving the app, and Home brings the learner back.
  await page.goto("/");
  await page.getByRole("link", { name: /^Continue N5/ }).click();
  await expect(kanji).toHaveText("二");

  await page.getByRole("button", { name: "I studied this, next" }).click();
  await page.getByRole("button", { name: "I studied this, next" }).click();
  await expect(kanji).toContainText("Goal reached");
  await page.getByRole("link", { name: "Today's summary" }).click();
  await expect(page.locator("main ul li")).toHaveCount(6);

  await page.goto("/review");
  await expect(page.getByText("Studied today: 6 words")).toBeVisible();
});

test("readings hide, show one by one, and stay hidden", async ({ page }) => {
  await page.goto("/study?level=N5&kanji=二");
  await expect(page.getByText("ふたつ", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Hide readings" }).click();
  await expect(page.getByText("ふたつ", { exact: true })).toHaveCount(0);
  await page.locator("main ul li").first().getByRole("button", { name: "Show" }).first().click();
  await expect(page.getByText("ふたつ", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Hide readings" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText("ふたつ", { exact: true })).toHaveCount(0);
  await expect(page.getByText("0 of 14 kanji studied")).toBeVisible();
});

test("the three views keep the same kanji", async ({ page }) => {
  await page.goto("/study?level=N5&kanji=三");
  const views = page.getByRole("navigation", { name: "How to see this chapter" });
  await views.getByRole("link", { name: "Cards" }).click();
  await page.waitForURL(/practice/);
  await expect(page.getByRole("button", { name: /三/ })).toBeVisible();
  await views.getByRole("link", { name: "Book" }).click();
  await page.waitForURL(/learn\/n5\/chapter\/1/);
  await views.getByRole("link", { name: "One by one" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("三");
});

test("phone tabs lead home from every study page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const tabs = page.getByRole("navigation", { name: "App navigation" });
  for (const path of ["/learn?level=N5", "/study", "/quiz", "/practice", "/words?level=N5"]) {
    await page.goto(path);
    await expect(tabs.getByRole("link")).toHaveText(["Home", "Learn", "Review", "Search", "My page"]);
    await expect(tabs.locator('[aria-current="page"]')).toHaveText("Learn");
  }
  await tabs.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("a larger text size stays after a reload", async ({ page }) => {
  await page.goto("/profile");
  await page.getByRole("button", { name: "Largest" }).click();
  await expect(page.locator("html")).toHaveCSS("font-size", "20px");
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("font-size", "20px");
});

test("one tap saves a kanji and a word, without counting them", async ({ page }) => {
  await page.goto("/study?level=N5&kanji=二");
  await page.getByRole("button", { name: "二: Save for later", exact: true }).click();
  await page.getByRole("button", { name: "二つ: Save for later" }).click();
  await expect(page.getByText("0 of 14 kanji studied")).toBeVisible();

  await page.goto("/profile");
  await page.getByRole("link", { name: /^My Notebook/ }).click();
  const all = page.getByRole("button", { name: /^All saved/ });
  await expect(all).toHaveText("All saved 2");
  await page.getByRole("button", { name: "二つ: Save for later" }).click();
  await expect(all).toHaveText("All saved 1");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(all).toHaveText("All saved 2");
  await page.getByRole("link", { name: "二", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("二");
});

test("meanings show only the chosen language", async ({ page }) => {
  const myanmar = page
    .locator("main")
    .getByText(/[\u1000-\u109f]/)
    .and(page.locator(":not(option)"));
  await page.goto("/study?level=N5&kanji=二");
  await expect(myanmar.first()).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "English", exact: true }).click();
  for (const path of ["/study?level=N5&kanji=二", "/learn/n5/chapter/1", "/words/n5-3", "/search"]) {
    await page.goto(path);
    await expect(page.locator("main").getByText(/two/).and(page.locator(":not(option)")).first()).toBeVisible();
    await expect(myanmar, path).toHaveCount(0);
  }
});

test("a guest is asked to sign in before reporting a mistake", async ({ page }) => {
  await page.goto("/words/n5-3");
  await page.getByRole("button", { name: "Report a mistake in 二つ" }).click();
  await expect(page.getByText("Sign in to send a report.")).toBeVisible();
});

const studied = (words: string[]) => ({
  "kanji-sakura-progress": Object.fromEntries(words.map((word) => [`studied:${word}`, true])),
  "kanji-sakura-days": { [dayBefore(0)]: words.map((word) => `new:${word}`) },
  "kanji-sakura-reviews": Object.fromEntries(
    words.map((word) => [word, { step: 1, due: dayBefore(-3) }]),
  ),
});
const saved = (page: Page, name: string) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(`kanji-sakura-${key}`) ?? "{}"), name);

test("the summary covers answers and keeps the difficult ones", async ({ page }) => {
  await withSaves(page, studied(["一人", "一番", "二つ"]));
  await page.goto("/today");
  const rows = page.locator("main ul li");
  await expect(rows).toHaveCount(3);
  await expect(page.getByText("ひとり", { exact: true })).toHaveCount(0);

  // One by one, all, and covered again.
  await page.getByRole("button", { name: "一人: Show (Reading)" }).click();
  await expect(page.getByText("ひとり", { exact: true })).toBeVisible();
  await expect(page.getByText("ふたつ", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Show all" }).click();
  await expect(page.getByText("ふたつ", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Hide all" }).click();
  await expect(page.getByText("ひとり", { exact: true })).toHaveCount(0);

  // Looking at an answer is not remembering it.
  const before = await saved(page, "reviews");
  expect(before["一人"].step).toBe(1);
  expect(Object.keys(await saved(page, "difficult"))).toEqual([]);

  await rows.filter({ hasText: "一人" }).getByRole("button", { name: "Remembered" }).click();
  await rows.filter({ hasText: "一番" }).getByRole("button", { name: "Remembered" }).click();
  await rows.filter({ hasText: "二つ" }).getByRole("button", { name: "Difficult" }).click();
  await expect(page.getByText("2 remembered, 1 difficult")).toBeVisible();
  await page.reload();
  await expect(page.getByText("2 remembered, 1 difficult")).toBeVisible();
  const after = await saved(page, "reviews");
  expect([after["一人"].step, after["二つ"].step]).toEqual([1, 0]);

  await page.getByRole("button", { name: "Go over the difficult ones" }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("二つ");

  await page.getByRole("button", { name: "1 kanji", exact: true }).or(page.getByRole("button", { name: "2 kanji", exact: true })).click();
  await expect(rows).toHaveCount(2);
});

test("daily exercises ask only today's words and offer the wrong ones again", async ({ page }) => {
  await withSaves(page, studied(["一人", "二つ"]));
  await page.goto("/today");
  await page.getByRole("link", { name: "Start today's exercises" }).click();
  await expect(page.getByText("1 of 8", { exact: true })).toBeVisible();
  const words: string[] = [];
  for (let turn = 0; turn < 8; turn += 1) {
    await page.locator("fieldset button").first().click();
    words.push((await page.locator('main a:has-text("About this word")').getAttribute("href"))!);
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  expect(new Set(words)).toEqual(
    new Set([wordOf("N5", "一人"), wordOf("N5", "二つ")].map(({ slug }) => `/words/${slug}/`)),
  );
  await expect(page.getByRole("heading", { name: /^To look at again/ })).toBeVisible();
  await page.getByRole("button", { name: "Try the wrong ones again" }).click();
  await expect(page.locator("fieldset button")).toHaveCount(4);
  // Picking from four never moves a review on.
  expect((await saved(page, "reviews"))["一人"].step).toBe(1);
});

test("chapter practice starts with studied words, and the test opens at the end", async ({
  page,
}) => {
  const chapter = wordsByLevel.N5.filter((word) => word.chapter === 1).map(({ word }) => word);
  await withSaves(page, studied(chapter.slice(0, 4)));
  await page.goto("/chapter?level=N5&chapter=1");
  await expect(page.getByText("2 of 14 kanji studied")).toBeVisible();
  await expect(page.getByRole("link", { name: "Take the chapter test" })).toHaveCount(0);
  await page.getByRole("link", { name: "Practise studied words (4)" }).click();
  await expect(page.getByText("1 of 10", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => [
      ...new Set(
        JSON.parse(localStorage.getItem("kanji-sakura-quiz")!).round.keys.map((key: string) =>
          key.slice(key.indexOf(":") + 1),
        ),
      ),
    ]),
  ).toHaveLength(4);

  await page.goto("/chapter?level=N5&chapter=1");
  await page.getByText("Or choose kanji yourself").click();
  await page.getByRole("button", { name: "五", exact: true }).click();
  await page.getByRole("link", { name: "Practise chosen kanji (2)" }).click();
  await expect(page.getByText("1 of 8", { exact: true })).toBeVisible();
});

test("a chapter test records its best result and is not mastery", async ({ page }) => {
  const chapter = wordsByLevel.N5.filter((word) => word.chapter === 1).map(({ word }) => word);
  await withSaves(page, studied(chapter));
  await page.goto("/chapter?level=N5&chapter=1");
  await page.getByRole("link", { name: "Take the chapter test" }).click();
  await expect(page.getByText("1 of 20", { exact: true })).toBeVisible();
  for (let turn = 0; turn < 20; turn += 1) {
    await page.getByRole("button", { name: "Skip" }).click();
  }
  await expect(page.getByText("Not yet. Practise and try again.")).toBeVisible();
  expect(await saved(page, "tests")).toMatchObject({ "N5-1": { right: 0, total: 20 } });
  const steps = Object.values(await saved(page, "reviews")).map(
    (review) => (review as { step: number }).step,
  );
  expect(new Set(steps)).toEqual(new Set([1]));
});

test("looking around never moves the lesson", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/study?level=N1&kanji=抑");
  const panel = page.getByRole("dialog", { name: "Look around" });
  const shown = panel.getByRole("heading", { level: 2 });
  const word = page.getByRole("button", { name: "制", exact: true }).first();
  await word.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => [window.scrollY, JSON.stringify({ ...localStorage })]);

  // 抑制 → 制 → 制度 → 度, then Back with the button of the phone.
  await word.click();
  await expect(shown).toHaveText("制");
  await panel.getByRole("button", { name: "度", exact: true }).first().click();
  await expect(shown).toHaveText("度");
  await panel.getByRole("button", { name: "About this word" }).first().click();
  await expect(panel.locator("header li")).toHaveCount(3);
  await page.reload();
  await expect(panel.locator("header li")).toHaveCount(3);
  await page.goBack();
  await expect(shown).toHaveText("度");
  await panel.locator("header li").first().getByRole("button").click();
  await expect(shown).toHaveText("制");

  // The parts and the family of 制 open on request.
  await panel.getByText("Parts and radical").click();
  await expect(panel.getByText("radical: 刂", { exact: false })).toBeVisible();
  await panel.getByText("Kanji with a shared part").click();
  await panel.getByRole("button", { name: /^製/ }).click();
  await expect(shown).toHaveText("製");
  await panel.getByRole("button", { name: "Save for later" }).first().click();
  await panel.getByRole("button", { name: "Return to the lesson" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("抑");

  // Only the bookmark and the list of things looked at are new.
  const kept = await page.evaluate(() => ({ ...localStorage }));
  const old = JSON.parse(before[1] as string);
  const changed = Object.keys(kept).filter((key) => kept[key] !== old[key]);
  expect(changed.sort()).toEqual([
    "kanji-sakura-bookmarks",
    "kanji-sakura-collections",
    "kanji-sakura-explored",
  ]);
});

test("the lesson stays at the same height under the panel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/study?level=N1&kanji=抑");
  const word = page.getByRole("button", { name: "制", exact: true }).first();
  await word.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(0);
  await word.click();
  await page.getByRole("dialog").getByRole("button", { name: "度", exact: true }).first().click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await expect(word).toBeFocused();
});

test("search narrows by level and radical", async ({ page }) => {
  await page.goto("/search");
  await page.getByRole("combobox", { name: "radical" }).selectOption("85");
  await page.getByRole("button", { name: "N5", exact: true }).click();
  const results = page.locator("main section");
  await expect(results.getByRole("button", { name: /^水/ }).first()).toBeVisible();
  await expect(results.getByRole("button", { name: /^海/ })).toHaveCount(0);
  await page.getByRole("button", { name: "All levels" }).click();
  await page.getByRole("searchbox").fill("うみ");
  await results.getByRole("button", { name: /^海/ }).first().click();
  await expect(page.getByRole("dialog").getByRole("heading", { level: 2 })).toHaveText("海");
});

test("a note, a list and a wrong answer meet in the notebook", async ({ page }) => {
  const [first] = wordsByLevel.N5;
  await withSaves(page, {
    "kanji-sakura-reviews": { [first.word]: { step: 1, due: dayBefore(0) } },
    "kanji-sakura-progress": { [`word-reading:${first.word}`]: true },
  });
  await page.goto("/study?level=N5&kanji=一");
  await page.getByRole("button", { name: "Add a note" }).click();
  await page.getByLabel("My note").fill("one line, like a finger");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  // Leaving right after typing keeps the rest.
  await page.getByLabel("My note").fill("one line, like one finger");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("二");
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByText("one line, like one finger")).toBeVisible();
  await page.getByRole("button", { name: "Hide meanings" }).click();
  await expect(page.getByText("one line, like one finger")).toHaveCount(0);
  await page.getByRole("button", { name: "Show my note" }).click();
  await expect(page.getByText("one line, like one finger")).toBeVisible();

  // A wrong answer; the note of the word is offered only after it.
  await page.goto("/quiz?mode=word-meaning&source=due");
  await expect(question(page)).toHaveText(first.word);
  await expect(page.getByRole("button", { name: "Add a note" })).toHaveCount(0);
  await page.locator("#quiz-answer").fill("umbrella");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Add a note" })).toBeVisible();

  await page.goto("/saved?list=mistakes");
  await expect(page.getByText("You answered: umbrella")).toBeVisible();
  await expect(page.getByText(/Wrong 1 times/)).toBeVisible();
  await page.getByText("Put in a list").click();
  await page.getByLabel("Name of the list").fill("N5 hard");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByLabel("N5 hard")).toBeChecked();

  // My notes: search in the text of the note, then hide it.
  await page.getByRole("button", { name: /^My notes 1/ }).click();
  await page.getByLabel("Search in this list").fill("finger");
  await expect(page.getByRole("link", { name: "一", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Hide notes" }).click();
  await expect(page.getByRole("button", { name: "Show my note" })).toBeVisible();
  await page.getByLabel("Search in this list").fill("elephant");
  await expect(page.getByRole("link", { name: "一", exact: true })).toHaveCount(0);

  // The own list: practise from it, rename it, delete it.
  await page.getByRole("button", { name: /^N5 hard 1/ }).click();
  await page.getByRole("link", { name: "Questions about these (1)" }).click();
  await expect(page.getByText("1 of 4", { exact: true })).toBeVisible();
  await page.goBack();
  await page.locator("main").getByText("Edit", { exact: true }).click();
  await page.getByRole("button", { name: "Delete this list" }).click();
  await page.getByRole("alert").getByRole("button", { name: "Delete this list" }).click();
  await expect(page.getByRole("button", { name: /^N5 hard/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^All saved 1/ })).toBeVisible();
  expect(Object.keys(await saved(page, "notes"))).toEqual(["kanji:一"]);
});

test("a kanji is written by hand, and only writing from memory counts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/write?kanji=二三");
  const pad = page.getByRole("img", { name: "Draw here" });
  const strokes = (kanji: string) =>
    (
      JSON.parse(
        readFileSync(`public/strokes/${kanji.codePointAt(0)!.toString(16)}.json`, "utf8"),
      ) as string[]
    ).map(pathPoints);
  async function draw(points: [number, number][]) {
    const box = (await pad.boundingBox())!;
    const at = ([x, y]: [number, number]) =>
      [box.x + (x / 109) * box.width, box.y + (y / 109) * box.height] as const;
    await page.mouse.move(...at(points[0]));
    await page.mouse.down();
    for (const point of points.slice(1)) {
      await page.mouse.move(...at(point));
    }
    await page.mouse.up();
  }
  const [one, two] = strokes("二");
  await expect(page.getByText("Stroke 1 of 2")).toBeVisible();
  await draw(two);
  await expect(page.getByText("That stroke comes later.")).toBeVisible();
  await draw([...one].reverse());
  await expect(page.getByText("Right place, but from the other end.")).toBeVisible();
  await draw(one);
  await draw(two);
  await expect(page.getByText("Written! Strokes to try again: 1")).toBeVisible();
  expect((await saved(page, "skills"))["kanji:二"].writing.slice(0, 2)).toEqual([0, 1]);

  await page.getByRole("button", { name: "Next kanji" }).click();
  await page.getByRole("button", { name: "Guide" }).click();
  for (const stroke of strokes("三")) {
    await draw(stroke);
  }
  await expect(page.getByText("Written! Strokes to try again: 0")).toBeVisible();
  expect(await saved(page, "skills")).not.toHaveProperty("kanji:三");
  await page.getByRole("button", { name: "Next kanji" }).click();
  await expect(page.getByText("You wrote everything here.")).toBeVisible();
});

test("strokes can be watched one by one", async ({ page }) => {
  await page.goto("/study?level=N5&kanji=三");
  await page.getByRole("button", { name: "Stroke order", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "One stroke on" }).click();
  await expect(dialog.getByText("Stroke 1 of 3")).toBeVisible();
  await expect(dialog.locator(".stroke-draw")).toHaveCount(1);
  await dialog.getByRole("button", { name: "Numbers" }).click();
  await dialog.getByRole("button", { name: "One stroke on" }).click();
  await expect(dialog.locator("svg text")).toHaveText(["1", "2"]);
  await dialog.getByRole("button", { name: "Slowly" }).click();
  await expect(dialog.locator(".stroke-draw")).toHaveCount(3);
  await dialog.getByRole("button", { name: "Write", exact: true }).click();
  await expect(dialog.getByRole("img", { name: "Draw here" })).toBeVisible();
});

test("home answers what to study next, step by step", async ({ page }) => {
  const known = wordsByLevel.N5[60].word;
  await withSaves(page, {
    "kanji-sakura-plan": { level: "N5", perDay: 5, weekdays: [0, 1, 2, 3, 4, 5, 6], exam: "" },
    "kanji-sakura-reviews": { [known]: { step: 1, due: dayBefore(0) } },
    "kanji-sakura-progress": { [`known:${known}`]: true },
  });
  const steps = page.locator("main ol").first();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What to study next");
  await expect(page.getByText("Review: 0 of 1")).toBeVisible();
  await page.locator("main a.bg-rose-700").first().click();
  await expect(page).toHaveURL(/source=due/);

  await page.goto("/study?level=N5&kanji=一");
  for (let count = 0; count < 3; count += 1) {
    await page.getByRole("button", { name: "I studied this, next" }).click();
  }
  await page.goto("/");
  await expect(steps.getByRole("link", { name: /New words/ })).toContainText("Done");
  await expect(steps.getByRole("link", { name: /Today's summary/ })).toContainText(/0 of \d/);

  // Quick keeps only the review, and the choice stays after a reload.
  await page.getByRole("button", { name: "Quick" }).click();
  await expect(steps.getByRole("listitem")).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("button", { name: "Quick" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Deep" }).click();
  await steps.getByRole("button", { name: /related kanji/ }).click();
  await expect(page.getByRole("dialog", { name: "Look around" })).toBeVisible();
});

test("a week can have a different target for each day", async ({ page }) => {
  await withSaves(page, plan("N5"));
  await page.goto("/plan");
  await expect(page.getByText("0 of 10 new words today")).toBeVisible();
  await page.getByRole("button", { name: "Change the plan" }).click();
  await page.getByRole("button", { name: "Different for each day" }).click();
  for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]) {
    await page.getByLabel(day, { exact: true }).fill(day === "Sun" ? "0" : "7");
  }
  await page.getByRole("button", { name: "Start this plan" }).click();
  const kept = await saved(page, "plan");
  expect(kept.targets).toEqual([0, 7, 7, 7, 7, 7, 7]);
  expect(kept.weekdays).toEqual([1, 2, 3, 4, 5, 6]);

  // Only today is a day off; the week stays.
  if (new Date().getDay() !== 0) {
    await page.getByRole("button", { name: "Rest today" }).click();
    await expect(page.getByText("No study planned today. Rest well!")).toBeVisible();
    await page.getByRole("button", { name: "As usual (7)" }).click();
    await expect(page.getByText("0 of 7 new words today")).toBeVisible();
  }
});

test("every number on the numbers page counts one thing", async ({ page }) => {
  const [first, second] = wordsByLevel.N5;
  await withSaves(page, {
    "kanji-sakura-progress": { [`known:${first.word}`]: true, [`word-reading:${second.word}`]: true },
    "kanji-sakura-days": { [dayBefore(1)]: [`new:${first.word}`], [dayBefore(0)]: [`new:${second.word}`, `review:${first.word}`] },
    "kanji-sakura-skills": { [`word:${second.word}`]: { reading: [2, 1, 1, 1] } },
  });
  await page.goto("/profile");
  await page.getByRole("link", { name: "My learning in numbers" }).click();
  const number = (name: string) =>
    page.locator("main dl").first().locator("div", { hasText: name }).locator("dd");
  await expect(number("Words studied")).toHaveText("2");
  await expect(number("Reviews answered right on time")).toHaveText("1");
  await expect(number("Right answers, one a day for each skill")).toHaveText("2");
  await expect(number("Mastered")).toHaveText("0");
  await expect(page.getByText("0 strong, 1 going well, 0 to practise")).toBeVisible();
});

const inLesson = (page: Page, text: string) => page.locator("main ol li", { hasText: text });
const answerRight = async (page: Page, level: WordLevel) => {
  const word = (await question(page).textContent())!;
  await page.locator("#quiz-answer").fill(wordOf(level, word).reading);
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^Correct/)).toBeVisible();
};

test("one answer in an ordinary quiz fills no daily goal and completes no practice", async ({ page }) => {
  await withSaves(page, plan("N1"));
  await page.goto("/quiz?mode=word-reading&level=N1");
  await page.locator("summary").click();
  await page.getByRole("group", { name: "Questions in one round" }).getByRole("button", { name: "5", exact: true }).click();
  await expect(page.getByText("1 of 5", { exact: true })).toBeVisible();
  await answerRight(page, "N1");

  await page.goto("/");
  await expect(inLesson(page, "New words")).toContainText("0 of 10");
  await expect(inLesson(page, "Today's exercises")).toHaveCount(0);
  await page.goto("/plan");
  await expect(page.getByText("0 of 10 new words today").first()).toBeVisible();
  await page.goto("/profile");
  await expect(page.getByText("1 of 1,906 words")).toBeVisible();
});

test("the round of today's words fills the daily goal", async ({ page }) => {
  await withSaves(page, plan("N1"));
  await page.goto("/quiz?mode=word-reading&level=N1&source=today");
  await answerRight(page, "N1");
  await page.goto("/plan");
  await expect(page.getByText("1 of 10 new words today").first()).toBeVisible();
});

test("today's exercises are done after the last answer, and survive a reload and other quizzes", async ({ page }) => {
  await withSaves(page, { ...plan("N5"), ...studied(["一人", "二つ"]) });
  const step = inLesson(page, "Today's exercises");

  // Both words answered in another quiz: the exercises have not begun.
  await page.goto("/quiz?mode=word-reading&level=N5&source=all");
  await page.locator("#quiz-answer").fill("ん");
  await page.keyboard.press("Enter");
  await page.goto("/");
  await expect(step).toContainText("0 of 8");

  const pick = () => page.locator("fieldset button").first().click();
  await step.getByRole("link").click();
  await expect(page.getByText("1 of 8", { exact: true })).toBeVisible();
  await pick();
  await page.goto("/");
  await expect(step).toContainText("1 of 8, in progress");

  await step.getByRole("link").click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  for (let turn = 2; turn <= 8; turn += 1) {
    await expect(page.getByText(`${turn} of 8`, { exact: true })).toBeVisible();
    await pick();
    if (turn === 5) {
      await page.reload();
    }
    if (turn === 7) {
      await page.goto("/");
      await expect(step).toContainText("7 of 8, in progress");
      await step.getByRole("link").click();
    }
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.goto("/");
  await expect(step).toContainText("Done");
});
