import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Scissors, Flame, UtensilsCrossed, Mail, MapPin,
  ArrowRight, Package, Leaf, Zap, Globe, Users, TrendingUp
} from "lucide-react";
import logo from "@/assets/granmaas-logo.png";
import CertificationMarquee from "@/components/CertificationMarquee";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import SEO from "@/components/SEO";
import imgChettinadu from "@/assets/products/chettinadu-gravy.png";
import imgHyderabad from "@/assets/products/hyderabad-biriyani.png";
import imgKadai from "@/assets/products/kadai-gravy.png";
import imgVatha from "@/assets/products/vatha-kulambu.png";

const productImages: Record<string, string> = {
  "Chettinadu Gravy": imgChettinadu,
  "Hyderabad Biriyani": imgHyderabad,
  "Kadai Gravy": imgKadai,
  "Vatha Kulambu": imgVatha,
};

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const products = [
  { name: "Wedding Biriyani", category: "Biriyani", tag: "Bestseller" },
  { name: "Dindugal Biriyani", category: "Biriyani", tag: "Spicy" },
  { name: "Kongu Biriyani", category: "Biriyani", tag: "Mild" },
  { name: "Dhonna Biriyani", category: "Biriyani", tag: "Bestseller" },
  { name: "Nellore Biriyani", category: "Biriyani", tag: "Spicy" },
  { name: "Hyderabad Biriyani", category: "Biriyani", tag: "Bestseller" },
  { name: "Vatha Kulambu", category: "Kulambu", tag: "Spicy" },
  { name: "Kara Kulambu", category: "Kulambu", tag: "Spicy" },
  { name: "Meen Kulambu", category: "Kulambu", tag: "Spicy" },
  { name: "Lemon Rice Mix", category: "Variety Mix", tag: "Mild" },
  { name: "Puliyodharai Mix", category: "Variety Mix", tag: "Mild" },
  { name: "Tomato Rice Mix", category: "Variety Mix", tag: "Mild" },
  { name: "Curry Leaves Mix", category: "Variety Mix", tag: "Mild" },
  { name: "65 Paste", category: "Paste", tag: "Spicy" },
  { name: "Sambar Paste", category: "Paste", tag: "Mild" },
  { name: "Fish Fry Paste", category: "Paste", tag: "Spicy" },
  { name: "Tangari Kebab", category: "Tandoori & Kebab", tag: "Spicy" },
  { name: "Badam Kebab", category: "Tandoori & Kebab", tag: "Mild" },
  { name: "Hariyali Kebab", category: "Tandoori & Kebab", tag: "Mild" },
  { name: "Chicken Kebab", category: "Tandoori & Kebab", tag: "Bestseller" },
  { name: "Tandoori Chicken Paste", category: "Tandoori & Kebab", tag: "Bestseller" },
  { name: "Chettinadu Gravy", category: "Gravies", tag: "Spicy" },
  { name: "South Indian Gravy", category: "Gravies", tag: "Bestseller" },
  { name: "Pepper Gravy", category: "Gravies", tag: "Spicy" },
  { name: "Makkhani Gravy", category: "Gravies", tag: "Bestseller" },
  { name: "Base Gravy", category: "Gravies", tag: "Mild" },
  { name: "Kadai Gravy", category: "Gravies", tag: "Mild" },
  { name: "Green Gravy", category: "Gravies", tag: "Mild" },
  { name: "Vindaloo Gravy", category: "Gravies", tag: "Spicy" },
  { name: "Immunity Gravy", category: "Gravies", tag: "Mild" },
  { name: "Schezwann Sauce", category: "Chinese Sauce", tag: "Spicy" },
  { name: "Manchurian Sauce", category: "Chinese Sauce", tag: "Mild" },
  { name: "Chilli Chicken Sauce", category: "Chinese Sauce", tag: "Spicy" },
  { name: "Hot Garlic Sauce", category: "Chinese Sauce", tag: "Spicy" },
];

const categoryGroups = [
  "Biriyani",
  "Kulambu",
  "Variety Mix",
  "Paste",
  "Tandoori & Kebab",
  "Gravies",
  "Chinese Sauce",
];

const Brochure = () => {
  return (
    <div className="pt-20">
      <SEO
        title="Granmaas Digital Brochure — Authentic Indian Cooking Sauces Catalogue"
        description="View the complete Aaroor Granmaas product catalogue: 34+ authentic ready-to-cook Indian sauces across 7 categories. Bulk &amp; export pricing on request."
      />
      {/* Cover */}
      <section className="min-h-[80vh] flex items-center justify-center bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-maroon-gradient opacity-90" />
        <motion.div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full border border-gold/10"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
        <motion.div {...fadeInUp} className="relative z-10 text-center px-4">
          <img src={logo} alt="Granmaas" className="w-36 md:w-48 mx-auto mb-8 drop-shadow-2xl" />
          <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
            Granmaas
          </h1>
          <div className="gold-divider w-32 mx-auto mb-4" />
          <p className="text-gold text-xl md:text-2xl font-display italic">
            Authentic Indian Cooking Sauces
          </p>
          <p className="text-primary-foreground/40 text-sm mt-8 tracking-widest uppercase">Product Catalogue & Brochure</p>
        </motion.div>
      </section>

      {/* About — Brief */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <motion.div {...fadeInUp}>
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">About Us</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-6">
              From Traditional Kitchens to Your Table
            </h2>
            <div className="gold-divider w-24 mx-auto mb-6" />
            <p className="text-muted-foreground leading-relaxed">
              Granmaas brings you time-honoured Indian recipes bottled into premium cooking sauces. 
              Born from generations of authentic spice craft, our products deliver restaurant-quality flavour 
              with a simple 3-step process — making professional Indian cooking accessible to everyone.
            </p>
            <p className="text-xs text-muted-foreground/60 mt-4">Granmaas is a brand of The Culinarian Hospitality</p>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-secondary">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="text-center mb-10">
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-3">How It Works</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-primary">Cut → Boil → Serve</h2>
          </motion.div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0 max-w-3xl mx-auto">
            {[
              { icon: Scissors, title: "CUT", desc: "Prepare fresh ingredients" },
              { icon: Flame, title: "BOIL", desc: "Add our sauce & cook" },
              { icon: UtensilsCrossed, title: "SERVE", desc: "Plate & enjoy in minutes" },
            ].map((step, i) => (
              <div key={step.title} className="flex items-center">
                <motion.div {...fadeInUp} transition={{ delay: i * 0.2 }} className="text-center px-6 py-4">
                  <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-primary flex items-center justify-center">
                    <step.icon size={34} className="text-gold" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-primary mb-1">{step.title}</h3>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </motion.div>
                {i < 2 && <ArrowRight size={28} className="text-gold hidden md:block shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Product Catalogue */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="text-center mb-14">
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-3">Product Range</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary">Our Complete Catalogue</h2>
            <p className="text-muted-foreground text-sm mt-3 max-w-xl mx-auto">
              Premium ready-to-cook sauces across 7 categories — each crafted with authentic spice blends.
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto space-y-14">
            {categoryGroups.map((category, catIdx) => {
              const catProducts = products.filter(p => p.category === category);
              return (
                <motion.div key={category} {...fadeInUp} transition={{ delay: catIdx * 0.1 }}>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <span className="text-gold font-display font-bold text-sm">{catIdx + 1}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-primary">{category}</h3>
                    <div className="flex-1 gold-divider" />
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {catProducts.map((product) => (
                      <div key={product.name} className="bg-card border border-gold/10 rounded-xl overflow-hidden hover:shadow-premium transition-shadow">
                        {productImages[product.name] ? (
                          <img
                            src={productImages[product.name]}
                            alt={`${product.name} pack — Aaroor Granmaas`}
                            loading="lazy"
                            className="w-full aspect-[4/3] object-cover"
                          />
                        ) : (
                          <ImagePlaceholder label="Product Image" aspectRatio="aspect-[4/3]" />
                        )}
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className="font-display text-sm font-semibold text-primary leading-tight">{product.name}</h4>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full text-primary-foreground shrink-0 ${
                              product.tag === "Bestseller" ? "bg-primary" : product.tag === "Spicy" ? "bg-maroon-light" : "bg-gold"
                            }`}>
                              {product.tag}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Highlights */}
      <section className="py-16 bg-secondary">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="text-center mb-10">
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-3">Why Granmaas</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-primary">Product Highlights</h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Leaf, title: "No Preservatives", desc: "Clean ingredients with no artificial additives or preservatives." },
              { icon: Zap, title: "Ready in 30 Min", desc: "Restaurant-quality dishes in under 30 minutes, every time." },
              { icon: Package, title: "Shelf Stable", desc: "Long shelf life with proper packaging for retail and export." },
              { icon: Globe, title: "Export Compliant", desc: "Meets international food safety and packaging standards." },
              { icon: Users, title: "For Every Kitchen", desc: "Homes, restaurants, cloud kitchens, and catering services." },
              { icon: TrendingUp, title: "Scalable Supply", desc: "From 100 to 100,000 units — consistent quality at any volume." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeInUp}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-4 p-5 bg-card border border-gold/10 rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <item.icon size={18} className="text-gold" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-primary mb-1">{item.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <motion.div {...fadeInUp} className="mb-10">
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-3">Trust & Quality</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground">Certifications</h2>
          </motion.div>
          <CertificationMarquee darkBg />
        </div>
      </section>

      {/* Who We Serve */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="text-center mb-10">
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-3">Who We Serve</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-primary">Built for Your Business</h2>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {["Restaurants & Hotels", "Retailers & Supermarkets", "Distributors & Wholesalers", "Cloud Kitchens & Caterers"].map((item, i) => (
              <motion.div
                key={item}
                {...fadeInUp}
                transition={{ delay: i * 0.1 }}
                className="text-center p-6 border border-gold/20 rounded-xl bg-card"
              >
                <span className="font-display text-3xl font-bold text-gold">{String(i + 1).padStart(2, "0")}</span>
                <p className="font-display text-sm font-semibold text-primary mt-2">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & CTA */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <motion.div {...fadeInUp}>
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">Get In Touch</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-8">
              Partner With Us
            </h2>

            <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-10 text-primary-foreground/70">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-gold shrink-0 mt-0.5" />
                <span className="text-sm text-left">12/29, (K.K Complex) Ist Floor,<br />Choolaimedu High Road, Choolaimedu,<br />Chennai - 600 094.</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-gold" />
                <span className="text-sm">info@aaroorgranmaas.com</span>
              </div>
            </div>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-gold text-charcoal font-bold px-10 py-4 rounded-lg text-lg hover:bg-gold-light transition-colors"
            >
              Contact Us for Bulk Orders & Export Pricing <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Brochure;
