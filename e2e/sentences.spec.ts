import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const n4 = JSON.parse(readFileSync("public/sentences/n4.json", "utf8"));

test("a lesson shows the sentences of its level, online and offline", async ({ page, context }) => {
  await page.goto("/study/?level=N4&kanji=魚");
  await expect(page.getByText(n4["魚"].ja)).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() => page.evaluate(async () => Boolean(await caches.match("/sentences/n3.json"))), {
      timeout: 60_000,
    })
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(n4["魚"].ja)).toBeVisible();
});

test("a sentence question works above N5", async ({ page }) => {
  await page.goto("/quiz/?level=N3&mode=sentence-fill");
  await expect(page.getByText("＿＿")).toBeVisible();
  await expect(page.locator("fieldset button")).toHaveCount(4);
});

test("a word is typed when its sentence cannot be loaded", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  await page.route("**/sentences/n3.json", (route) => route.abort());
  await page.goto("/quiz/?level=N3&mode=sentence-fill");
  await expect(page.locator("#quiz-answer")).toBeVisible();
  await context.close();
});
