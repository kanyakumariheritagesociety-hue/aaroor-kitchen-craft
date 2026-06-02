import { motion } from "framer-motion";
import { Heart, Target, Eye } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import SEO from "@/components/SEO";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const About = () => {
  return (
    <div className="pt-20">
      <SEO
        title="About Aaroor Granmaas — Authentic Indian Sauces by The Culinarian Hospitality"
        description="Discover the story behind Aaroor Granmaas — premium Indian cooking sauces born from a grandmother's recipes. A brand of The Culinarian Hospitality, Chennai."
        keywords="about Aaroor Granmaas, The Culinarian Hospitality, Indian sauce brand story, authentic Indian recipes"
      />
      {/* Brand Story */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            <motion.div {...fadeInUp}>
              <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">Our Story</p>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary mb-6">
                A Mother's Passion,<br />A Grandma's Legacy
              </h1>
              <div className="gold-divider w-24 mb-6" />
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Every great recipe has a story, and ours begins in the kitchen of Aaroor, a quaint
                  village in Thiruvarur, Tamil Nadu, India. It was here that Mrs Anjammal, the beloved
                  mother of our founder, Chef Senthilkumar, spent decades perfecting traditional spice
                  blends that became the heart of every family gathering.
                </p>
                <p>
                  Her cooking was legendary — the kind that brought neighbours to the door and turned
                  simple meals into lasting memories. Inspired by her passion, dedication, and authentic
                  flavours, Chef Senthilkumar set out to share that culinary heritage with the world,
                  and Aaroor Granmaas was born.
                </p>
                <p>
                  Today, we bring Mrs Anjammal's time-honoured recipes to modern kitchens through
                  premium cooking sauces that deliver authentic Indian flavour without the complexity —
                  making traditional South Indian cooking accessible to everyone, everywhere.
                </p>
              </div>
            </motion.div>
            <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
              <ImagePlaceholder label="Brand Story Image" aspectRatio="aspect-[4/5]" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Parent Company */}
      <section className="py-16 bg-secondary">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <motion.div {...fadeInUp}>
            <p className="text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">A Brand Of</p>
            <h2 className="font-display text-3xl font-bold text-primary mb-4">The Culinarian Hospitality</h2>
            <div className="gold-divider w-24 mx-auto mb-6" />
            <p className="text-muted-foreground leading-relaxed">
              Granmaas is a brand of The Culinarian Hospitality — a company dedicated to
              bringing innovative food solutions rooted in Indian culinary traditions to the global stage.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                icon: Heart,
                title: "Our Purpose",
                desc: "To preserve and share the authentic flavours of Indian grandmothers' kitchens with the world.",
              },
              {
                icon: Target,
                title: "Our Mission",
                desc: "Make authentic Indian cooking easy and accessible for everyone, globally — one sauce at a time.",
              },
              {
                icon: Eye,
                title: "Our Vision",
                desc: "Become the world's most trusted Indian cooking sauce brand, found in every kitchen that loves flavour.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center p-8 border border-gold/20 rounded-xl"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary flex items-center justify-center">
                  <item.icon size={28} className="text-gold" />
                </div>
                <h3 className="font-display text-xl font-bold text-primary mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder Placeholder */}
      <section className="py-16 bg-secondary">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <motion.div {...fadeInUp}>
            <ImagePlaceholder label="Founder / Chef Image" aspectRatio="aspect-square" className="w-40 h-40 mx-auto rounded-full mb-6" />
            <h3 className="font-display text-2xl font-bold text-primary mb-2">The Founder</h3>
            <p className="text-muted-foreground text-sm">
              Story coming soon — the passionate visionary behind Aaroor Granmaas.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default About;
