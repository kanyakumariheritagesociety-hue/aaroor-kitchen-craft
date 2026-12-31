import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import SEO from "@/components/SEO";
import { crumbs } from "@/data/schema";
import PageHero from "@/components/PageHero";
import PackTrio from "@/components/PackTrio";
import { CATS, CAT_DISH, dish, PREP, USAGE, FLAVOURS } from "@/data/products";

const steps = [
  {
    title: "Cut.",
    italic: "Pour.",
    dish: "base-gravy",
    desc: "Snip the corner of the pouch and pour. The spices are already roasted, ground and blended into a smooth paste.",
    meta: "No peeling, grinding or marinating.",
  },
  {
    title: "Add.",
    italic: "Boil.",
    dish: "kadai",
    desc: "Mix 1 kg of sauce with 2 kg of meat, vegetables, seafood or paneer in a hot kadai. Let it simmer for 15 minutes.",
    meta: "Thick and glossy, the same way every time.",
  },
  {
    title: "Garnish.",
    italic: "Serve.",
    dish: "chettinadu",
    desc: "Finish with coriander, mint or a little cream, whatever the dish likes. Start to finish, it takes about 30 minutes.",
    meta: "About 20 generous plates from a 1 kg pouch.",
  },
];

const Concept = () => {
  return (
    <div className="min-h-screen page-warm text-[#24120d] pt-28 pb-24">
      <SEO
        title="How to Cook an Indian Curry in 30 Minutes | Aaroor Granmaas"
        description="Cut, boil and serve. See how Aaroor Granmaas sauces turn hours of roasting, grinding and slow cooking into three easy steps, for every kind of dish."
        schema={[crumbs(["How it works", "/concept"])]}
      />

      <div className="max-w-[1320px] mx-auto px-5 md:px-10 space-y-20 md:space-y-28">
        <PageHero
          eyebrow="How it works"
          title="Cut. Boil."
          accent="Serve."
          art={<PackTrio ids={["kadai", "chettinadu", "biryani"]} className="mx-auto" />}
          actions={
            <>
              <Link to="/#showcase" className="lab-pill dark big">
                <Play className="w-4 h-4" fill="currentColor" /> Watch it being made
              </Link>
              <Link to="/products" className="lab-pill big">Choose a sauce</Link>
            </>
          }
        >
          <p>
            A good gravy or biryani needs careful roasting and hours of slow cooking. We do that part, then seal it in a
            1 kg or 5 kg pouch with no preservatives. It keeps on your shelf, no fridge needed, until you are hungry.
          </p>
        </PageHero>

        <section aria-label="Three steps">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {steps.map((s) => (
              <li key={s.title} className="text-center flex flex-col items-center">
                <div className="h-52 flex items-center mb-7">
                  <img {...dish(s.dish)} alt="" loading="lazy" className="dish max-h-52 w-auto max-w-[260px]" />
                </div>
                <h2 className="font-display text-5xl leading-none">
                  {s.title}{" "}
                  <em className="italic" style={{ color: "var(--flav)" }}>
                    {s.italic}
                  </em>
                </h2>
                <p className="mt-4 text-[16px] text-[#553f35] leading-relaxed max-w-[34ch]">{s.desc}</p>
                <p className="mt-3 text-[15px] font-medium text-[#a4551c]">{s.meta}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Scratch vs Granmaas Comparison Table */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="lab-eyebrow mb-3">Less work, same great taste</p>
            <h2 className="font-display text-4xl md:text-5xl tracking-[-0.025em] leading-[0.95]">
              Good food,{" "}
              <em className="italic" style={{ color: "var(--flav)" }}>
                every
              </em>{" "}
              time.
            </h2>
            <p className="mt-4 text-sm text-[#553f35] leading-relaxed">
              Cloud kitchens, hotels and caterers use our sauces so every plate tastes the same, whoever is cooking,
              and no spices go to waste.
            </p>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#ecdfc9] overflow-hidden">
            <div className="grid grid-cols-3 bg-[#faf1e1] px-5 py-3.5 text-[13px] text-[#7f6a5c] border-b border-[#ecdfc9]">
              <span />
              <span>From scratch</span>
              <span className="text-[#24120d]">Aaroor Granmaas</span>
            </div>
            {[
              ["Time at the stove", "2.5 – 4 hours", "15 – 30 minutes"],
              ["Spices to buy", "More than 20", "One pouch, already roasted"],
              ["Taste", "Changes with the cook", "The same in every batch"],
              ["Storage", "Needs a fridge, spoils easily", "18 months on the shelf"],
              ["Plates from 1 kg", "Hard to say", "About 20"],
            ].map(([metric, oldWay, newWay]) => (
              <div
                key={metric}
                className="grid grid-cols-3 px-5 py-4 text-sm border-b last:border-b-0 border-[#ecdfc9]"
              >
                <span className="font-medium text-[#24120d]">{metric}</span>
                <span className="text-[#7f6a5c]">{oldWay}</span>
                <span className="font-medium text-[#24120d]">{newWay}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Preparation Matrix Across All 7 Categories */}
        <section>
          <p className="lab-eyebrow mb-3">A little help for each one</p>
          <h2 className="font-display text-4xl md:text-5xl tracking-[-0.025em] mb-8">
            Seven families of sauce
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {CATS.map(([catKey, catName], idx) => {
              const sample = FLAVOURS.find((f) => f.cat === catKey);
              const recipe = PREP[catKey](sample?.name ?? catName);
              return (
                <div
                  key={catKey}
                  className={`rounded-2xl border border-[#ecdfc9] bg-white p-6 flex gap-5 items-start ${
                    idx < 4 ? "lg:col-span-6" : "lg:col-span-4"
                  }`}
                >
                  {sample && <img {...dish(CAT_DISH[catKey])} alt="" loading="lazy" className="dish w-28 sm:w-32 shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-3xl mt-2">{catName}</h3>
                    <p className="text-xs text-[#7f6a5c] mt-1">{USAGE[catKey]}</p>
                    <ol className="mt-4 space-y-1.5 text-xs text-[#553f35]">
                      {recipe.map(([line], lineIdx) => (
                        <li key={lineIdx} className="pt-1.5 border-t border-[#ecdfc9]">
                          {lineIdx + 1}. {line}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="rounded-2xl border border-[#ecdfc9] bg-[#faf1e1] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-4xl">Try it yourself</h3>
            <p className="text-sm text-[#553f35] mt-1">
              Pour the sauce, turn up the flame, stir the pan and lift the cloth, all on our homepage.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/" className="lab-pill dark">
              Start cooking <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/products" className="lab-pill">
              See all 34 sauces
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Concept;
