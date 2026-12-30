import { createStore, isRecord } from "./store";

// The learner's own lists of saved items. An item can be in many of them: a
// list only holds its name ("word:海外"), never a copy.
export type Collection = { name: string; at: number; items: string[] };
export type Collections = Record<string, Collection>;

export const COLLECTION_NAME_LENGTH = 40;
// Filled by saving something while looking around.
export const FOUND = "found";

const store = createStore<Collections>("kanji-sakura-collections", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).flatMap(([id, item]) =>
          isRecord(item) && typeof item.name === "string" && Array.isArray(item.items)
            ? [
                [
                  id,
                  {
                    name: item.name,
                    at: Number(item.at) || 0,
                    items: item.items.filter((entry) => typeof entry === "string"),
                  },
                ],
              ]
            : [],
        ),
      )
    : {},
);

export const useCollections = store.use;
export const readCollections = store.read;
export const restoreCollections = store.write;

const cleanName = (name: string) => name.trim().slice(0, COLLECTION_NAME_LENGTH);

// Gives back the id, also when a list with this name already exists.
export function makeCollection(name: string) {
  const wanted = cleanName(name);
  if (!wanted) {
    return "";
  }
  const saved = store.read();
  const same = Object.entries(saved).find(([, item]) => item.name === wanted);
  if (same) {
    return same[0];
  }
  const id = `c${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  store.write({ ...saved, [id]: { name: wanted, at: Date.now(), items: [] } });
  return id;
}

export function renameCollection(id: string, name: string) {
  const saved = store.read();
  if (saved[id] && cleanName(name)) {
    store.write({ ...saved, [id]: { ...saved[id], name: cleanName(name) } });
  }
}

export function removeCollection(id: string) {
  const { [id]: _removed, ...rest } = store.read();
  if (_removed) {
    store.write(rest);
  }
}

export function setInCollection(id: string, item: string, inside: boolean) {
  const saved = store.read();
  const list = saved[id] ?? (id === FOUND ? { name: "", at: Date.now(), items: [] } : undefined);
  if (list && list.items.includes(item) !== inside) {
    store.write({
      ...saved,
      [id]: {
        ...list,
        items: inside ? [item, ...list.items] : list.items.filter((other) => other !== item),
      },
    });
  }
}

export function removeFromAll(item: string) {
  const saved = store.read();
  if (Object.values(saved).some(({ items }) => items.includes(item))) {
    store.write(
      Object.fromEntries(
        Object.entries(saved).map(([id, list]) => [
          id,
          { ...list, items: list.items.filter((other) => other !== item) },
        ]),
      ),
    );
  }
}

// Both devices changed the same list: keep what is in either.
export function joinCollections(local: unknown, remote: unknown) {
  return isRecord(local) &&
    isRecord(remote) &&
    Array.isArray(local.items) &&
    Array.isArray(remote.items)
    ? { ...remote, items: [...new Set([...remote.items, ...local.items])] }
    : remote;
}
