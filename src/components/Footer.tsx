import { Link } from "react-router-dom";
import { Mail, MapPin } from "lucide-react";
import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={logo} alt="Aaroor Granmaas" className="h-12 w-12 rounded-full" />
              <div>
                <p className="font-display text-lg font-bold">Aaroor Granmaas</p>
                <p className="text-xs text-gold tracking-widest uppercase">Authentic Indian Sauces</p>
              </div>
            </div>
            <p className="text-sm text-primary-foreground/70 leading-relaxed">
              From traditional kitchens to modern convenience — bringing authentic Indian flavours to tables worldwide.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg mb-4 text-gold">Quick Links</h4>
            <div className="flex flex-col gap-2">
              {[
                { to: "/products", label: "Products" },
                { to: "/concept", label: "Our Concept" },
                { to: "/export", label: "Export & Bulk" },
                { to: "/about", label: "About Us" },
                { to: "/brochure", label: "Digital Brochure" },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm text-primary-foreground/70 hover:text-gold transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-lg mb-4 text-gold">Contact Us</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2 text-sm text-primary-foreground/70">
                <MapPin size={16} className="text-gold mt-0.5 shrink-0" />
                <span>12/29, (K.K Complex) Ist Floor, Choolaimedu High Road, Choolaimedu, Chennai - 600 094.</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-primary-foreground/70">
                <Mail size={16} className="text-gold shrink-0" />
                <span>info@aaroorgranmaas.com</span>
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div>
            <h4 className="font-display text-lg mb-4 text-gold">Certifications</h4>
            <div className="flex flex-wrap gap-3">
              {["FSSAI", "Spices Board", "DGFT", "MSME", "GST"].map((cert) => (
                <span
                  key={cert}
                  className="text-xs px-3 py-1.5 border border-gold/40 rounded text-gold font-medium"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="gold-divider mt-12 mb-6" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-primary-foreground/50">
          <p>© {new Date().getFullYear()} Aaroor Granmaas. A unit of The Culinarian Hospitality.</p>
          <p>Crafted with tradition, served with love.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
