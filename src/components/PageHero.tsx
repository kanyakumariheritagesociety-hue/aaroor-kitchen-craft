import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: ReactNode;
  title: ReactNode;
  accent: string;
  after?: string;
  art: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

const PageHero = ({ eyebrow, title, accent, after, art, actions, children }: PageHeroProps) => (
  <header className="grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-14 items-center">
    <div>
      <p className="lab-eyebrow mb-4">{eyebrow}</p>
      <h1 className="font-display text-6xl sm:text-7xl md:text-8xl tracking-[-0.03em] leading-[0.94]">
        {title}{" "}
        <em className="italic" style={{ color: "var(--flav)" }}>
          {accent}
        </em>
        {after}
      </h1>
      <div className="mt-6 text-[17px] text-[#553f35] leading-relaxed max-w-xl">{children}</div>
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
    </div>
    <div className="min-w-0">{art}</div>
  </header>
);

export default PageHero;
