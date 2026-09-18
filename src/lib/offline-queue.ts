/**
 * Offline submission queue.
 *
 * Demo bookings and contact-form submissions made without a connection are
 * stored in localStorage and replayed to /api/public/offline-sync as soon as
 * the browser is online again. Background Sync is registered when available so
 * the browser also retries after the tab is closed.
 */

export type QueuedKind = "demo" | "contact";

export type QueuedItem = {
  id: string;
  kind: QueuedKind;
  payload: Record<string, unknown>;
  queuedAt: string;
  attempts: number;
};

const KEY = "geekie.offline.queue.v1";
const ENDPOINT = "/api/public/offline-sync";
const SYNC_TAG = "geekie-offline-queue";
const EVENT = "geekie:offline-queue";

const hasWindow = () => typeof window !== "undefined";

export function readQueue(): QueuedItem[] {
  if (!hasWindow()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as QueuedItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedItem[]) {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage full / blocked — nothing else we can do */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { pending: items.length } }));
}

export function onQueueChange(cb: (pending: number) => void): () => void {
  if (!hasWindow()) return () => {};
  const handler = () => cb(readQueue().length);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function enqueue(kind: QueuedKind, payload: Record<string, unknown>): QueuedItem {
  const item: QueuedItem = { id: newId(), kind, payload, queuedAt: new Date().toISOString(), attempts: 0 };
  writeQueue([...readQueue(), item]);
  void requestBackgroundSync();
  return item;
}

async function requestBackgroundSync() {
  if (!hasWindow() || !("serviceWorker" in navigator)) return;
  try {
    const reg = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & {
      sync?: { register: (tag: string) => Promise<void> };
    };
    await reg.sync?.register(SYNC_TAG);
  } catch {
    /* Background Sync unsupported — the online listener handles retries */
  }
}

let flushing = false;

/** Try to deliver every queued submission. Returns how many were posted. */
export async function flushQueue(): Promise<number> {
  if (!hasWindow() || flushing) return 0;
  const queue = readQueue();
  if (queue.length === 0) return 0;
  if (!navigator.onLine) return 0;

  flushing = true;
  let delivered = 0;
  const remaining: QueuedItem[] = [];

  try {
    for (const item of queue) {
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: item.id, kind: item.kind, queuedAt: item.queuedAt, payload: item.payload }),
        });
        if (res.ok) {
          delivered += 1;
          continue;
        }
        // 4xx means the payload will never be accepted — drop it rather than loop forever.
        if (res.status >= 400 && res.status < 500) continue;
        remaining.push({ ...item, attempts: item.attempts + 1 });
      } catch {
        remaining.push({ ...item, attempts: item.attempts + 1 });
      }
    }
  } finally {
    flushing = false;
    writeQueue(remaining);
  }

  return delivered;
}

/** Submit now, falling back to the offline queue when the network fails. */
export async function submitOrQueue(
  kind: QueuedKind,
  payload: Record<string, unknown>,
  send: () => Promise<void>,
): Promise<"sent" | "queued"> {
  if (hasWindow() && !navigator.onLine) {
    enqueue(kind, payload);
    return "queued";
  }
  try {
    await send();
    return "sent";
  } catch (err) {
    if (hasWindow() && !navigator.onLine) {
      enqueue(kind, payload);
      return "queued";
    }
    throw err;
  }
}

let wired = false;

/** Wire automatic flushing: on load, when the connection returns, and periodically. */
export function setupOfflineQueue() {
  if (!hasWindow() || wired) return;
  wired = true;

  const attempt = () => void flushQueue();
  window.addEventListener("online", attempt);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") attempt();
  });
  window.setTimeout(attempt, 2000);
  window.setInterval(attempt, 60_000);
}
