import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const EMULATOR = "http://127.0.0.1:9099";

// Only `npm run build:test` leaves the address of the emulator in the code. Any
// other build would sign up and delete real accounts.
export function checkTestBuild(folder: string) {
  const chunks = join(folder, "static");
  const safe =
    existsSync(chunks) &&
    readdirSync(chunks, { recursive: true, encoding: "utf8" }).some(
      (file) => file.endsWith(".js") && readFileSync(join(chunks, file), "utf8").includes(EMULATOR),
    );
  if (!safe) {
    throw new Error("Not a test build. Run `npm run build:test` first: other builds use the real Firebase.");
  }
}

// A second lock: the browser of the tests cannot find Google's servers at all.
export const noRealFirebase =
  "--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.firebaseapp.com ~NOTFOUND, MAP *.google.com ~NOTFOUND";
