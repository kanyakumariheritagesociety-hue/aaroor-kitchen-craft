import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import SEO from "@/components/SEO";
import { crumbs } from "@/data/schema";
import PageHero from "@/components/PageHero";
import CertificationMarquee from "@/components/CertificationMarquee";
import { BRAND } from "@/data/brand";
import { dish } from "@/data/products";

const PROMISES = [
  { dish: "makkhani-gravy", title: "Nothing artificial", text: "No artificial colours, no artificial flavours and no synthetic preservatives. The list on the back is easy to read." },
  { dish: "pepper-gravy", title: "Spices from where they grow best", text: "Byadgi chillies, Tellicherry black pepper, Idukki cardamom and Guntur cloves, bought whole." },
  { dish: "biryani", title: "A chef watches every batch", text: "Each batch is cooked at the right temperature, so it tastes the same in every kitchen and every city." },
  { dish: "tandoori-chicken", title: "From Chennai to the world", text: "We ship from Chennai, Tamil Nadu, and have our own importer in the United Kingdom." },
];

const About = () => (
  <div className="min-h-screen page-warm text-[#24120d] pt-28 pb-24">
    <SEO
      title="Our Story: A Mother's Kitchen in Aaroor, Tamil Nadu | Granmaas"
        description="Mrs Anjammal's recipes from Aaroor village in Thiruvarur, Tamil Nadu, brought to every kitchen by her son, Chef Senthilkumar. The story behind Aaroor Granmaas."
        schema={[crumbs(["Our story", "/about"])]}
      />
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 space-y-20 md:space-y-28">
      <PageHero
        eyebrow={`Our story, since ${BRAND.establishedYear}`}
        title="From"
        accent="Aaroor"
        after=" to every kitchen."
        art={<img {...dish("kulambu")} alt="A bowl of kulambu" className="dish turn w-full max-w-[500px] mx-auto" />}
        actions={
          <>
            <Link to="/#showcase" className="lab-pill dark big">
              <Play className="w-4 h-4" fill="currentColor" /> Watch our story
            </Link>
            <Link to="/products" className="lab-pill big">See our sauces</Link>
          </>
        }
      >
        <p>
          Every sauce we make begins in {BRAND.originVillage}, with the treasured recipes of {BRAND.matriarch}, mother of
          our founder, {BRAND.founder}.
        </p>
      </PageHero>

      <section className="maroon rounded-[28px] p-8 sm:p-12 lg:p-16 grid lg:grid-cols-[1.5fr_1fr] gap-10 items-end">
        <p className="font-display text-[34px] sm:text-5xl leading-[1.12] tracking-[-0.015em]">
          She ground her spices on stone and never rushed a pot. We still use her proportions. We simply pack them
          with care, so they reach your kitchen just as she made them.
        </p>
        <div className="flex items-center gap-4">
          <img src={BRAND.logo} alt="Aaroor Granmaas" className="w-20 h-20 object-contain shrink-0" />
          <p className="text-[15px] leading-relaxed text-[#ecd2b2]">
            <span className="block font-display text-2xl text-[#fbf1da]">{BRAND.legalEntity}</span>
            The company behind Granmaas
            <br />
            {BRAND.fssaiDisplay}
          </p>
        </div>
      </section>

      <section aria-labelledby="promises">
        <h2 id="promises" className="font-display text-5xl md:text-6xl tracking-[-0.025em] mb-10">What we promise you</h2>
        <div className="grid md:grid-cols-2 gap-x-14 gap-y-10">
          {PROMISES.map((p) => (
            <div key={p.title} className="flex items-center gap-6">
              <img {...dish(p.dish)} alt="" loading="lazy" className="dish w-32 sm:w-40 shrink-0" />
              <div>
                <h3 className="font-display text-3xl leading-tight">{p.title}</h3>
                <p className="mt-2 text-[15.5px] text-[#553f35] leading-relaxed">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-display text-5xl md:text-6xl tracking-[-0.025em]">Registered and checked</h2>
          <Link to="/contact" className="lab-pill dark big self-start sm:self-auto">
            Talk to us <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <CertificationMarquee variant="grid" />
      </section>
    </div>
  </div>
);

export default About;
