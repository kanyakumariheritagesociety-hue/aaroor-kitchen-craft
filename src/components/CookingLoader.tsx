import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import LogoLoader from "@/components/LogoLoader";

interface CookingLoaderProps {
  show?: boolean;
}

const CookingLoader = ({ show }: CookingLoaderProps) => {
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const last = useRef(location.pathname);

  useEffect(() => {
    if (typeof show === "boolean") {
      setVisible(show);
      return;
    }
    // Homepage uses its own WebGL #loader
    if (location.pathname === "/") {
      last.current = "/";
      setVisible(false);
      return;
    }
    // The first page is already there when it opens, so only moves between pages show the logo.
    if (last.current === location.pathname) return;
    last.current = location.pathname;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 650);
    return () => window.clearTimeout(t);
  }, [location.pathname, show]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-50"
        >
          <LogoLoader quick />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookingLoader;
