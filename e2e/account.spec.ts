import { expect, test, type Browser } from "@playwright/test";
import { wordsByLevel } from "../app/data/levelWords";

const firestore =
  "http://127.0.0.1:8080/v1/projects/kanji-sakura/databases/(default)/documents";
const [first, second] = wordsByLevel.N5;

test.skip(!process.env.FIRESTORE_EMULATOR_HOST, "needs the Firebase emulator");

async function newDevice(browser: Browser, known: string) {
  const context = await browser.newContext();
  await context.addInitScript((word) => {
    if (!localStorage.getItem("test-ready")) {
      localStorage.setItem("test-ready", "1");
      localStorage.setItem("kanji-sakura-progress", JSON.stringify({ [`known:${word}`]: true }));
      localStorage.setItem("kanji-sakura-days", JSON.stringify({ "2026-12-01": [word] }));
    }
  }, known);
  return context.newPage();
}

test("guest progress moves into the account and to a second device", async ({ browser }) => {
  const email = `learner-${Date.now()}@example.com`;
  const phone = await newDevice(browser, first.word);
  await phone.goto("/account?new=1");
  await phone.getByLabel("Email").fill(email);
  await phone.getByLabel(/^Password/).fill("sakura-test-1");
  await phone.locator('button[type="submit"]').click();
  await phone.waitForURL(/profile/);
  await expect(phone.getByText("Saved in your account")).toBeVisible();
  await expect(phone.getByText("1 of 318 words")).toBeVisible();

  const computer = await newDevice(browser, second.word);
  await computer.goto("/account");
  await computer.getByLabel("Email").fill(email);
  await computer.getByLabel(/^Password/).fill("sakura-test-1");
  await computer.locator('button[type="submit"]').click();
  await computer.waitForURL(/profile/);
  await expect(computer.getByText("2 of 318 words")).toBeVisible();

  // Something new on the computer reaches the phone.
  await computer.goto(`/words/${wordsByLevel.N5[2].slug}`);
  await computer.getByRole("button", { name: "Mark as learned" }).click();
  await computer.goto("/profile");
  await expect(computer.getByText("Saved in your account")).toBeVisible();
  await expect(async () => {
    await phone.reload();
    await expect(phone.getByText("3 of 318 words")).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 25_000 });
});

test("an account can only open its own data", async ({ request }) => {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const as = (uid: string) => ({
    Authorization: `Bearer ${part({ alg: "none", typ: "JWT" })}.${part({
      sub: uid, user_id: uid, iss: "https://securetoken.google.com/kanji-sakura",
      aud: "kanji-sakura", iat: 0, exp: 9_999_999_999, auth_time: 0,
      firebase: { sign_in_provider: "password", identities: {} },
    })}.`,
  });
  const save = (uid: string, owner: string, name: string) =>
    request.post(`${firestore}:commit`, {
      headers: as(uid),
      data: {
        writes: [
          {
            update: {
              name: `projects/kanji-sakura/databases/(default)/documents/users/${owner}/saves/${name}`,
              fields: { text: { stringValue: "{}" } },
            },
            updateTransforms: [{ fieldPath: "updated", setToServerValue: "REQUEST_TIME" }],
          },
        ],
      },
    });
  const read = (uid: string, owner: string) =>
    request.get(`${firestore}/users/${owner}/saves/progress`, { headers: as(uid) });

  expect((await save("anna", "anna", "progress")).status()).toBe(200);
  expect((await read("anna", "anna")).status()).toBe(200);
  expect((await read("ben", "anna")).status()).toBe(403);
  expect((await save("ben", "anna", "progress")).status()).toBe(403);
  expect((await save("anna", "anna", "other")).status()).toBe(403);
  expect((await request.get(`${firestore}/users/anna/saves/progress`)).status()).toBe(403);
});

test("place, bookmarks and settings reach a second device, and a report is sent", async ({
  browser,
  request,
}) => {
  const email = `saver-${Date.now()}@example.com`;
  const signIn = async (path: string) => {
    const page = await (await browser.newContext()).newPage();
    await page.goto(path);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel(/^Password/).fill("sakura-test-1");
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/profile/);
    await expect(page.getByText("Saved in your account")).toBeVisible();
    return page;
  };
  const phone = await signIn("/account?new=1");
  await phone.getByRole("button", { name: "Myanmar", exact: true }).click();
  await phone.goto("/study?level=N5&kanji=三");
  await phone.getByRole("button", { name: "三: Save for later", exact: true }).click();
  await phone.getByRole("button", { name: "Add a note" }).click();
  await phone.getByLabel("My note").fill("three lines");
  await phone.getByRole("button", { name: "Next", exact: true }).click();
  await expect(phone.getByRole("heading", { level: 1 })).toHaveText("四");

  await phone.getByRole("button", { name: "Report a mistake in 四" }).click();
  await phone.getByRole("group").getByRole("button", { name: "Stroke order", exact: true }).click();
  await phone.getByLabel("What should it be?").fill("The third line is too long.");
  await phone.getByRole("button", { name: "Send", exact: true }).click();
  await expect(phone.getByText("Thank you. Your report was sent.")).toBeVisible();
  const reports = async () =>
    JSON.stringify(
      await (
        await request.get(`${firestore}/reports?pageSize=300`, {
          headers: { Authorization: "Bearer owner" },
        })
      ).json(),
    );
  const uid = await phone.evaluate(
    () => JSON.parse(localStorage.getItem("kanji-sakura-account")!).uid as string,
  );
  expect(await reports()).toContain(`${uid}_kanji:四`);

  await phone.goto("/profile");
  await expect(phone.getByText("Saved in your account")).toBeVisible();

  const computer = await signIn("/account");
  await expect(
    computer.getByRole("button", { name: "Myanmar", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await computer.goto("/study?level=N5");
  await expect(computer.getByRole("heading", { level: 1 })).toHaveText("四");
  await computer.goto("/saved");
  await expect(computer.getByRole("button", { name: /^All saved 1/ })).toBeVisible();
  await expect(computer.getByText("three lines")).toBeVisible();

  // Deleting the account takes the reports with it.
  await computer.goto("/profile");
  await computer.getByRole("button", { name: "Delete my account" }).click();
  await computer.getByRole("button", { name: "Yes, delete" }).click();
  await expect(computer.getByText("Saved in your account")).toHaveCount(0);
  await expect.poll(reports).not.toContain(uid);
});

test("without the newest rules the rest is saved and signing out works", async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.route(/127\.0\.0\.1:8080/, async (route) => {
    if (/saves\/(lesson|bookmarks|settings|difficult|tests|skills|mistakes|notes|collections)/.test(route.request().postData() ?? "")) {
      await route.fulfill({
        status: 403,
        json: { error: { code: 403, message: "no", status: "PERMISSION_DENIED" } },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("/account?new=1");
  await page.getByLabel("Email").fill(`old-rules-${Date.now()}@example.com`);
  await page.getByLabel(/^Password/).fill("sakura-test-1");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/profile/);
  await expect(page.getByText(/^Saved on this device/)).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("a report is accepted only from its writer and in the right form", async ({ request }) => {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const as = (uid: string) => ({
    Authorization: `Bearer ${part({ alg: "none", typ: "JWT" })}.${part({
      sub: uid, user_id: uid, iss: "https://securetoken.google.com/kanji-sakura",
      aud: "kanji-sakura", iat: 0, exp: 9_999_999_999, auth_time: 0,
      firebase: { sign_in_provider: "password", identities: {} },
    })}.`,
  });
  const good = { uid: "cara", item: "word:二つ", part: "meaning", note: "a pair" };
  const send = async (who: string, change: Partial<typeof good> = {}, id = "cara_word:二つ") =>
    (
      await request.post(`${firestore}:commit`, {
        headers: as(who),
        data: {
          writes: [
            {
              update: {
                name: `projects/kanji-sakura/databases/(default)/documents/reports/${id}`,
                fields: Object.fromEntries(
                  Object.entries({ ...good, ...change }).map(([key, stringValue]) => [
                    key,
                    { stringValue },
                  ]),
                ),
              },
              updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }],
            },
          ],
        },
      })
    ).status();
  const read = async (who: string) =>
    (
      await request.get(`${firestore}/reports/${encodeURIComponent("cara_word:二つ")}`, {
        headers: as(who),
      })
    ).status();

  expect(await send("cara")).toBe(200);
  expect(await send("cara", { note: "two things" })).toBe(200);
  expect(await read("cara")).toBe(200);
  expect(await read("dan")).toBe(403);
  expect(await send("dan")).toBe(403);
  expect(await send("cara", {}, "cara_other")).toBe(403);
  expect(await send("cara", { note: "" })).toBe(403);
  expect(await send("cara", { note: "x".repeat(501) })).toBe(403);
  expect(await send("cara", { part: "spam" })).toBe(403);
  expect(await send("cara", { item: "page:二つ" }, "cara_page:二つ")).toBe(403);
});
