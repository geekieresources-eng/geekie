import logoAsset from "@/assets/geekie-logo.png.asset.json";
import { useEffect, useState } from "react";

/**
 * Branded full-screen loading splash shown while routes load.
 * Uses the Geekie logo and the brand sky-blue / deep-blue / orange palette.
 */
export function LoadingScreen() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    setStatus("Loading Geekie I-Solutions. Please wait.");
    const timer = window.setTimeout(() => {
      setStatus("Still loading Geekie I-Solutions. Thank you for your patience.");
    }, 10000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className="loading-screen fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-y-auto py-8"
    >
      <div className="relative flex flex-col items-center gap-8 px-6">
        {/* Logo with pulsing ring */}
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden
            className="absolute h-40 w-40 rounded-full border loading-ring loading-ring-sky"
          />
          <span
            aria-hidden
            className="absolute h-40 w-40 rounded-full border loading-ring loading-ring-delay loading-ring-ember"
          />
          <img
            src={logoAsset.url}
            alt=""
            className="h-28 w-auto drop-shadow-2xl loading-logo"
            width={160}
            height={140}
          />
        </div>

        {/* Progress bar */}
        <div
          aria-hidden="true"
          className="loading-track h-1.5 w-56 max-w-full overflow-hidden rounded-full"
        >
          <div
            className="h-full w-1/2 rounded-full loading-bar"
          />
        </div>

        <div className="text-center">
          <p aria-hidden="true" className="text-lg font-semibold">Loading Geekie I-Solutions</p>
          <p aria-hidden="true" className="mt-2 text-sm text-sky-soft">{status.startsWith("Still") ? "Still loading. Thank you for your patience." : "Please wait…"}</p>
          <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{status}</p>
        </div>
        <p className="text-center text-sm font-medium text-sky-soft">
          Empowering Minds, Driving Innovations!
        </p>
      </div>
    </div>
  );
}
