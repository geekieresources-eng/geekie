/**
 * Single, guarded service-worker registrar.
 *
 * The service worker is only allowed to run on the real published site.
 * It must never register inside the Lovable editor preview, an iframe or dev,
 * because a cached app shell there would keep serving stale HTML/chunks.
 */

const SW_URL = "/sw.js";

function isBlockedContext(): boolean {
  if (typeof window === "undefined") return true;
  if (!import.meta.env.PROD) return true;

  try {
    if (window.self !== window.top) return true;
  } catch {
    return true; // cross-origin iframe
  }

  const host = window.location.hostname;
  if (host.startsWith("id-preview--") || host.startsWith("preview--")) return true;
  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return true;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return true;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return true;

  if (new URLSearchParams(window.location.search).has("sw") &&
      new URLSearchParams(window.location.search).get("sw") === "off") return true;

  return false;
}

async function unregisterAppWorkers() {
  if (!("serviceWorker" in navigator)) return;
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.allSettled(
    regs
      .filter((r) => {
        const url = r.active?.scriptURL ?? r.installing?.scriptURL ?? r.waiting?.scriptURL ?? "";
        return url.endsWith(SW_URL);
      })
      .map((r) => r.unregister()),
  );
}

/** Key pages pre-saved so they are readable offline even if never visited. */
const KEY_PAGES = ["/", "/gportal", "/about", "/blog", "/contact", "/demo", "/schooldos", "/sstf"];

async function warmKeyPages() {
  if (!("caches" in window) || !navigator.onLine) return;
  try {
    const cache = await caches.open("geekie-pages");
    await Promise.allSettled(
      KEY_PAGES.map(async (path) => {
        if (await cache.match(path)) return;
        const res = await fetch(path, { credentials: "same-origin" });
        if (res.ok) await cache.put(path, res.clone());
      }),
    );
  } catch {
    /* warming is best-effort */
  }
}

export function setupPwa() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  if (isBlockedContext()) {
    void unregisterAppWorkers();
    return;
  }

  window.addEventListener("load", () => {
    void navigator.serviceWorker
      .register(SW_URL, { scope: "/" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        // Give the page a moment to settle before warming the offline cache.
        window.setTimeout(() => void warmKeyPages(), 3000);
      })
      .catch(() => {
        /* offline support is a progressive enhancement — never block the app */
      });
  });
}
