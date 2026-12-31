import { useCallback, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Presentation } from "lucide-react";
import SiteMenu from "@/components/SiteMenu";
import { BRAND, NAV_ROUTES } from "@/data/brand";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // On the homepage, #hud .top owns the fixed stage header
  if (location.pathname === "/") return null;

  return (
    <>
    <header
      className={`no-print fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#fffcf6]/95 border-b border-[#ecdfc9]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <img src={BRAND.logo} alt={BRAND.name} className="w-[30px] h-[30px] object-contain" />
          <b className="font-sans font-semibold text-[13px] tracking-[0.12em] sm:tracking-[0.3em] text-[#24120d]">
            AAROOR GRANMAAS
          </b>
          <span className="hidden 2xl:inline font-mono text-[11px] text-[#7f6a5c] tracking-[0.04em]">
            / {BRAND.tagline}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ROUTES.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[#24120d] text-white"
                    : "text-[#553f35] hover:text-[#24120d] hover:bg-[#faf1e1]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden xl:flex items-center gap-2">
          <Link to="/#showcase" className="lab-pill text-[12.5px]">
            <Presentation className="w-4 h-4" aria-hidden="true" />
            <span>Presentation</span>
          </Link>
          <Link to="/contact" className="lab-pill dark text-[12.5px]">
            <span>Talk to us</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="xl:hidden lab-pill px-3.5 py-2.5"
          aria-label="Open menu"
          aria-expanded={open}
        >
          <Menu size={16} />
          <span>Menu</span>
        </button>
      </div>

    </header>
    <SiteMenu open={open} onClose={closeMenu} />
    </>
  );
};

export default Navbar;
