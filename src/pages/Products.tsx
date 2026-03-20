import { useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import ImagePlaceholder from "@/components/ImagePlaceholder";

const categories = [
  { id: "all", label: "All Products" },
  { id: "biriyani", label: "Biriyani Collection" },
  { id: "kulambu", label: "Kulambu & Traditional" },
  { id: "tandoori", label: "Tandoori & Kebab" },
  { id: "gravy", label: "Master Gravy" },
  { id: "chinese", label: "Indo-Chinese" },
];

const products = [
  { name: "Chicken Biriyani Sauce", desc: "Classic Malabar-style biriyani base", tag: "Bestseller", tagColor: "bg-primary", category: "biriyani" },
  { name: "Mutton Biriyani Paste", desc: "Rich & aromatic mutton biriyani blend", tag: "Spicy", tagColor: "bg-maroon-light", category: "biriyani" },
  { name: "Vegetable Biriyani Mix", desc: "Fragrant spice mix for veg biriyani", tag: "Mild", tagColor: "bg-gold", category: "biriyani" },
  { name: "Egg Biriyani Masala", desc: "Perfect egg biriyani every time", tag: "Mild", tagColor: "bg-gold", category: "biriyani" },
  { name: "Chicken Kulambu", desc: "Traditional Kerala-style chicken curry", tag: "Spicy", tagColor: "bg-maroon-light", category: "kulambu" },
  { name: "Fish Kulambu", desc: "Tangy tamarind fish curry base", tag: "Spicy", tagColor: "bg-maroon-light", category: "kulambu" },
  { name: "Sambar Paste", desc: "Authentic South Indian sambar mix", tag: "Mild", tagColor: "bg-gold", category: "kulambu" },
  { name: "Rasam Concentrate", desc: "Instant rasam with temple-town flavour", tag: "Mild", tagColor: "bg-gold", category: "kulambu" },
  { name: "Tandoori Chicken Marinade", desc: "Smoky clay-oven flavour at home", tag: "Bestseller", tagColor: "bg-primary", category: "tandoori" },
  { name: "Seekh Kebab Spice Mix", desc: "Juicy kebabs with authentic spice", tag: "Spicy", tagColor: "bg-maroon-light", category: "tandoori" },
  { name: "Tikka Masala Paste", desc: "Creamy tikka masala in minutes", tag: "Mild", tagColor: "bg-gold", category: "tandoori" },
  { name: "Butter Chicken Gravy", desc: "Silky, rich buttery gravy base", tag: "Bestseller", tagColor: "bg-primary", category: "gravy" },
  { name: "Kadai Gravy Base", desc: "Smoky bell pepper & onion gravy", tag: "Mild", tagColor: "bg-gold", category: "gravy" },
  { name: "Master All-Purpose Gravy", desc: "Versatile base for any Indian curry", tag: "Bestseller", tagColor: "bg-primary", category: "gravy" },
  { name: "Chilli Chicken Sauce", desc: "Indo-Chinese restaurant-style sauce", tag: "Spicy", tagColor: "bg-maroon-light", category: "chinese" },
  { name: "Schezwan Sauce", desc: "Fiery Schezwan with Sichuan peppercorn", tag: "Spicy", tagColor: "bg-maroon-light", category: "chinese" },
  { name: "Manchurian Gravy", desc: "Sweet-tangy Manchurian coating sauce", tag: "Mild", tagColor: "bg-gold", category: "chinese" },
];

const Products = () => {
  const [active, setActive] = useState("all");
  const filtered = active === "all" ? products : products.filter((p) => p.category === active);

  return (
    <div className="pt-20">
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
                <ImagePlaceholder label="Product Image" aspectRatio="aspect-square" />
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
