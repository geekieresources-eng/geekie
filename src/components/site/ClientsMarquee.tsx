import { CLIENTS } from "@/lib/clients";

export function ClientsMarquee() {
  // Duplicate the list so the marquee loops seamlessly.
  const loop = [...CLIENTS, ...CLIENTS, ...CLIENTS, ...CLIENTS];

  return (
    <section className="border-t border-border bg-background overflow-hidden">
      <div className="container-x py-14">
        <div className="text-center">
          <span
            className="eyebrow"
            style={{
              color: "var(--ember)",
              background: "color-mix(in oklch, var(--ember) 10%, transparent)",
              borderColor: "color-mix(in oklch, var(--ember) 25%, transparent)",
            }}
          >
            Trusted By
          </span>
          <h2 className="mt-4 font-display text-3xl md:text-4xl font-bold">
            Clients we've proudly served
          </h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            Organisations and enterprises whose digital growth we've supported.
          </p>
        </div>
      </div>

      <div
        className="relative pb-14 [--marquee-duration:35s] motion-reduce:[--marquee-duration:0s]"
        style={{ maskImage: "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)" }}
      >
        <div className="flex gap-10 animate-[geekie-marquee_var(--marquee-duration)_linear_infinite] motion-reduce:animate-none w-max">
          {loop.map((c, i) => (
            <div
              key={`${c.name}-${i}`}
              className="shrink-0 h-28 w-56 rounded-2xl border border-border bg-card shadow-card grid place-items-center px-6"
              title={c.name}
            >
              <img
                src={c.logo}
                alt={`${c.name} logo`}
                loading="lazy"
                className="max-h-20 max-w-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes geekie-marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
