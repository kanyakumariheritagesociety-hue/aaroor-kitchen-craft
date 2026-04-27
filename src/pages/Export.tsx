import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, Factory, Award, Globe, ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import CertificationMarquee from "@/components/CertificationMarquee";
import SEO from "@/components/SEO";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const certifications = [
  { name: "FSSAI", desc: "Food Safety and Standards Authority of India — ensuring product safety and quality compliance." },
  { name: "Spices Board", desc: "Government of India certification for quality spice products meant for export." },
  { name: "DGFT", desc: "Directorate General of Foreign Trade — registered exporter with import-export code." },
  { name: "MSME", desc: "Ministry of Micro, Small and Medium Enterprises — registered manufacturing unit." },
  { name: "GST", desc: "Goods and Services Tax registered — fully tax compliant business operations." },
];

const Export = () => {
  const [form, setForm] = useState({ name: "", company: "", country: "", requirement: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you! We will get back to you shortly.");
    setForm({ name: "", company: "", country: "", requirement: "" });
  };

  return (
    <div className="pt-20">
      <SEO
        title="Bulk Indian Sauces Export & Wholesale Supplier | Aaroor Granmaas"
        description="Partner with India's leading FSSAI &amp; Spices Board certified Indian cooking sauce exporter. Bulk supply 100 to 100,000+ units. Restaurants, retailers, distributors worldwide."
        keywords="Indian sauce exporter, bulk Indian sauces, wholesale Indian gravy, FSSAI certified exporter, Spices Board certified, Indian food export India"
      />
      {/* Hero */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <motion.div {...fadeInUp}>
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">Global Supply</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">Export & Bulk Orders</h1>
            <div className="gold-divider w-24 mx-auto mb-6" />
            <p className="text-primary-foreground/70 text-lg max-w-2xl mx-auto">
              Partner with Aaroor Granmaas to bring authentic Indian cooking sauces to markets worldwide.
              Scalable production, certified quality, consistent taste.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why Partner */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading title="Why Partner With Us" subtitle="Your trusted source for authentic Indian cooking sauces." />
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Shield, title: "Certified Quality", desc: "FSSAI, Spices Board, and DGFT certified. Every batch meets international food safety standards." },
              { icon: Factory, title: "Scalable Production", desc: "Our manufacturing facility can handle bulk orders from 100 to 100,000 units with consistent quality." },
              { icon: Award, title: "Consistent Taste", desc: "Proprietary spice blends ensure the same authentic flavour in every single batch, every time." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center p-8 border border-gold/20 rounded-xl bg-card"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
                  <item.icon size={28} className="text-gold" />
                </div>
                <h3 className="font-display text-xl font-bold text-primary mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications with Marquee */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <SectionHeading title="Our Certifications" subtitle="Quality and compliance you can trust." />
          <div className="max-w-5xl mx-auto mb-10">
            <CertificationMarquee />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {certifications.map((cert, i) => (
              <motion.div
                key={cert.name}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 border border-gold/30 rounded-xl bg-card"
              >
                <div className="w-12 h-12 mb-4 rounded-full bg-primary flex items-center justify-center">
                  <Globe size={20} className="text-gold" />
                </div>
                <h3 className="font-display text-xl font-bold text-gold mb-2">{cert.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{cert.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading title="Bulk Inquiry" subtitle="Tell us about your requirements and we'll get back to you within 24 hours." />
          <motion.form
            {...fadeInUp}
            onSubmit={handleSubmit}
            className="max-w-xl mx-auto space-y-5"
          >
            {[
              { label: "Your Name", key: "name" as const, type: "text" },
              { label: "Company Name", key: "company" as const, type: "text" },
              { label: "Country", key: "country" as const, type: "text" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-foreground mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  required
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gold/30 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50 transition"
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Requirement Details</label>
              <textarea
                required
                rows={4}
                value={form.requirement}
                onChange={(e) => setForm({ ...form, requirement: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gold/30 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50 transition resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-maroon-light transition-colors flex items-center justify-center gap-2"
            >
              Submit Inquiry <ArrowRight size={18} />
            </button>
          </motion.form>
        </div>
      </section>
    </div>
  );
};

export default Export;
