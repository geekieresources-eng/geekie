import logoAsset from "@/assets/geekie-logo.png.asset.json";

/**
 * Branded full-screen loading splash shown while routes load.
 * Uses the Geekie logo and the brand sky-blue / deep-blue / orange palette.
 */
export function LoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Geekie I-Solutions"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "var(--gradient-hero)" }}
    >
      {/* Soft glow behind the logo */}
      <div
        aria-hidden
        className="absolute h-72 w-72 rounded-full blur-3xl loading-glow"
        style={{ background: "color-mix(in oklch, var(--sky-bright) 35%, transparent)" }}
      />

      <div className="relative flex flex-col items-center gap-8 px-6">
        {/* Logo with pulsing ring */}
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden
            className="absolute h-40 w-40 rounded-full border loading-ring"
            style={{ borderColor: "color-mix(in oklch, var(--sky-bright) 55%, transparent)" }}
          />
          <span
            aria-hidden
            className="absolute h-40 w-40 rounded-full border loading-ring loading-ring-delay"
            style={{ borderColor: "color-mix(in oklch, var(--ember) 45%, transparent)" }}
          />
          <img
            src={logoAsset.url}
            alt="Geekie I-Solutions Limited"
            className="h-28 w-auto drop-shadow-2xl loading-logo"
            width={160}
            height={140}
          />
        </div>

        {/* Progress bar */}
        <div
          className="h-1.5 w-56 overflow-hidden rounded-full"
          style={{ background: "color-mix(in oklch, var(--sky-bright) 18%, transparent)" }}
        >
          <div
            className="h-full w-1/2 rounded-full loading-bar"
            style={{ background: "var(--gradient-accent)" }}
          />
        </div>

        <p
          className="text-sm font-medium tracking-wide"
          style={{ color: "color-mix(in oklch, var(--sky-bright) 85%, white)" }}
        >
          Empowering Minds, Driving Innovations!
        </p>
      </div>
    </div>
  );
}
