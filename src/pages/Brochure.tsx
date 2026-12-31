import { Printer, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { saucePath } from "@/data/sauces";
import { crumbs } from "@/data/schema";
import PackThumb from "@/components/PackThumb";
import { BRAND, CERTIFICATIONS } from "@/data/brand";
import { CATS, FLAVOURS, HEATS, formatPrice } from "@/data/products";

const Brochure = () => {
  return (
    <div className="min-h-screen page-warm text-[#24120d] pt-24 pb-24">
      <SEO
        title="Brochure and List of All 34 Indian Sauces | Aaroor Granmaas"
        description="Print or save the full list of Aaroor Granmaas ready-to-cook Indian sauces, with heat levels, pack sizes and our company details."
        schema={[crumbs(["Brochure", "/brochure"])]}
      />

      <div className="max-w-[1100px] mx-auto px-5 md:px-10 space-y-12">
        {/* Header Bar */}
        <div className="border-b border-[#ecdfc9] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-4">
            <img src={BRAND.logo} alt="Aaroor Granmaas" className="w-14 h-14 object-contain" />
            <div>
              <p className="lab-eyebrow">
                Our brochure · {FLAVOURS.length} sauces
              </p>
              <h1 className="font-display text-4xl sm:text-5xl mt-1">
                Everything we make
              </h1>
              <p className="text-[13px] text-[#7f6a5c] mt-1">
                {BRAND.legalEntity} · {BRAND.fssaiDisplay}
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="lab-pill dark"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print or save as PDF</span>
            </button>
            <Link to="/products" className="lab-pill">
              See them in pictures <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* All 7 Categories Specification Tables */}
        <div className="space-y-10">
          {CATS.map(([catKey, catName]) => {
            const rows = FLAVOURS.filter((f) => f.cat === catKey);
            return (
              <section key={catKey} className="space-y-3">
                <div className="flex items-baseline justify-between border-b border-[#24120d] pb-2">
                  <h2 className="font-display text-3xl">{catName}</h2>
                  <span className="text-[13px] text-[#7f6a5c]">{rows.length} sauces</span>
                </div>

                <div className="divide-y divide-[#ecdfc9] border-b border-[#ecdfc9]">
                  {rows.map((f) => (
                    <div
                      key={f.id}
                      className="py-3 grid grid-cols-12 gap-3 items-center text-sm"
                    >
                      <div className="col-span-5 sm:col-span-4 flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: f.color }}
                        />
                        <PackThumb flavour={f} className="w-8 h-auto rounded-[3px] shadow-sm shrink-0" />
                        <Link to={saucePath(f)} className="font-medium text-[#24120d] hover:underline">{f.name}</Link>
                      </div>
                      <div className="hidden sm:block sm:col-span-5 text-xs text-[#553f35]">
                        {f.sub}
                      </div>
                      <div className="col-span-4 sm:col-span-1 text-[13px] text-[#7f6a5c]">
                        {HEATS[f.heat - 1]}
                      </div>
                      <div className="col-span-3 sm:col-span-2 text-right text-[13px] text-[#24120d]">
                        {formatPrice(f.price)} / 1 kg
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Legal & Compliance Block */}
        <div className="rounded-2xl border border-[#ecdfc9] bg-[#faf1e1] p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#553f35]">
          <div className="space-y-1.5">
            <p className="text-[#7f6a5c]">
              Made and exported by
            </p>
            <p className="font-medium text-[#24120d]">{BRAND.legalEntityUpper}</p>
            <p>{BRAND.indiaAddress.full}</p>
            <p className="text-[#24120d] pt-1">{BRAND.fssaiDisplay}</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-[#7f6a5c]">UK Importer</p>
            <p className="font-medium text-[#24120d]">{BRAND.ukImporter.entity}</p>
            <p>
              {BRAND.ukImporter.contact} · {BRAND.ukImporter.address}
            </p>
            <p>
              {BRAND.ukImporter.phone} · {BRAND.ukImporter.email}
            </p>
          </div>
          <div className="md:col-span-2 pt-3 border-t border-[#ecdfc9] flex flex-wrap gap-3 items-center justify-between">
            <span>{BRAND.copyright}</span>
            <div className="flex flex-wrap gap-2">
              {CERTIFICATIONS.map((c) => (
                <span key={c.id} className="px-2.5 py-1 rounded-full bg-white border border-[#ecdfc9]">
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Brochure;
