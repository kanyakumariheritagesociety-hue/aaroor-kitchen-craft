import { useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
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

const categories = [
  { id: "all", label: "All Products" },
  { id: "biriyani", label: "Biriyani" },
  { id: "kulambu", label: "Kulambu" },
  { id: "variety", label: "Variety Mix" },
  { id: "paste", label: "Paste" },
  { id: "tandoori", label: "Tandoori & Kebab" },
  { id: "gravy", label: "Gravies" },
  { id: "chinese", label: "Chinese Sauce" },
];

const products = [
  { name: "Wedding Biriyani", desc: "Grand wedding-style biriyani sauce", tag: "Bestseller", tagColor: "bg-primary", category: "biriyani" },
  { name: "Dindugal Biriyani", desc: "Famous Dindugal-style biriyani blend", tag: "Spicy", tagColor: "bg-maroon-light", category: "biriyani" },
  { name: "Kongu Biriyani", desc: "Kongu region traditional biriyani base", tag: "Mild", tagColor: "bg-gold", category: "biriyani" },
  { name: "Dhonna Biriyani", desc: "Authentic dhonna-style biriyani sauce", tag: "Bestseller", tagColor: "bg-primary", category: "biriyani" },
  { name: "Nellore Biriyani", desc: "Andhra Nellore-style spicy biriyani", tag: "Spicy", tagColor: "bg-maroon-light", category: "biriyani" },
  { name: "Hyderabad Biriyani", desc: "Royal Hyderabadi dum biriyani base", tag: "Bestseller", tagColor: "bg-primary", category: "biriyani" },

  { name: "Vatha Kulambu", desc: "Tangy tamarind-based traditional kulambu", tag: "Spicy", tagColor: "bg-maroon-light", category: "kulambu" },
  { name: "Kara Kulambu", desc: "Rich & spicy South Indian kara kulambu", tag: "Spicy", tagColor: "bg-maroon-light", category: "kulambu" },
  { name: "Meen Kulambu", desc: "Authentic fish curry kulambu base", tag: "Spicy", tagColor: "bg-maroon-light", category: "kulambu" },

  { name: "Lemon Rice Mix", desc: "Instant lemon rice seasoning mix", tag: "Mild", tagColor: "bg-gold", category: "variety" },
  { name: "Puliyodharai Mix", desc: "Temple-style tamarind rice mix", tag: "Mild", tagColor: "bg-gold", category: "variety" },
  { name: "Tomato Rice Mix", desc: "Tangy tomato rice ready mix", tag: "Mild", tagColor: "bg-gold", category: "variety" },
  { name: "Curry Leaves Mix", desc: "Fragrant curry leaves rice mix", tag: "Mild", tagColor: "bg-gold", category: "variety" },

  { name: "65 Paste", desc: "Crispy 65-style fry paste", tag: "Spicy", tagColor: "bg-maroon-light", category: "paste" },
  { name: "Sambar Paste", desc: "Authentic South Indian sambar paste", tag: "Mild", tagColor: "bg-gold", category: "paste" },
  { name: "Fish Fry Paste", desc: "Crispy fish fry masala paste", tag: "Spicy", tagColor: "bg-maroon-light", category: "paste" },

  { name: "Tangari Kebab", desc: "Smoky tangari-style kebab marinade", tag: "Spicy", tagColor: "bg-maroon-light", category: "tandoori" },
  { name: "Badam Kebab", desc: "Rich almond-infused kebab paste", tag: "Mild", tagColor: "bg-gold", category: "tandoori" },
  { name: "Hariyali Kebab", desc: "Minty green hariyali kebab marinade", tag: "Mild", tagColor: "bg-gold", category: "tandoori" },
  { name: "Chicken Kebab", desc: "Classic chicken kebab spice blend", tag: "Bestseller", tagColor: "bg-primary", category: "tandoori" },
  { name: "Tandoori Chicken Paste", desc: "Smoky clay-oven tandoori marinade", tag: "Bestseller", tagColor: "bg-primary", category: "tandoori" },

  { name: "Chettinadu Gravy", desc: "Fiery Chettinad-style masala gravy", tag: "Spicy", tagColor: "bg-maroon-light", category: "gravy" },
  { name: "South Indian Gravy", desc: "Traditional South Indian curry base", tag: "Bestseller", tagColor: "bg-primary", category: "gravy" },
  { name: "Pepper Gravy", desc: "Bold black pepper curry gravy", tag: "Spicy", tagColor: "bg-maroon-light", category: "gravy" },
  { name: "Makkhani Gravy", desc: "Silky, rich buttery makhani base", tag: "Bestseller", tagColor: "bg-primary", category: "gravy" },
  { name: "Base Gravy", desc: "Versatile all-purpose curry base", tag: "Mild", tagColor: "bg-gold", category: "gravy" },
  { name: "Kadai Gravy", desc: "Smoky bell pepper & onion kadai gravy", tag: "Mild", tagColor: "bg-gold", category: "gravy" },
  { name: "Green Gravy", desc: "Fresh herb-based green curry gravy", tag: "Mild", tagColor: "bg-gold", category: "gravy" },
  { name: "Vindaloo Gravy", desc: "Tangy & spicy Goan vindaloo base", tag: "Spicy", tagColor: "bg-maroon-light", category: "gravy" },
  { name: "Immunity Gravy", desc: "Turmeric & spice immunity-boost gravy", tag: "Mild", tagColor: "bg-gold", category: "gravy" },

  { name: "Schezwann Sauce", desc: "Fiery Schezwan with Sichuan peppercorn", tag: "Spicy", tagColor: "bg-maroon-light", category: "chinese" },
  { name: "Manchurian Sauce", desc: "Sweet-tangy Manchurian coating sauce", tag: "Mild", tagColor: "bg-gold", category: "chinese" },
  { name: "Chilli Chicken Sauce", desc: "Indo-Chinese restaurant-style sauce", tag: "Spicy", tagColor: "bg-maroon-light", category: "chinese" },
  { name: "Hot Garlic Sauce", desc: "Bold garlic-chilli Indo-Chinese sauce", tag: "Spicy", tagColor: "bg-maroon-light", category: "chinese" },
];

const Products = () => {
  const [active, setActive] = useState("all");
  const filtered = active === "all" ? products : products.filter((p) => p.category === active);

  return (
    <div className="pt-20">
      <SEO
        title="Premium Indian Cooking Sauces & Pastes — Biriyani, Gravy, Tandoori | Aaroor Granmaas"
        description="Explore 34+ authentic ready-to-cook Indian sauces: Hyderabad Biriyani, Chettinadu Gravy, Vatha Kulambu, Tandoori paste, Schezwan & more. FSSAI certified. Bulk &amp; export ready."
        keywords="Indian cooking sauces, biriyani paste, Hyderabad biriyani sauce, Chettinadu gravy, Vatha kulambu, tandoori paste, schezwan sauce, Indian gravy manufacturer, ready to cook sauces"
        schema={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Aaroor Granmaas — Full Product Catalog",
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Product",
              name: p.name,
              description: p.desc,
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
                eligibleQuantity: { "@type": "QuantitativeValue", value: "1", unitCode: "KGM" },
              },
            },
          })),
        }}
      />
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading
            title="Our Products"
            subtitle="A curated collection of authentic Indian cooking sauces for every palate."
          />

          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActive(cat.id)}
                className={`text-sm font-medium px-5 py-2 rounded-full border transition-all ${
                  active === cat.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-gold/40 text-muted-foreground hover:border-gold hover:text-primary"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {filtered.map((product, i) => (
              <motion.div
                key={product.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="bg-card rounded-xl overflow-hidden shadow-premium hover:scale-[1.02] transition-transform border border-gold/10"
              >
                {productImages[product.name] ? (
                  <img
                    src={productImages[product.name]}
                    alt={`${product.name} — Aaroor Granmaas premium Indian cooking sauce`}
                    loading="lazy"
                    className="w-full aspect-square object-cover"
                  />
                ) : (
                  <ImagePlaceholder label="Product Image" aspectRatio="aspect-square" />
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-display text-lg font-semibold text-primary">{product.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full text-primary-foreground shrink-0 ${product.tagColor}`}>
                      {product.tag}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{product.desc}</p>
                  <button className="w-full text-sm font-semibold py-2.5 rounded-lg border border-gold text-gold hover:bg-gold hover:text-charcoal transition-colors">
                    Request Bulk Price
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Products;
