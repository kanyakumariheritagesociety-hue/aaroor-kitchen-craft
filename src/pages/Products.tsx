import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, ArrowRight, Presentation } from "lucide-react";
import SEO from "@/components/SEO";
import Crumbs from "@/components/Crumbs";
import SauceCard from "@/components/SauceCard";
import { CATS, CAT_DISH, dish, FLAVOURS, type CategoryKey } from "@/data/products";
import { FAMILIES, familyPath, sauceSlug } from "@/data/sauces";
import { crumbs, sauceList } from "@/data/schema";

const Products = ({ family }: { family?: CategoryKey }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const activeCat = family ?? "all";
  const fam = family && FAMILIES[family];
  const [query, setQuery] = useState(params.get("q") ?? "");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FLAVOURS.filter((f) => {
      if (activeCat !== "all" && f.cat !== activeCat) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.sub.toLowerCase().includes(q) ||
        f.tag.toLowerCase().includes(q)
      );
    });
  }, [activeCat, query]);

  const catLabel = CATS.find(([k]) => k === family)?.[1] ?? "";

  return (
    <div className="min-h-screen page-warm text-[#24120d] pt-24 pb-24">
      <SEO
        title={fam ? `${fam.seo} | Aaroor Granmaas` : "All 34 Ready-to-Cook Indian Sauces | Aaroor Granmaas"}
        description={
          fam
            ? `${fam.intro.split(". ")[0].replace(/\.$/, "")}. ${FLAVOURS.filter((f) => f.cat === family).map((f) => f.name).slice(0, 3).join(", ")} and more.`
            : "See every Aaroor Granmaas sauce: biryani, kulambu, rice mixes, pastes, kebabs, gravies and Indo-Chinese. 1 kg pouches for home, 5 kg packs for restaurants."
        }
        image={fam ? sauceSlug(FLAVOURS.find((f) => f.id === CAT_DISH[family])!) : "home"}
        schema={[
          fam ? crumbs(["Our sauces", "/products"], [catLabel, familyPath(family)]) : crumbs(["Our sauces", "/products"]),
          sauceList(FLAVOURS.filter((f) => !family || f.cat === family), fam ? fam.seo : "All Aaroor Granmaas sauces"),
        ]}
      />

      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        {/* Header */}
        {fam && <Crumbs trail={[["Our sauces", "/products"]]} here={catLabel} />}
        <div className="pb-10 mb-8 grid lg:grid-cols-[1.15fr_1fr] gap-8 items-center">
          <div>
            <p className="lab-eyebrow mb-3">{fam ? `${filtered.length} of our ${FLAVOURS.length} sauces` : `All ${FLAVOURS.length} of our sauces`}</p>
            <h1 className="font-display text-[54px] sm:text-7xl md:text-8xl tracking-[-0.03em] leading-[0.94]">
              {fam ? fam.title : "What's for"}{" "}
              <em className="italic" style={{ color: "var(--flav)" }}>{fam ? fam.accent : "dinner?"}</em>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] text-[#553f35] leading-relaxed">
              {fam ? (
                fam.intro
              ) : (
                <>
                  Every sauce starts with whole spices, slowly roasted and blended with cold-pressed oil. Choose a{" "}
                  <span className="font-medium text-[#24120d]">1 kg pouch</span> for home and shops, or a{" "}
                  <span className="font-medium text-[#24120d]">5 kg pack</span> for busy kitchens.
                </>
              )}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/contact" className="lab-pill dark big">
                Ask for a bulk price <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/#showcase" className="lab-pill big">
                <Presentation className="w-4 h-4" /> Watch our story
              </Link>
            </div>
          </div>
          <img {...dish(activeCat === "all" ? "kadai" : CAT_DISH[activeCat])} key={activeCat} alt="" className="dish turn hidden sm:block w-full max-w-[430px] mx-auto" />
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="Families of sauce">
            <Link
              to="/products"
              preventScrollReset
              aria-current={!family ? "page" : undefined}
              className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
                activeCat === "all"
                  ? "bg-[#24120d] text-white border-[#24120d]"
                  : "bg-white text-[#553f35] border-[#ecdfc9] hover:border-[#24120d]"
              }`}
            >
              All {FLAVOURS.length}
            </Link>
            {CATS.map(([key, label]) => {
              const count = FLAVOURS.filter((f) => f.cat === key).length;
              return (
                <Link
                  key={key}
                  to={familyPath(key)}
                  aria-current={activeCat === key ? "page" : undefined}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
                    activeCat === key
                      ? "bg-[#24120d] text-white border-[#24120d]"
                      : "bg-white text-[#553f35] border-[#ecdfc9] hover:border-[#24120d]"
                  }`}
                >
                  {label} <span className="opacity-60 ml-1">{count}</span>
                </Link>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#7f6a5c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a sauce"
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#ecdfc9] bg-[#faf1e1]/60 text-sm focus:outline-none focus:border-[#24120d] focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#ecdfc9] bg-[#faf1e1] p-12 text-center">
            <p className="font-display text-3xl text-[#24120d]">Nothing by that name yet</p>
            <p className="text-sm text-[#7f6a5c] mt-2">
              Try another word, or have a look at all of them.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                navigate("/products");
              }}
              className="lab-pill mt-6"
            >
              Show all sauces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((f) => <SauceCard key={f.id} flavour={f} />)}
          </div>
        )}
      </div>

    </div>
  );
};

export default Products;
