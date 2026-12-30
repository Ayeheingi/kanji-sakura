// Offline support for the installed app. The page registers this file as
// sw.js?v=<build id>, so every deploy installs a fresh copy of the app.
const scope = new URL(self.registration.scope).pathname;
const PREFIX = `kanji-sakura:${scope}:`;
const CACHE = PREFIX + (new URL(self.location.href).searchParams.get("v") || "dev");

const CORE_PAGES = [
  "",
  "learn/",
  "study/",
  "review/",
  "saved/",
  "write/",
  "stats/",
  "today/",
  "chapter/",
  "words/",
  "words/chapter/",
  "practice/",
  "quiz/",
  "search/",
  "summary/",
  "profile/",
  "account/",
  "plan/",
  "guide/",
].map((path) => scope + path);

// Example sentences, which a page loads only when it needs them.
const SENTENCES = ["n4", "n3", "n2", "n1"].map((level) => `${scope}sentences/${level}.json`);

const OFFLINE_PAGE = `<!DOCTYPE html>
<html lang="my"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kanji Sakura</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;padding:1.5rem;text-align:center;font-family:sans-serif;line-height:1.8;background:#fff9fb;color:#4b2436}a{padding:.75rem 1.25rem;border-radius:.75rem;background:#b92a5c;color:#fff;font-weight:700;text-decoration:none}</style>
</head><body><h1>Offline</h1>
<p>ဒီစာမျက်နှာကို မသိမ်းရသေးပါ။ Internet ရတဲ့အခါ ပြန်ဖွင့်ပါ။<br>
This page is not saved yet. Open it again when you are online.<br>
このページはまだ保存されていません。</p>
<a href="${scope}">Kanji Sakura</a></body></html>`;

// Saves a page together with the scripts and styles it needs.
async function savePage(path) {
  const cache = await caches.open(CACHE);
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok || response.redirected) return;

  const html = await response.clone().text();
  const assets = new Set(
    html.match(/\/[\w./-]*_next\/static\/[^"'\\\s<>)]+\.(?:js|css)/g) || [],
  );
  await Promise.all(
    [...assets].map(async (url) => {
      if (!(await cache.match(url))) await cache.add(url);
    }),
  );
  await cache.put(path, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      for (const path of CORE_PAGES) await savePage(path);
      const cache = await caches.open(CACHE);
      await cache.addAll(SENTENCES.map((path) => new Request(path, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

// The app reports each page it opens, so that page also works offline later.
self.addEventListener("message", (event) => {
  const path = event.data && event.data.savePage;
  if (typeof path !== "string" || !path.startsWith(scope)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      if (!(await cache.match(path))) await savePage(path);
    })().catch(() => {}),
  );
});

async function openPage(request) {
  const cache = await caches.open(CACHE);
  // The level and chapter in the address are read in the browser, so one
  // saved copy of a page serves all of them.
  const saved = await cache.match(request, {
    ignoreSearch: true,
    ignoreVary: true,
  });

  try {
    const online = fetch(request);
    if (!saved) return await online;

    // On a very slow connection, do not wait: open the saved copy.
    online.catch(() => {});
    const slow = new Promise((resolve) => setTimeout(resolve, 4000, saved));
    return await Promise.race([online, slow]);
  } catch {
    if (saved) return saved;

    // A study chapter that was never opened: show the same chapter's word
    // list, which is always saved.
    const chapter = new URL(request.url).pathname.match(
      /\/learn\/(n[1-5])\/chapter\/(\d+)\/?$/,
    );
    if (chapter) {
      return Response.redirect(
        `${scope}words/chapter/?level=${chapter[1].toUpperCase()}&chapter=${chapter[2]}`,
      );
    }
    return new Response(OFFLINE_PAGE, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

async function openAsset(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request, { ignoreVary: true });
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(openPage(request));
  } else if (
    url.pathname.includes("/_next/static/") ||
    url.pathname.startsWith(`${scope}icons/`) ||
    url.pathname.startsWith(`${scope}sentences/`) ||
    url.pathname.startsWith(`${scope}strokes/`)
  ) {
    event.respondWith(openAsset(request));
  }
});
