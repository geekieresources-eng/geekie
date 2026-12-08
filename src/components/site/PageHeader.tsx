import type { ReactNode } from "react";
import cover from '@/assets/innovation-bg.jpg';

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
    <section className="surface-deep relative overflow-hidden cinematic-header">
      <img src={cover} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
      <div className="cinematic-shade absolute inset-0 pointer-events-none" />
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
