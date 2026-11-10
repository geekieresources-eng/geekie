import { useEffect, useRef, useState } from "react";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Home, RotateCw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/geekie-logo.png.asset.json";
import { reportLovableError } from "@/lib/lovable-error-reporting";

/** Shared recovery boundary; never expose internal error details to visitors. */
export function ErrorRecoveryScreen({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const [retrying, setRetrying] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    heading.current?.focus();
    reportLovableError(error instanceof Error ? error : new Error("Unexpected application error"), {
      boundary: "tanstack_error_recovery",
    });
  }, [error]);

  async function retry() {
    setRetrying(true);
    setStatus("Trying to load the page again…");
    try {
      await router.invalidate();
      reset();
      setStatus("If the page still won't load, please try again or return home.");
    } catch {
      setStatus("The page still couldn't load. Please try again or return home.");
    } finally {
      setRetrying(false);
    }
  }

  return (
    <main className="recovery-screen flex min-h-svh items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg text-center">
        <img src={logo.url} alt="Geekie I-Solutions Limited" width={160} height={140} className="mx-auto mb-8 h-24 w-auto" />
        <ShieldAlert aria-hidden="true" className="mx-auto mb-5 size-9 text-ember" />
        <h1 ref={heading} tabIndex={-1} className="font-display text-3xl font-semibold leading-tight tracking-normal outline-none sm:text-4xl">
          Let's get you back on track
        </h1>
        <p className="mt-4 text-base leading-relaxed text-sky-soft">
          Something unexpected stopped this page from loading. You can try again or return to the Geekie home page.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={retry} disabled={retrying} className="btn-primary min-h-11 rounded-md">
            <RotateCw aria-hidden="true" />{retrying ? "Retrying…" : "Retry"}
          </Button>
          <Button asChild variant="outline" className="min-h-11 text-foreground">
            <a href="/"><Home aria-hidden="true" />Return Home</a>
          </Button>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className="mt-5 min-h-12 text-sm text-sky-soft">{status}</p>
      </div>
    </main>
  );
}