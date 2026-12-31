import { expect, test, type Browser, type Page } from "@playwright/test";
import { allLevelWords, wordsByLevel } from "../app/data/levelWords";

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

// What the account holds, read past the rules.
async function inAccount(uid: string, part: string) {
  const answer = await fetch(`${firestore}/users/${uid}/saves/${part}`, {
    headers: { Authorization: "Bearer owner" },
  });
  const { fields } = await answer.json();
  return fields ? Object.keys(JSON.parse(fields.text.stringValue)).length : 0;
}

const learned = (from: number, to: number) =>
  Object.fromEntries(allLevelWords.slice(from, to).map(({ word }) => [`studied:${word}`, true]));

async function openWith(browser: Browser, email: string, isNew: boolean, progress = {}) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/guide");
  await page.evaluate((saved) => {
    localStorage.setItem("kanji-sakura-progress", JSON.stringify(saved));
  }, progress);
  await page.goto(`/account${isNew ? "?new=1" : ""}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill("sakura-test-1");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/profile/);
  await expect(page.getByText("Saved in your account")).toBeVisible();
  return page;
}

const onDevice = (page: Page) =>
  page.evaluate(() => {
    try {
      return Object.keys(JSON.parse(localStorage.getItem("kanji-sakura-progress") ?? "{}")).length;
    } catch {
      return -1;
    }
  });
const uidOf = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("kanji-sakura-account")!).uid as string);
const deleteAccount = async (page: Page) => {
  await page.getByRole("button", { name: "Delete my account" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
};

test("a device without room never erases the account", async ({ browser }) => {
  const email = `full-${Date.now()}@example.com`;
  const first = await openWith(browser, email, true, learned(0, 2000));
  const uid = await uidOf(first);
  const full = await openWith(browser, email, false);
  expect(await onDevice(full)).toBe(2000);

  await first.evaluate((saved) => {
    localStorage.setItem("kanji-sakura-progress", JSON.stringify(saved));
  }, learned(0, 4300));
  await first.reload();
  await expect.poll(() => inAccount(uid, "progress")).toBe(4300);

  // Room for one longer copy, not for two.
  const grows = JSON.stringify(learned(0, 4300)).length - JSON.stringify(learned(0, 2000)).length;
  await full.evaluate((room) => {
    let count = 0;
    for (let size = 20_000; size >= 100; ) {
      try {
        localStorage.setItem(`junk${count}`, "x".repeat(size));
        count += 1;
      } catch {
        size = Math.floor(size / 2);
      }
    }
    for (let freed = 0, at = 0; freed < room; at += 1) {
      freed += localStorage.getItem(`junk${at}`)?.length ?? room;
      localStorage.removeItem(`junk${at}`);
    }
  }, Math.round(grows * 1.35));

  for (let round = 0; round < 3; round += 1) {
    const synced = full.waitForResponse(/documents:commit|:batchGet/);
    await full.reload();
    await synced;
    await full.waitForTimeout(1500);
    expect(await inAccount(uid, "progress")).toBe(4300);
  }
  await first.reload();
  await expect(first.getByText("Saved in your account")).toBeVisible();
  expect(await onDevice(first)).toBe(4300);
});

test("without any room the account stays whole too", async ({ browser }) => {
  const email = `none-${Date.now()}@example.com`;
  const first = await openWith(browser, email, true, learned(0, 100));
  const uid = await uidOf(first);
  const full = await openWith(browser, email, false);
  await first.evaluate((saved) => {
    localStorage.setItem("kanji-sakura-progress", JSON.stringify(saved));
  }, learned(0, 1500));
  await first.reload();
  await expect.poll(() => inAccount(uid, "progress")).toBe(1500);
  await full.evaluate(() => {
    for (let size = 100_000, at = 0; size >= 1; at += 1) {
      try {
        localStorage.setItem(`junk${at}`, "x".repeat(size));
      } catch {
        size = Math.floor(size / 2);
      }
    }
  });
  for (let round = 0; round < 2; round += 1) {
    await full.reload();
    await expect(full.getByText(/^Saved on this device/)).toBeVisible();
    expect(await onDevice(full)).toBe(100);
    expect(await inAccount(uid, "progress")).toBe(1500);
  }
  // With room again, everything arrives.
  await full.evaluate(() => {
    Object.keys(localStorage).filter((key) => key.startsWith("junk")).forEach((key) => localStorage.removeItem(key));
  });
  await full.reload();
  await expect(full.getByText("Saved in your account")).toBeVisible();
  expect(await onDevice(full)).toBe(1500);
});

for (const damage of ['{"studied:', "[]", null]) {
  test(`a save that is ${damage === null ? "missing" : `damaged (${damage})`} comes back from the account`, async ({ browser }) => {
    const page = await openWith(browser, `damaged-${Date.now()}-${Math.random()}@example.com`, true, learned(0, 50));
    const uid = await uidOf(page);
    await page.evaluate((text) => {
      if (text === null) {
        localStorage.removeItem("kanji-sakura-progress");
      } else {
        localStorage.setItem("kanji-sakura-progress", text);
      }
    }, damage);
    await page.reload();
    await expect(page.getByText("Saved in your account")).toBeVisible();
    await expect.poll(() => onDevice(page)).toBe(50);
    expect(await inAccount(uid, "progress")).toBe(50);
  });
}

test("a word marked over a damaged save is added to the account", async ({ browser }) => {
  const page = await openWith(browser, `over-${Date.now()}@example.com`, true, learned(0, 50));
  const uid = await uidOf(page);
  await page.route(/127\.0\.0\.1:8080/, (route) => route.abort());
  await page.goto(`/words/${allLevelWords[60].slug}`);
  await page.evaluate(() => localStorage.setItem("kanji-sakura-progress", '{"studied:'));
  await page.reload();
  await page.getByRole("button", { name: "Mark as learned" }).click();
  await page.unroute(/127\.0\.0\.1:8080/);
  await page.goto("/profile");
  await expect(page.getByText("Saved in your account")).toBeVisible();
  await expect.poll(() => onDevice(page)).toBe(51);
  expect(await inAccount(uid, "progress")).toBe(51);
});

test("a damaged copy in the account is replaced, not obeyed", async ({ browser }) => {
  const page = await openWith(browser, `remote-${Date.now()}@example.com`, true, learned(0, 50));
  const uid = await uidOf(page);
  await fetch(`${firestore}/users/${uid}/saves/progress`, {
    method: "PATCH",
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { text: { stringValue: "{broken" } } }),
  });
  await page.reload();
  await expect(page.getByText("Saved in your account")).toBeVisible();
  expect(await onDevice(page)).toBe(50);
  expect(await inAccount(uid, "progress")).toBe(50);
});

test("deleting an account that stops halfway loses nothing", async ({ browser }) => {
  const page = await openWith(browser, `half-${Date.now()}@example.com`, true, learned(0, 50));
  const uid = await uidOf(page);
  await page.route(/accounts:delete/, (route) => route.abort());
  await deleteAccount(page);
  await expect(page.locator("main [role=alert]")).toBeVisible();
  expect(await onDevice(page)).toBe(50);
  await expect.poll(() => inAccount(uid, "progress")).toBe(50);

  await page.unroute(/accounts:delete/);
  await page.reload();
  await expect(page.getByText("Saved in your account")).toBeVisible();
  expect(await onDevice(page)).toBe(50);
  await deleteAccount(page);
  await expect(page.getByText("Saved in your account")).toHaveCount(0);
  await expect.poll(() => inAccount(uid, "progress")).toBe(0);
  expect(await onDevice(page)).toBe(50);
});

test("another open device keeps its words and never fills a deleted account", async ({ browser }) => {
  const email = `gone-${Date.now()}@example.com`;
  const first = await openWith(browser, email, true, learned(0, 50));
  const uid = await uidOf(first);
  const other = await openWith(browser, email, false);
  await other.goto(`/words/${allLevelWords[60].slug}`);
  await expect(other.getByRole("button", { name: "Mark as learned" })).toBeVisible();

  await deleteAccount(first);
  await expect(first.getByText("Saved in your account")).toHaveCount(0);
  await expect.poll(() => inAccount(uid, "progress")).toBe(0);

  await other.getByRole("button", { name: "Mark as learned" }).click();
  await expect
    .poll(() => other.evaluate(() => localStorage.getItem("kanji-sakura-account")), { timeout: 15_000 })
    .toBe("null");
  expect(await onDevice(other)).toBe(51);
  expect(await inAccount(uid, "progress")).toBe(0);
});

test("clearing the progress still clears it everywhere", async ({ browser }) => {
  const email = `clear-${Date.now()}@example.com`;
  const first = await openWith(browser, email, true, learned(0, 50));
  const uid = await uidOf(first);
  const other = await openWith(browser, email, false);
  await first.evaluate(() => localStorage.setItem("kanji-sakura-progress", "{}"));
  await first.reload();
  await expect.poll(() => inAccount(uid, "progress")).toBe(0);
  await other.reload();
  await expect.poll(() => onDevice(other)).toBe(0);
});
