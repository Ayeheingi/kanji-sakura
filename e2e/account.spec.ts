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
