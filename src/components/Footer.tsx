import { PHOTO_CREDITS } from "@/data/photoCredits";
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ShieldCheck, Globe } from "lucide-react";
import { CATS } from "@/data/products";
import { familyPath } from "@/data/sauces";
import { BRAND, CERTIFICATIONS, NAV_ROUTES } from "@/data/brand";

const Footer = () => {
  return (
    <footer className="site-footer-wrap relative z-[3] footer-rich text-[#fbf1da] border-t border-[#c99a45]/40">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-16 md:py-20">
        {/* Top editorial row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-[#fbf1da]/15">
          {/* Brand & statutory identity */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <img
                src={BRAND.logo}
                alt="Aaroor Granmaas"
                className="w-9 h-9 object-contain"
              />
              <div>
                <b className="font-sans font-semibold text-[13px] tracking-[0.34em] text-[#fbf1da] block leading-none">
                  AAROOR GRANMAAS
                </b>
                <span className="text-[13px] text-[#d3ad72] block mt-1">
                  {BRAND.tagline}
                </span>
              </div>
            </Link>

            <p className="text-sm text-[#ecd9c0] leading-relaxed max-w-sm">
              From Mrs Anjammal&apos;s kitchen in {BRAND.originVillage} to kitchens around
              the world. Ready-to-cook sauces that taste the same every time, with no artificial preservatives.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#c99a45]/50 text-[13px] text-[#fbf1da]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#e8b95e]" />
              <span>{BRAND.fssaiDisplay}</span>
            </div>

            <p className="text-[13px] text-[#d3ad72]">
              {BRAND.shortName} is a brand of {BRAND.legalEntity}
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-[21px] leading-tight text-[#d3ad72] mb-4">
              Find your way
            </h4>
            <nav className="flex flex-col gap-2.5" aria-label="Footer navigation">
              {NAV_ROUTES.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="text-sm text-[#ecd9c0] hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* India Legal Manufacturing & Export Address */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[21px] leading-tight text-[#d3ad72]">
              {BRAND.indiaAddress.label}
            </h4>
            <p className="text-sm font-medium text-[#fbf1da]">
              {BRAND.legalEntityUpper}
            </p>
            <div className="flex items-start gap-2.5 text-sm text-[#ecd9c0] leading-relaxed">
              <MapPin className="w-4 h-4 text-[#d3ad72] shrink-0 mt-0.5" />
              <span>{BRAND.indiaAddress.full}</span>
            </div>
            <div className="flex flex-col gap-1.5 pt-1 text-sm text-[#ecd9c0]">
              <a
                href={`mailto:${BRAND.emails.primary}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#d3ad72] shrink-0" />
                <span>{BRAND.emails.primary}</span>
              </a>
              <a
                href={`mailto:${BRAND.emails.india}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#d3ad72] shrink-0" />
                <span>{BRAND.emails.india}</span>
              </a>
            </div>
          </div>

          {/* UK Importer Statutory Office */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[21px] leading-tight text-[#d3ad72]">
              {BRAND.ukImporter.label}
            </h4>
            <p className="text-sm font-medium text-[#fbf1da]">
              {BRAND.ukImporter.entity}
            </p>
            <p className="text-[13px] text-[#d3ad72]">
              Ask for {BRAND.ukImporter.contact}
            </p>
            <div className="flex items-start gap-2.5 text-sm text-[#ecd9c0] leading-relaxed">
              <Globe className="w-4 h-4 text-[#d3ad72] shrink-0 mt-0.5" />
              <span>{BRAND.ukImporter.address}</span>
            </div>
            <div className="flex flex-col gap-1.5 pt-1 text-sm text-[#ecd9c0]">
              <a
                href={`tel:${BRAND.ukImporter.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#d3ad72] shrink-0" />
                <span>{BRAND.ukImporter.phone}</span>
              </a>
              <a
                href={`mailto:${BRAND.ukImporter.email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#d3ad72] shrink-0" />
                <span>{BRAND.ukImporter.email}</span>
              </a>
            </div>
          </div>
        </div>

        <nav className="py-8 border-b border-[#fbf1da]/15 flex flex-wrap items-baseline gap-x-7 gap-y-3" aria-label="Families of sauce">
          <span className="font-display text-[21px] text-[#d3ad72]">Our sauces</span>
          {CATS.map(([key, label]) => (
            <Link key={key} to={familyPath(key)} className="text-[15px] text-[#ecd9c0] hover:text-white transition-colors">
              {label}
            </Link>
          ))}
        </nav>

        {/* Registrations */}
        <div className="py-8 border-b border-[#fbf1da]/15 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <p className="text-[13px] text-[#d3ad72]">
              Registered and approved
            </p>
            <p className="text-xs text-[#ecd9c0] mt-1">
              Registered under FSSAI ({BRAND.fssaiNumber}), Spices Board India, DGFT, MSME &amp; GST. Product of India.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {CERTIFICATIONS.map((cert) => (
              <div
                key={cert.id}
                className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border border-transparent bg-white text-ink"
                title={cert.fullName}
              >
                <img
                  src={cert.logo}
                  alt={cert.name}
                  className="h-6 w-auto object-contain"
                  loading="lazy"
                />
                <span className="text-[13px] text-[#24120d]">
                  {cert.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#d3ad72]">
          <p>{BRAND.copyright}</p>
          <p className="text-[13px]">
            Product of India · Every batch traceable · Keeps for 18 months
          </p>
        </div>

        <details className="mt-6 text-xs text-[#ecd9c0]">
          <summary className="cursor-pointer text-[#d3ad72]">Dish photo credits</summary>
          <p className="mt-3">Dish photos on the packs are serving suggestions from Wikimedia Commons, cropped, colour-adjusted and placed in our bowls.</p>
          <ul className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
            {PHOTO_CREDITS.map((c) => (
              <li key={c.product} className="break-words">
                {c.product}:{" "}
                <a href={c.page} target="_blank" rel="noopener noreferrer" className="underline">{c.title}</a> by {c.by},{" "}
                {c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">{c.licence}</a> : c.licence}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </footer>
  );
};

export default Footer;
