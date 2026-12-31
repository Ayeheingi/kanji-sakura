import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { checkTestBuild } from "../e2e/guard";

test("the browser tests refuse any build that talks to the real Firebase", () => {
  const folder = mkdtempSync(join(tmpdir(), "build-"));
  expect(() => checkTestBuild(folder)).toThrow(/build:test/);
  mkdirSync(join(folder, "static/chunks"), { recursive: true });
  writeFileSync(join(folder, "static/chunks/a.js"), "real()");
  expect(() => checkTestBuild(folder)).toThrow(/build:test/);
  writeFileSync(join(folder, "static/chunks/b.js"), 'x("http://127.0.0.1:9099")');
  expect(() => checkTestBuild(folder)).not.toThrow();
});
