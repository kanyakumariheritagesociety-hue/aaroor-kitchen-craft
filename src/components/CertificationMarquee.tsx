import { motion } from "framer-motion";
import certFssai from "@/assets/cert-fssai.png";
import certSpicesBoard from "@/assets/cert-spices-board.png";
import certDgft from "@/assets/cert-dgft.png";
import certMsme from "@/assets/cert-msme.png";
import certGst from "@/assets/cert-gst.png";

const certifications = [
  { name: "FSSAI", logo: certFssai },
  { name: "Spices Board", logo: certSpicesBoard },
  { name: "DGFT", logo: certDgft },
  { name: "MSME", logo: certMsme },
  { name: "GST", logo: certGst },
];

// Duplicate for seamless loop
const allCerts = [...certifications, ...certifications, ...certifications];

interface CertificationMarqueeProps {
  darkBg?: boolean;
}

const CertificationMarquee = ({ darkBg = false }: CertificationMarqueeProps) => {
  return (
    <div className="overflow-hidden py-4">
      <motion.div
        className="flex items-center gap-16 w-max"
        animate={{ x: ["0%", "-33.33%"] }}
        transition={{
          x: {
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          },
        }}
      >
        {allCerts.map((cert, i) => (
          <div
            key={`${cert.name}-${i}`}
            className={`flex flex-col items-center gap-3 px-8 py-5 rounded-xl border ${
              darkBg
                ? "border-gold/30 bg-primary-foreground/10"
                : "border-gold/20 bg-card"
            } min-w-[160px]`}
          >
            <div className="w-20 h-20 flex items-center justify-center">
              <img
                src={cert.logo}
                alt={`${cert.name} Certification`}
                className={`max-w-full max-h-full object-contain ${darkBg ? "brightness-0 invert" : ""}`}
                loading="lazy"
              />
            </div>
            <span className={`font-display text-sm font-bold ${darkBg ? "text-gold" : "text-primary"}`}>
              {cert.name}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default CertificationMarquee;
