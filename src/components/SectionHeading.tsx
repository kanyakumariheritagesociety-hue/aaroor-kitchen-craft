import { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  centered?: boolean;
}

const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  centered = false,
}: SectionHeadingProps) => {
  return (
    <div className={`${centered ? "text-center max-w-2xl mx-auto" : "max-w-2xl"} mb-10 md:mb-12`}>
      {eyebrow && (
        <p className="lab-eyebrow mb-3">{eyebrow}</p>
      )}
      <h2 className="font-display text-4xl md:text-6xl text-[#24120d] tracking-[-0.03em] leading-[0.95]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-[15px] text-[#553f35] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
