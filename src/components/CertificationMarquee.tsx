import { motion } from "framer-motion";
import { CERTIFICATIONS } from "@/data/brand";

const marqueeItems = [...CERTIFICATIONS, ...CERTIFICATIONS, ...CERTIFICATIONS];

interface CertificationMarqueeProps {
  variant?: "marquee" | "grid";
}

const CertificationMarquee = ({ variant = "marquee" }: CertificationMarqueeProps) => {
  if (variant === "grid") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {CERTIFICATIONS.map((cert) => (
          <div
            key={cert.id}
            className="flex flex-col justify-between p-5 rounded-2xl border border-[#ecdfc9] bg-white hover:border-[#24120d]/30 transition-colors"
          >
            <div>
              <div className="h-16 flex items-center justify-start mb-4">
                <img
                  src={cert.logo}
                  alt={`${cert.name} Certification`}
                  className="max-h-14 max-w-[120px] object-contain"
                  loading="lazy"
                />
              </div>
              <p className="text-[13px] text-[#7f6a5c]">
                {cert.name}
              </p>
              <h4 className="font-display text-2xl text-[#24120d] mt-1 leading-tight">
                {cert.fullName}
              </h4>
            </div>
            <div className="mt-4 pt-3 border-t border-[#ecdfc9]">
              {cert.regNumber && (
                <p className="text-[13px] font-medium text-[#24120d]">
                  {cert.regNumber}
                </p>
              )}
              <p className="text-xs text-[#7f6a5c] mt-1 leading-relaxed">
                {cert.scope}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden py-4">
      <motion.div
        className="flex items-stretch gap-5 w-max"
        animate={{ x: ["0%", "-33.333%"] }}
        transition={{
          x: {
            duration: 24,
            repeat: Infinity,
            ease: "linear",
          },
        }}
      >
        {marqueeItems.map((cert, i) => (
          <div
            key={`${cert.id}-${i}`}
            className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-[#ecdfc9] bg-[#faf1e1]/70 min-w-[260px]"
          >
            <div className="w-14 h-14 rounded-xl bg-white border border-[#ecdfc9] flex items-center justify-center p-2 shrink-0">
              <img
                src={cert.logo}
                alt={`${cert.name} Certification`}
                className="max-w-full max-h-full object-contain"
                loading="lazy"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[13px] text-[#7f6a5c] block">
                {cert.name}
              </span>
              <span className="font-display text-xl text-[#24120d] block leading-tight mt-0.5 truncate">
                {cert.regNumber || cert.fullName}
              </span>
              <span className="text-[11.5px] text-[#7f6a5c] block mt-0.5 truncate">
                {cert.scope}
              </span>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default CertificationMarquee;
