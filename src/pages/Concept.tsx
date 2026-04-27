import { motion } from "framer-motion";
import { Scissors, Flame, UtensilsCrossed, X, Check, Home, ChefHat, Globe, Play, Building2 } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import SEO from "@/components/SEO";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const Concept = () => {
  return (
    <div className="pt-20">
      <SEO
        title="Cut, Boil & Serve — Our Cooking Concept | Aaroor Granmaas"
        description="A revolutionary 3-step cooking process: Cut, Boil & Serve. Restaurant-quality authentic Indian dishes in under 30 minutes with Aaroor Granmaas sauces."
        keywords="cut boil serve, easy Indian cooking, ready to cook concept, 30 minute Indian recipes"
      />
      {/* Intro */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <motion.div {...fadeInUp}>
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">Our Philosophy</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary mb-6">Cut, Boil & Serve</h1>
            <div className="gold-divider w-24 mx-auto mb-6" />
            <p className="text-lg text-muted-foreground leading-relaxed">
              We believe authentic Indian cooking shouldn't require hours of preparation or years of expertise.
              Aaroor Granmaas brings you restaurant-quality flavours in a revolutionary 3-step process that
              anyone can master — from home cooks to professional chefs.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3-Step Process */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <SectionHeading title="The 3-Step Process" subtitle="From raw ingredients to a perfect dish in under 30 minutes." />
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Scissors, step: "01", title: "Cut", desc: "Prepare your fresh ingredients — chicken, mutton, fish, vegetables, or paneer. No marination, no pre-cooking needed." },
              { icon: Flame, step: "02", title: "Boil", desc: "Add Aaroor Granmaas sauce to your ingredients, bring to a boil, and let the authentic spices infuse every bite with flavour." },
              { icon: UtensilsCrossed, step: "03", title: "Serve", desc: "Your restaurant-quality Indian dish is ready to plate. Garnish and serve — it's that simple." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeInUp}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                className="relative p-8 border border-gold/30 rounded-xl text-center bg-card"
              >
                <span className="absolute top-4 right-4 text-5xl font-display font-bold text-gold/10">{item.step}</span>
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary flex items-center justify-center">
                  <item.icon size={36} className="text-gold" />
                </div>
                <h3 className="font-display text-2xl font-bold text-primary mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading title="The Aaroor Advantage" subtitle="See how we simplify authentic Indian cooking." />
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <motion.div {...fadeInUp} className="p-8 border border-border rounded-xl">
              <h3 className="font-display text-xl font-bold text-muted-foreground mb-6 flex items-center gap-2">
                <X size={20} className="text-destructive" /> Traditional Cooking
              </h3>
              {[
                "Hours of preparation & marination",
                "Dozens of individual spices needed",
                "Inconsistent taste every time",
                "Expert cooking knowledge required",
                "Time-consuming grinding & mixing",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 py-2 text-muted-foreground">
                  <X size={16} className="text-destructive shrink-0" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </motion.div>
            <motion.div {...fadeInUp} transition={{ delay: 0.2 }} className="p-8 border-2 border-gold rounded-xl shadow-premium">
              <h3 className="font-display text-xl font-bold text-primary mb-6 flex items-center gap-2">
                <Check size={20} className="text-gold" /> Aaroor Granmaas Method
              </h3>
              {[
                "Ready in under 30 minutes",
                "All spices perfectly pre-blended",
                "Same authentic taste every time",
                "No cooking expertise needed",
                "Just Cut, Boil & Serve",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 py-2 text-foreground">
                  <Check size={16} className="text-gold shrink-0" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Target Audience */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <SectionHeading title="Who Is It For?" subtitle="Our sauces serve every kitchen, everywhere." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Home, title: "Home Cooks", desc: "Busy families who want authentic taste without the hassle." },
              { icon: ChefHat, title: "Restaurants & Hotels", desc: "Consistent flavour at scale — maintain your brand's signature taste across every outlet without dependency on specialised kitchen staff." },
              { icon: Globe, title: "Export Buyers", desc: "Globally compliant, shelf-stable sauces for international markets." },
              { icon: Building2, title: "Cloud Kitchens", desc: "Streamline operations and scale your menu effortlessly. Ensure every dish maintains your brand's quality and consistency, every single time." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center p-8 bg-card border border-gold/20 rounded-xl"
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

      {/* Video Placeholder */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <SectionHeading title="See It In Action" subtitle="Watch how easy it is to cook with Aaroor Granmaas." />
          <motion.div {...fadeInUp} className="aspect-video bg-cream-dark border border-gold/20 rounded-xl flex flex-col items-center justify-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary/80 flex items-center justify-center cursor-pointer hover:bg-primary transition-colors">
              <Play size={36} className="text-gold ml-1" />
            </div>
            <span className="text-sm text-muted-foreground font-medium">Process Demo Video</span>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Concept;
