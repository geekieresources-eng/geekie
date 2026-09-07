import { useEffect, useState } from "react";
import { CloudOff, RefreshCw, Wifi } from "lucide-react";

/**
 * Shows a persistent, accessible banner while the browser has no connection, so people
 * understand that what they are reading is a saved copy rather than stale live content.
 */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  const [justBack, setJustBack] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();

    const goOffline = () => {
      setJustBack(false);
      setOffline(true);
    };
    const goOnline = () => {
      setOffline(false);
      setJustBack(true);
      window.setTimeout(() => setJustBack(false), 4000);
    };

    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  if (!offline && !justBack) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-[70] px-3 pb-3 sm:bottom-4 sm:left-4 sm:right-auto sm:px-0 sm:pb-0"
    >
      <div
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur ${
          offline
            ? "border-[color:var(--ember)]/40 bg-[color:var(--ember)]/95 text-white"
            : "border-emerald-500/40 bg-emerald-600/95 text-white"
        }`}
      >
        {offline ? <CloudOff className="h-5 w-5 shrink-0" /> : <Wifi className="h-5 w-5 shrink-0" />}
        <div className="text-sm leading-tight">
          <p className="font-semibold">{offline ? "You're offline" : "Back online"}</p>
          <p className="text-white/85">
            {offline
              ? "Showing saved pages. Forms and new content will work again once you reconnect."
              : "Live content has been restored."}
          </p>
        </div>
        {offline && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-sm font-semibold hover:bg-white/25"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        )}
      </div>
    </div>
  );
}
