import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/granmaas-logo.png";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/concept", label: "Our Concept" },
  { to: "/export", label: "Export & Bulk" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/brochure", label: "Brochure" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-background/98 backdrop-blur-xl shadow-premium border-b border-gold/10"
            : "bg-background/90 backdrop-blur-md border-b border-gold/20"
        }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex h-20 items-center justify-between">
            <Link to="/" className="flex items-center">
              <motion.img
                src={logo}
                alt="Granmaas"
                className="h-16 w-auto"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              />
            </Link>

            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-medium tracking-wide uppercase transition-colors hover:text-primary ${
                    location.pathname === link.to
                      ? "text-primary border-b-2 border-gold pb-1"
                      : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <motion.button
              className={`lg:hidden p-2 text-primary transition-opacity duration-200 ${
                isOpen ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
              onClick={() => setIsOpen(true)}
              aria-label="Open menu"
              whileTap={{ scale: 0.92 }}
            >
              <Menu size={26} />
            </motion.button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 z-[90] bg-background"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              onClick={() => setIsOpen(false)}
              className="absolute right-5 top-5 z-[95] rounded-full border border-gold/30 bg-card p-2 text-primary shadow-premium"
              aria-label="Close menu"
            >
              <X size={26} />
            </button>

            <div className="flex h-full flex-col px-6 pb-8 pt-24">
              <motion.div
                className="gold-divider mb-7 w-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />

              <div className="flex-1 overflow-y-auto">
                <div className="flex flex-col gap-3">
                  {navLinks.map((link, i) => (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.25, delay: 0.05 + i * 0.04 }}
                    >
                      <Link
                        to={link.to}
                        onClick={() => setIsOpen(false)}
                        className={`group flex items-center gap-4 rounded-xl border px-5 py-4 transition-all duration-300 ${
                          location.pathname === link.to
                            ? "border-primary bg-primary text-primary-foreground shadow-premium"
                            : "border-border bg-card text-foreground hover:border-gold/40 hover:bg-secondary"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full transition-all duration-300 ${
                            location.pathname === link.to
                              ? "bg-gold scale-125"
                              : "bg-gold/40 group-hover:bg-gold group-hover:scale-110"
                          }`}
                        />
                        <span className="text-base font-semibold tracking-widest uppercase">
                          {link.label}
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>

              <motion.div
                className="gold-divider mt-7 w-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              />

              <motion.p
                className="mt-5 text-center text-xs text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Granmaas is a brand of The Culinarian Hospitality
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
