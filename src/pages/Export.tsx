import { Link } from "react-router-dom";
import { ArrowRight, Globe, MapPin, Phone, Mail, Package, ShieldCheck } from "lucide-react";
import SEO from "@/components/SEO";
import { crumbs } from "@/data/schema";
import PageHero from "@/components/PageHero";
import PackTrio from "@/components/PackTrio";
import CertificationMarquee from "@/components/CertificationMarquee";
import { BRAND, SUPPLY_CAPABILITIES } from "@/data/brand";

const Export = () => {
  return (
    <div className="min-h-screen page-warm text-[#24120d] pt-28 pb-24">
      <SEO
        title="Indian Sauce Exporter and Bulk Supplier, Chennai | Granmaas"
        description="Bulk Indian cooking sauces for restaurants, cloud kitchens, retailers and importers. 100 to 100,000+ units, private label (OEM), export papers and a UK importer."
        schema={[crumbs(["Export and bulk", "/export"])]}
      />

      <div className="max-w-[1320px] mx-auto px-5 md:px-10 space-y-20 md:space-y-28">
        <PageHero
          eyebrow="Export and bulk orders"
          title="Our kitchen,"
          accent="your country."
          art={<PackTrio ids={["kulambu", "chettinadu", "tandoori-chicken"]} className="mx-auto" />}
          actions={
            <>
              <Link to="/contact" className="lab-pill dark big">
                Ask for an export price <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/brochure" className="lab-pill big">Print the brochure</Link>
            </>
          }
        >
          <p>
            From Indian grocers in the UK to busy cloud kitchens abroad, {BRAND.legalEntity} sends sauces that keep for 18
            months without a fridge. Every batch can be traced, and every shipment travels with its export papers. We can also
            make sauces under your own label (OEM).
          </p>
        </PageHero>

        {/* Supply Specs Matrix */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { num: "100–100k+", unit: "units per order", note: "Start small, grow when you are ready" },
            { num: "1 kg / 5 kg", unit: "pouches", note: "For shops, and for hotels, restaurants and caterers" },
            { num: "18", unit: "months", note: "On the shelf, without preservatives" },
            { num: "5", unit: "approvals", note: "FSSAI, Spices Board, DGFT, MSME & GST" },
          ].map((stat) => (
            <div
              key={stat.unit}
              className="rounded-2xl border border-[#ecdfc9] bg-[#faf1e1]/65 p-6"
            >
              <div className="font-display text-5xl text-[#24120d] leading-none">
                {stat.num}
              </div>
              <p className="text-[13px] text-[#24120d] mt-2">{stat.unit}</p>
              <p className="text-xs text-[#553f35] mt-1">{stat.note}</p>
            </div>
          ))}
        </section>

        {/* Dispatch & Importer Legal Corridors */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#ecdfc9] bg-white p-7 md:p-9 space-y-5">
            <div className="flex items-center justify-between">
              <span className="lab-eyebrow">Made in India</span>
              <Package className="w-4 h-4 text-[#7f6a5c]" />
            </div>
            <h2 className="font-display text-4xl text-[#24120d]">{BRAND.legalEntityUpper}</h2>
            <p className="text-[13px] text-[#24120d] inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#faf1e1] border border-[#ecdfc9]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B4471A]" />
              {BRAND.fssaiDisplay}
            </p>
            <div className="space-y-3 pt-2 border-t border-[#ecdfc9] text-sm text-[#553f35]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#7f6a5c] shrink-0 mt-0.5" />
                <span>{BRAND.indiaAddress.full}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#7f6a5c] shrink-0" />
                <span>
                  {BRAND.emails.primary} · {BRAND.emails.india}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#ecdfc9] bg-[#faf1e1] p-7 md:p-9 space-y-5">
            <div className="flex items-center justify-between">
              <span className="lab-eyebrow">In the United Kingdom</span>
              <Globe className="w-4 h-4 text-[#7f6a5c]" />
            </div>
            <h2 className="font-display text-4xl text-[#24120d]">{BRAND.ukImporter.entity}</h2>
            <p className="text-[13px] text-[#7f6a5c]">
              Ask for <strong className="text-[#24120d]">{BRAND.ukImporter.contact}</strong>
            </p>
            <div className="space-y-3 pt-2 border-t border-[#ecdfc9] text-sm text-[#553f35]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#7f6a5c] shrink-0 mt-0.5" />
                <span>{BRAND.ukImporter.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#7f6a5c] shrink-0" />
                <span>{BRAND.ukImporter.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#7f6a5c] shrink-0" />
                <span>{BRAND.ukImporter.email}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Supply Capabilities Table */}
        <section className="rounded-2xl border border-[#ecdfc9] overflow-hidden">
          <div className="bg-[#faf1e1] px-6 py-4 border-b border-[#ecdfc9]">
            <p className="lab-eyebrow">Good to know</p>
          </div>
          <div className="divide-y divide-[#ecdfc9]">
            {SUPPLY_CAPABILITIES.map((row) => (
              <div
                key={row.label}
                className="px-6 py-4 grid grid-cols-1 md:grid-cols-3 gap-2 text-sm"
              >
                <span className="text-[13px] text-[#7f6a5c]">
                  {row.label}
                </span>
                <span className="md:col-span-2 text-[#24120d]">{row.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <section className="space-y-6">
          <div>
            <p className="lab-eyebrow mb-2">Papers in order</p>
            <h2 className="font-display text-4xl">Approved for export</h2>
          </div>
          <CertificationMarquee variant="grid" />
        </section>
      </div>
    </div>
  );
};

export default Export;
