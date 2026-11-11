import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="surface-deep relative overflow-hidden">
      <div className="absolute inset-0 opacity-50 pointer-events-none"
           style={{ backgroundImage: "radial-gradient(600px 300px at 80% 0%, color-mix(in oklch, var(--ember) 20%, transparent), transparent 60%)" }} />
      <div className="container-x relative py-14 md:py-28">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="mt-4 md:mt-5 font-display text-3xl sm:text-4xl md:text-6xl font-bold text-white max-w-4xl leading-[1.08]">
          {title}
        </h1>
        {description && (
          <p className="mt-4 md:mt-5 text-base md:text-lg text-white/75 max-w-2xl">{description}</p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
