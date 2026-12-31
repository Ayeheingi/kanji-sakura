import { expect, test } from "vitest";
import { baseKey, createStore, isRecord, loadSaved } from "../app/data/store";

const key = "kanji-sakura-test";
const storage = () => window.localStorage;

test("an empty save, a missing one and a damaged one are told apart", () => {
  expect(loadSaved(key)).toBeNull();
  storage().setItem(key, '{"a":tr');
  expect(loadSaved(key)).toBeNull();
  storage().setItem(key, "[1]");
  expect(loadSaved(key)).toBeNull();
  storage().setItem(key, "{}");
  expect(loadSaved(key)).toEqual({});
});

test("writing over a damaged save drops the shared copy, a normal write keeps it", () => {
  const store = createStore<object>(key, {}, (value) => (isRecord(value) ? value : {}));
  storage().setItem(baseKey(key), '{"a":1,"b":1}');
  storage().setItem(key, '{"a":1}');
  store.write({ a: 2 });
  expect(storage().getItem(baseKey(key))).toBe('{"a":1,"b":1}');
  storage().setItem(key, '{"a":');
  store.write({ c: 1 });
  expect(storage().getItem(baseKey(key))).toBeNull();
});
