import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import Crumbs from "@/components/Crumbs";
import PackThumb from "@/components/PackThumb";
import SauceCard from "@/components/SauceCard";
import SEO from "@/components/SEO";
import NotFound from "@/pages/NotFound";
import Products from "@/pages/Products";
import { BRAND } from "@/data/brand";
import { CATS, dish, FLAVOURS, HEATS, LABELS, PREP, USAGE, formatPrice, type FlavourItem } from "@/data/products";
import { NEEDS, SAUCES, familyBySlug, familyPath, sauceBySlug, sauceSlug, saucePath } from "@/data/sauces";
import { crumbs, sauceSchema } from "@/data/schema";
import { addToBag } from "@/lib/bag";

const SaucePage = ({ f }: { f: FlavourItem }) => {
  const [added, setAdded] = useState(false);
  useEffect(() => setAdded(false), [f]);
  const family = CATS.find((c) => c[0] === f.cat)![1],
    label = LABELS[f.id],
    text = SAUCES[f.id],
    kin = FLAVOURS.filter((x) => x.cat === f.cat && x !== f),
    more = [...kin, ...FLAVOURS.filter((x) => x.cat !== f.cat && x.tag === "Bestseller" && x !== f)].slice(0, 4);
  const trail: [string, string][] = [["Our sauces", "/products"], [family, familyPath(f.cat)]];

  return (
    <div className="min-h-screen page-warm text-[#24120d] pt-28 pb-24">
      <SEO
        title={`${f.name}, Ready to Cook | Aaroor Granmaas`}
        description={`${f.name}: ${f.sub}. Ready to cook, no preservatives, keeps for 18 months. 1 kg and 5 kg packs from Chennai, India.`}
        image={sauceSlug(f)}
        type="article"
        schema={[crumbs(...trail, [f.name, saucePath(f)]), ...sauceSchema(f)]}
      />
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <Crumbs trail={trail} here={f.name} />
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="pack-tile rounded-[28px] relative aspect-[1/1] overflow-hidden">
            <PackThumb flavour={f} eager className="pack-shadow absolute left-[39%] top-[47%] h-[80%] w-auto -translate-x-1/2 -translate-y-1/2" />
            <img {...dish(f.id)} alt={`${f.name}, cooked and served`} className="dish absolute right-[2%] bottom-[4%] w-[52%]" />
          </div>
          <div>
            <p className="lab-eyebrow mb-3">{f.sub}</p>
            <h1 className="font-display text-6xl md:text-7xl tracking-[-0.03em] leading-[0.95]">{f.name}</h1>
            <p className="mt-6 text-[17px] text-[#553f35] leading-relaxed">{text.about}</p>
            <p className="mt-4 text-[17px] text-[#553f35] leading-relaxed">{text.serve}</p>
            <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5 border-y border-[#ecdfc9] py-5">
              {[
                ["1 kg pouch", formatPrice(f.price)],
                ["5 kg pack", formatPrice(f.price * 4.6)],
                ["Heat", HEATS[f.heat - 1]],
                ["Keeps for", "18 months"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[13px] text-[#7f6a5c]">{k}</dt>
                  <dd className="font-display text-[26px] leading-tight mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => setAdded(addToBag(f))} className="lab-pill dark big">
                {added ? <><Check className="w-4 h-4" /> In your bag</> : "Add to bag"}
              </button>
              <Link to="/contact" className="lab-pill big">
                Ask about bulk <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <section className="mt-20 md:mt-28 grid lg:grid-cols-[1fr_1.7fr] gap-10 lg:gap-16" aria-labelledby="cook">
          <div>
            <h2 id="cook" className="font-display text-5xl tracking-[-0.025em] leading-none">How to cook {f.name}</h2>
            <p className="mt-4 text-[16px] text-[#553f35]">{USAGE[f.cat]}.</p>
            <h3 className="font-display text-2xl mt-8">You will need</h3>
            <ul className="mt-3 space-y-2 text-[16px] text-[#553f35] list-disc pl-5 marker:text-[#b4471a]">
              <li>Aaroor Granmaas {f.name}, 1 kg pouch</li>
              {NEEDS[f.cat].map((n) => <li key={n}>{n}</li>)}
            </ul>
          </div>
          <ol className="self-start">
            {PREP[f.cat](f.name).map(([step], i) => (
              <li key={step} className="flex items-baseline gap-6 border-t border-[#ecdfc9] py-5 first:border-0 lg:first:pt-0">
                <span className="font-display text-4xl w-8 shrink-0" style={{ color: "var(--flav)" }}>{i + 1}</span>
                <span className="text-[19px] leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {label && (
          <section className="mt-20 rounded-[28px] border border-[#ecdfc9] bg-white p-7 md:p-10 grid lg:grid-cols-2 gap-10" aria-labelledby="inside">
            <div>
              <h2 id="inside" className="font-display text-4xl">What is inside</h2>
              <p className="mt-4 text-[16px] text-[#553f35] leading-relaxed">{label.ingredients.replace(/\*\*/g, "")}</p>
            </div>
            <table className="text-[15px] w-full self-start">
              <caption className="text-left text-[13px] text-[#7f6a5c] pb-2">Per 100 g</caption>
              <tbody>
                {label.nutrition.map(([k, v]) => (
                  <tr key={k} className="border-t border-[#ecdfc9]">
                    <th scope="row" className="text-left font-normal text-[#553f35] py-2 pr-4">{k}</th>
                    <td className="text-right py-2">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <section className="mt-20 md:mt-28" aria-labelledby="more">
          <h2 id="more" className="font-display text-5xl tracking-[-0.025em] mb-8">You might also like</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {more.map((x) => <SauceCard key={x.id} flavour={x} />)}
          </div>
        </section>
        <p className="mt-14 text-[13px] text-[#7f6a5c]">
          Made by {BRAND.legalEntityUpper}, Chennai - 600 094 · {BRAND.fssaiDisplay}
        </p>
      </div>
    </div>
  );
};

/** /products/<something>: a family of sauces, a single sauce, or nothing we know. */
const Sauce = () => {
  const { slug } = useParams();
  const family = familyBySlug(slug),
    f = sauceBySlug(slug);
  if (family) return <Products family={family} />;
  return f ? <SaucePage f={f} /> : <NotFound />;
};

export default Sauce;
