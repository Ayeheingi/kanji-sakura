export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const thisBuild = process.env.NEXT_PUBLIC_BUILD_ID ?? "";

export const canWorkOffline = () =>
  process.env.NODE_ENV === "production" && "serviceWorker" in navigator;

export function saveForOffline(build: string) {
  return navigator.serviceWorker.register(`${base}/sw.js?v=${build}`, {
    scope: `${base}/`,
    updateViaCache: "none",
  });
}

// The newest build online, or "" when it cannot be read.
export async function newestBuild() {
  try {
    const response = await fetch(`${base}/version.json`, { cache: "no-store" });
    const { build } = await response.json();
    return typeof build === "string" ? build : "";
  } catch {
    return "";
  }
}

// Saves the new pages first, so even a slow phone opens the new version.
export async function openNewBuild(build: string) {
  if (canWorkOffline()) {
    const ready = new Promise<void>((resolve) => {
      navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), {
        once: true,
      });
    });
    const tooLong = new Promise<void>((resolve) => setTimeout(resolve, 20_000));
    await saveForOffline(build)
      .then(() => Promise.race([ready, tooLong]))
      .catch(() => {});
  }
  window.location.reload();
}
