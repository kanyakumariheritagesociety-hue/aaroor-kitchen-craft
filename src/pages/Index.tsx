import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Scissors, Flame, UtensilsCrossed, Shield, Award, Truck, Star, ChefHat, Building2, Globe, Package } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import CertificationMarquee from "@/components/CertificationMarquee";
import SEO from "@/components/SEO";
import imgChettinadu from "@/assets/products/chettinadu-gravy.png";
import imgHyderabad from "@/assets/products/hyderabad-biriyani.png";
import imgKadai from "@/assets/products/kadai-gravy.png";
import imgVatha from "@/assets/products/vatha-kulambu.png";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const featuredProducts = [
  { name: "Hyderabad Biriyani", tag: "Bestseller", tagColor: "bg-primary", image: imgHyderabad },
  { name: "Chettinadu Gravy", tag: "Spicy", tagColor: "bg-maroon-light", image: imgChettinadu },
  { name: "Vatha Kulambu", tag: "Spicy", tagColor: "bg-maroon-light", image: imgVatha },
  { name: "Kadai Gravy", tag: "Mild", tagColor: "bg-gold", image: imgKadai },
  { name: "Wedding Biriyani", tag: "Bestseller", tagColor: "bg-primary", image: null },
  { name: "Tandoori Chicken Paste", tag: "Bestseller", tagColor: "bg-primary", image: null },
];

const Index = () => {
  return (
    <div className="pt-20">
      <SEO
        title="Aaroor Granmaas — #1 Premium Indian Cooking Sauces Manufacturer & Exporter | Chennai"
        description="India's premium ready-to-cook Indian cooking sauce manufacturer & exporter. FSSAI &amp; Spices Board certified. Bulk supply for restaurants, cloud kitchens & retailers worldwide. Cut, Boil & Serve authentic biriyani, gravy &amp; tandoori sauces."
        keywords="best Indian cooking sauces, biriyani sauce manufacturer, ready to cook Indian sauces, FSSAI certified sauce manufacturer Chennai, Indian gravy exporter, cloud kitchen sauces, bulk Indian sauces"
        schema={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ItemList",
              "name": "Featured Aaroor Granmaas Cooking Sauces",
              "itemListElement": featuredProducts.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "Product",
                  name: p.name,
                  description: `${p.name} — premium ready-to-cook Indian cooking sauce by Aaroor Granmaas. Authentic taste, FSSAI certified, bulk supply for restaurants & cloud kitchens.`,
                  image: "https://www.granmaas.org/images/granmaas-logo.png",
                  brand: { "@type": "Brand", name: "Aaroor Granmaas" },
                  manufacturer: { "@type": "Organization", name: "Aaroor Granmaas" },
                  category: "Indian Cooking Sauce",
                  sku: `GRM-${p.name.replace(/\s+/g, "-").toUpperCase()}`,
                  offers: {
                    "@type": "AggregateOffer",
                    priceCurrency: "INR",
                    lowPrice: "150",
                    highPrice: "2500",
                    offerCount: "1",
                    availability: "https://schema.org/InStock",
                    url: "https://www.granmaas.org/products",
                    seller: { "@type": "Organization", name: "Aaroor Granmaas" },
                    businessFunction: "https://schema.org/Sell",
                    eligibleQuantity: {
                      "@type": "QuantitativeValue",
                      value: "1",
                      unitCode: "KGM",
                    },
                  },
                },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.granmaas.org/" },
              ],
            },
          ],
        }}
      />
      {/* Hero Section */}
      <section className="relative min-h-[110vh] md:min-h-[100vh] flex items-center bg-primary overflow-hidden pt-28 md:pt-32">
        <div className="absolute inset-0 bg-maroon-gradient opacity-95" />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--gold)) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
        <motion.div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full border border-gold/10"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute -bottom-60 -left-60 w-[600px] h-[600px] rounded-full border border-gold/5"
          animate={{ rotate: -360 }}
          transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
        />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-gold/30 bg-gold/5 mb-8"
            >
              <span className="text-gold font-medium tracking-[0.25em] uppercase text-xs md:text-sm">
                Authentic Indian Cooking Gravies
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground mb-6 leading-[1.1]"
            >
              Authentic Taste<br />
              <span className="text-gradient-gold">Timeless Grace</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-primary-foreground/75 text-lg md:text-2xl mb-6 max-w-3xl mx-auto leading-relaxed"
            >
              Premium ready-to-cook Indian gravies crafted from the culinary vision and signature recipes of Chef Senthilkumar — featuring authentic recipes of every region. Trusted by restaurants, cloud kitchens, and home kitchens across the globe.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="text-primary-foreground/50 text-base md:text-lg mb-10 max-w-xl mx-auto uppercase tracking-wider"
            >
              FSSAI & Spices Board Certified — Now Accepting International Distribution Partnerships
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-wrap justify-center gap-4 mb-16"
            >
              <Link
                to="/export"
                className="group inline-flex items-center gap-2 bg-gold text-charcoal font-semibold px-8 py-4 rounded-lg text-lg hover:bg-gold-light transition-all duration-300 hover:shadow-[0_10px_30px_-5px_hsl(var(--gold)/0.4)]"
              >
                Partner With Us
                <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 border border-gold/40 text-gold font-semibold px-8 py-4 rounded-lg text-lg hover:bg-gold/10 transition-all duration-300"
              >
                Explore Products
              </Link>
            </motion.div>

            {/* Three pillars */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="flex flex-wrap justify-center gap-6 md:gap-12"
            >
              {[
                { label: "Cut It", icon: Scissors },
                { label: "Pour It", icon: Flame },
                { label: "Sorted", icon: UtensilsCrossed },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  className="flex items-center gap-3 text-primary-foreground/60"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 + i * 0.15 }}
                >
                  <div className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center">
                    <item.icon size={18} className="text-gold" />
                  </div>
                  <span className="text-base font-medium tracking-wider uppercase">{item.label}</span>
                  {i < 2 && (
                    <span className="hidden md:inline text-gold/40 ml-3">—</span>
                  )}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-10 bg-secondary border-b border-gold/10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto text-center">
            {[
              { value: "34+", label: "Product Variants" },
              { value: "5", label: "Certifications" },
              { value: "30 min", label: "Ready to Serve" },
              { value: "100K+", label: "Units Capacity" },
            ].map((stat, i) => (
              <motion.div key={stat.label} {...fadeInUp} transition={{ delay: i * 0.1 }}>
                <p className="font-display text-3xl md:text-4xl font-bold text-gold">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Heritage Line */}
      <section className="py-14 bg-background border-b border-gold/10">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <motion.p {...fadeInUp} className="font-display text-xl md:text-2xl text-primary italic leading-relaxed">
            Rooted in Anjammal's timeless cooking traditions, crafted by Chef Senthilkumar for today's global kitchens.
          </motion.p>
          <p className="text-sm text-muted-foreground mt-3 tracking-wide">
            Granmaas is a brand of The Culinarian Hospitality
          </p>
        </div>
      </section>

      {/* Cut, Boil & Serve */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading
            title="Cut It · Pour It · Sorted"
            subtitle="Three simple steps to authentic Indian flavours — no expertise needed. Perfect for restaurants, cloud kitchens, and home cooks."
          />
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Scissors, title: "Cut It", desc: "Prepare your fresh meat, vegetables, or paneer. No marination required." },
              { icon: Flame, title: "Pour It", desc: "Add Aaroor Granmaas gravies, bring to a boil and let the authentic spice blend infuse every single time." },
              { icon: UtensilsCrossed, title: "Sorted", desc: "Plate up a restaurant-quality authentic Indian flavour dish within 30 minutes — consistent taste, every single time." },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                {...fadeInUp}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className="text-center p-10 border border-gold/30 rounded-xl hover:shadow-premium transition-shadow"
              >
                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-secondary flex items-center justify-center">
                  <step.icon size={32} className="text-gold" />
                </div>
                <h3 className="font-display text-2xl font-bold text-primary mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <SectionHeading
            title="Featured Products"
            subtitle="Our most loved ready-to-cook sauces — crafted with authentic Indian spice blends for global palates."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {featuredProducts.map((product, i) => (
              <motion.div
                key={product.name}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-card rounded-xl overflow-hidden shadow-premium hover:scale-[1.02] transition-transform"
              >
                {product.image ? (
                  <img
                    src={product.image}
                    alt={`${product.name} — Aaroor Granmaas authentic Indian cooking sauce`}
                    loading="lazy"
                    className="w-full aspect-square object-cover"
                  />
                ) : (
                  <ImagePlaceholder label="Product Image" aspectRatio="aspect-square" />
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display text-lg font-semibold text-primary">{product.name}</h3>
                    <span className={`text-xs px-2.5 py-1 rounded-full text-primary-foreground ${product.tagColor}`}>
                      {product.tag}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">Premium blend • Ready to cook • Export quality</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-10 py-4 rounded-lg text-lg hover:bg-maroon-light transition-colors"
            >
              View All 34+ Products <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading title="Why International Partners Choose Us" subtitle="What makes Aaroor Granmaas the preferred Indian sauce supplier worldwide." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Star, title: "Authentic Recipes", desc: "Time-honoured family recipes handed down through generations of traditional Indian spice mastery." },
              { icon: Shield, title: "Fully Certified", desc: "FSSAI, Spices Board, DGFT, MSME & GST certified — meeting international food safety standards." },
              { icon: Globe, title: "Export Ready", desc: "Globally compliant packaging, labelling, and documentation for seamless international distribution." },
              { icon: Package, title: "Scalable Supply", desc: "From 300 to 300,000+ units per order — consistent quality at any volume, any timeline." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center p-8"
              >
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-secondary flex items-center justify-center">
                  <item.icon size={28} className="text-gold" />
                </div>
                <h3 className="font-display text-xl font-semibold text-primary mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <SectionHeading title="Trusted & Certified" subtitle="Quality assurance backed by India's top regulatory authorities." />
          <CertificationMarquee />
        </div>
      </section>

      {/* Cloud Kitchen & Restaurant Partner */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading title="Your Kitchen Partner" subtitle="Elevate your food business with consistent, scalable flavour — reduce kitchen complexity without compromising taste." />
          <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            <motion.div {...fadeInUp} className="p-10 border border-gold/20 rounded-xl bg-card">
              <div className="w-16 h-16 mb-5 rounded-full bg-secondary flex items-center justify-center">
                <ChefHat size={32} className="text-gold" />
              </div>
              <h3 className="font-display text-2xl font-bold text-primary mb-4">Restaurant-Grade Consistency</h3>
              <p className="text-muted-foreground leading-relaxed text-base">
                Deliver the same signature taste across every outlet, every shift, every plate. Our sauces ensure your brand's flavour 
                identity stays consistent — regardless of who's in the kitchen. Reduce dependency on specialised manpower while 
                maintaining the quality your customers love and return for.
              </p>
            </motion.div>
            <motion.div {...fadeInUp} transition={{ delay: 0.15 }} className="p-10 border border-gold/20 rounded-xl bg-card">
              <div className="w-16 h-16 mb-5 rounded-full bg-secondary flex items-center justify-center">
                <Building2 size={32} className="text-gold" />
              </div>
              <h3 className="font-display text-2xl font-bold text-primary mb-4">Cloud Kitchen Ready</h3>
              <p className="text-muted-foreground leading-relaxed text-base">
                Perfect for cloud kitchens and multi-outlet brands where speed, efficiency, and brand consistency are everything. 
                Streamline your kitchen operations, cut down prep time dramatically, and scale your menu offerings across 
                multiple locations without scaling complexity or staffing costs.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* International Partnership CTA */}
      <section className="py-24 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <motion.div {...fadeInUp}>
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">Global Partnerships</p>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-6">
              Ready to Bring Authentic Indian Flavours to Your Market?
            </h2>
            <p className="text-primary-foreground/70 text-lg md:text-xl mb-10 max-w-3xl mx-auto leading-relaxed">
              We supply premium ready-to-cook Indian sauces in bulk for restaurants, retailers, distributors, and food service companies worldwide. 
              FSSAI & Spices Board certified. Export compliant. Scalable from 100 to 100,000+ units.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/export"
                className="inline-flex items-center gap-2 bg-gold text-charcoal font-semibold px-10 py-4 rounded-lg text-lg hover:bg-gold-light transition-colors"
              >
                Export & Bulk Inquiry <ArrowRight size={20} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-gold text-gold font-semibold px-10 py-4 rounded-lg text-lg hover:bg-gold/10 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
