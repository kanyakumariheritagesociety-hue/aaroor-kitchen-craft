import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Phone, Play, X } from "lucide-react";
import { BRAND, NAV_ROUTES } from "@/data/brand";
import { CATS, CAT_DISH, dish } from "@/data/products";
import { familyPath } from "@/data/sauces";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Full-screen site menu, shared by the homepage and every other page. */
const SiteMenu = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { pathname } = useLocation();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    box.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const all = [...(box.current?.querySelectorAll<HTMLElement>("a,button") ?? [])];
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? all[all.length - 1] : all[0])?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
      before?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={box}
          className="mega"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-lenis-prevent
          initial={{ clipPath: "circle(0% at calc(100% - 44px) 34px)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 44px) 34px)" }}
          exit={{ clipPath: "circle(0% at calc(100% - 44px) 34px)" }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <img className="mega-dish" {...dish("chettinadu")} alt="" />
          <div className="mega-top">
            <Link to="/" onClick={onClose}>
              <img src={BRAND.logo} alt="" width={42} height={42} />
              <span>{BRAND.name}</span>
            </Link>
            <button type="button" onClick={onClose} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>

          <div className="mega-body">
            <nav aria-label="Site pages">
              {NAV_ROUTES.map((r, i) => (
                <motion.div key={r.path} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 + i * 0.045, duration: 0.55, ease: EASE }}>
                  <Link to={r.path} onClick={onClose} aria-current={pathname === r.path ? "page" : undefined}>
                    <b>{r.label}</b>
                    <span>{r.note}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div className="mega-side" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42, duration: 0.6, ease: EASE }}>
              <Link to="/#showcase" onClick={onClose} className="mega-story">
                <i>
                  <Play size={18} fill="currentColor" />
                </i>
                <span>
                  <b>Watch our story</b>
                  Sit back, we will tell you everything
                </span>
              </Link>
              <div className="mega-cats">
                {CATS.map(([key, label]) => (
                  <Link key={key} to={familyPath(key)} onClick={onClose}>
                    <img {...dish(CAT_DISH[key])} alt="" />
                    {label}
                  </Link>
                ))}
              </div>
              <div className="mega-talk">
                <a href={`tel:${BRAND.ukImporter.phone.replace(/\s+/g, "")}`}>
                  <Phone size={16} /> {BRAND.ukImporter.phone}
                </a>
                <a href={`mailto:${BRAND.emails.primary}`}>
                  <Mail size={16} /> {BRAND.emails.primary}
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default SiteMenu;
