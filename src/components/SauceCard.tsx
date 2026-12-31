import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import PackThumb from "@/components/PackThumb";
import { CATS, dish, HEATS, formatPrice, type FlavourItem } from "@/data/products";
import { saucePath } from "@/data/sauces";
import { addToBag } from "@/lib/bag";

const SauceCard = ({ flavour: f }: { flavour: FlavourItem }) => {
  const [added, setAdded] = useState(false);
  const add = () => {
    if (!addToBag(f)) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };
  return (
    <article className="group rounded-2xl border border-[#ecdfc9] bg-white p-4 flex flex-col justify-between hover:shadow-[0_24px_60px_-30px_rgba(30,20,10,0.22)] hover:border-[#24120d]/25">
      <div>
        <Link to={saucePath(f)} tabIndex={-1} aria-hidden="true" className="w-full aspect-[4/5] rounded-xl overflow-hidden pack-tile mb-4 block relative">
          <PackThumb flavour={f} className="pack-shadow absolute left-[41%] top-[47%] h-[80%] w-auto -translate-x-1/2 -translate-y-1/2 group-hover:-rotate-3 transition-transform duration-500" />
          <img {...dish(f.id)} alt="" loading="lazy" decoding="async" className="dish absolute right-[1%] bottom-[2%] w-[56%] group-hover:scale-110 transition-transform duration-500" />
          <span className="absolute top-2.5 left-2.5 text-[13px] px-2.5 py-1 rounded-full bg-white/90 text-[#24120d] border border-[#ecdfc9]">{f.tag}</span>
        </Link>
        <div className="flex items-center justify-between gap-2 text-[13px] text-[#7f6a5c]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: f.color }} />
            {CATS.find((c) => c[0] === f.cat)?.[1]}
          </span>
          <span>{HEATS[f.heat - 1]}</span>
        </div>
        <h2 className="font-display text-3xl text-[#24120d] mt-1.5 leading-none">
          <Link to={saucePath(f)} className="hover:underline underline-offset-4 decoration-1">{f.name}</Link>
        </h2>
        <p className="text-[14px] text-[#553f35] mt-1.5 leading-relaxed">{f.sub}</p>
      </div>
      <div className="mt-5 pt-3.5 border-t border-[#ecdfc9] flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#24120d]">
          {formatPrice(f.price)} <span className="text-[13px] font-normal text-[#7f6a5c]">/ 1 kg</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Link to={saucePath(f)} aria-label={`${f.name} details`} className="px-3 py-1.5 rounded-full border border-[#ecdfc9] text-[13px] hover:border-[#24120d] transition-colors">
            Details
          </Link>
          <button type="button" onClick={add} aria-label={`Add ${f.name} to bag`} className="px-3 py-1.5 rounded-full bg-[#24120d] text-white text-[13px] hover:bg-black transition-colors inline-flex items-center gap-1">
            {added ? <><Check className="w-3 h-3" /> Added</> : "Add"}
          </button>
        </span>
      </div>
    </article>
  );
};

export default SauceCard;
