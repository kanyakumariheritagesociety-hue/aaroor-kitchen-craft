import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Menu, Play, Presentation } from "lucide-react";
import SEO from "@/components/SEO";
import LogoLoader from "@/components/LogoLoader";
import PresentationPlayer from "@/components/Presentation";
import SiteMenu from "@/components/SiteMenu";
import CertificationMarquee from "@/components/CertificationMarquee";
import { BRAND } from "@/data/brand";
import { FLAVOURS, CATS, dish, CAT_DISH } from "@/data/products";
import Steps from "@/components/Steps";
import { FAQS, familyPath } from "@/data/sauces";
import { faqPage } from "@/data/schema";

const Index = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [navOpen, setNavOpen] = useState(false);
  const closeMenu = useCallback(() => setNavOpen(false), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    import("@/lib/flavourLabEngine")
      .then((m) => (cancelled ? undefined : m.mountFlavourLab(el)))
      .then((fn) => {
        if (!fn) return;
        if (cancelled) fn();
        else cleanup = fn;
      })
      .catch((err) => {
        console.error("[FlavourLab] init error:", err);
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <>
      <SEO
        title="Ready-to-Cook Indian Sauces from Chennai | Aaroor Granmaas"
        description="34 ready-to-cook Indian sauces: biryani, curry gravies, kulambu, kebab marinades and more. No preservatives. For homes, restaurants and export. Made in Chennai."
        schema={[faqPage]}
      />

      <div id="lab-root" ref={rootRef}>
        {/* Loading screen */}
        <LogoLoader id="loader" />

        {/* Sticky 8-Scene Interactive WebGL Stage + 800svh Scroll Track */}
        <div id="lab-track-wrap">
          <div id="stage">
            <div id="bigtype" aria-hidden="true" />
            <div id="lens" aria-hidden="true" />
            <div id="leak" aria-hidden="true" />
            <div id="grain" aria-hidden="true" />
            <div id="dip" aria-hidden="true" />
            <canvas
              id="gl"
              tabIndex={0}
              aria-label="Interactive 3D product stage. Use the buttons below for keyboard access."
            />

            <div id="hud">
              <div className="top relative">
                <div className="brand">
                  <img id="logo" src={BRAND.logo} alt="Aaroor Granmaas" width={30} height={30} />
                  <div>
                    <b>AAROOR GRANMAAS</b>
                    <Steps />
                  </div>
                </div>

                <nav className="ticks pe" id="ticks" aria-label="Scenes" />

                <div className="tr">
                  <button type="button" className="pill" id="btnNavMenu" onClick={() => setNavOpen(true)} aria-expanded={navOpen} aria-label="Open menu">
                    <Menu className="w-3.5 h-3.5" />
                    <span className="lbl">Menu</span>
                  </button>

                  <Link to="/#showcase" className="pill" id="btnShowcase" title="Watch our story" aria-label="Play the presentation">
                    <Presentation className="w-[15px] h-[15px]" aria-hidden="true" />
                    <span className="lbl">Presentation</span>
                  </Link>

                  <button type="button" className="pill" id="btnBag" aria-label="Open bag">
                    <span className="lbl">Bag</span>
                    <span className="count" id="bagCount">
                      0
                    </span>
                  </button>
                </div>

              </div>

              <div className="hint" id="hint" />
              <div id="callouts" />

              {/* Specs Overlay (Scene 7 / index 6) */}
              <section id="specs" aria-label="Specifications">
                <div className="in">
                  <div className="specs-grid">
                    <div className="spec">
                      <div className="n">
                        <span data-count="1">0</span>
                        <small>kg</small>
                      </div>
                      <div className="lab">in every pouch, ready to cut and pour.</div>
                    </div>
                    <div className="spec">
                      <div className="n">
                        <span data-count="30">0</span>
                        <small>minutes</small>
                      </div>
                      <div className="lab">from opening the pouch to sitting down to eat.</div>
                    </div>
                    <div className="spec">
                      <div className="n">
                        <span data-count="0">0</span>
                        <small>artificial additives</small>
                      </div>
                      <div className="lab">and no preservatives. Just good food.</div>
                    </div>
                    <div className="spec">
                      <div className="n">
                        <span data-count="7">0</span>
                        <small>kinds of sauce</small>
                      </div>
                      <div className="lab">
                        Biriyani, gravies, kulambu, pastes, rice mixes, kebab and Indo-Chinese.
                      </div>
                    </div>
                  </div>
                  <div className="certs" aria-label="Certifications">
                    <span className="cert">FSSAI</span>
                    <span className="cert">Spices Board</span>
                    <span className="cert">DGFT</span>
                    <span className="cert">MSME</span>
                    <span className="cert">GST</span>
                  </div>
                  <div className="supply" aria-label="Supply capabilities">
                    <div>
                      <span>Kitchens</span>
                      <span>Restaurants, cloud kitchens, catering and home cooks</span>
                    </div>
                    <div>
                      <span>Consistency</span>
                      <span>The same taste in every batch, across every outlet</span>
                    </div>
                    <div>
                      <span>Export</span>
                      <span>Packed, labelled and documented for every country we ship to</span>
                    </div>
                    <div>
                      <span>Orders</span>
                      <span>From 100 to 100,000+ units per order</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Carousel Info (Scene 8 / index 7) */}
              <div id="carInfo">
                <h3 id="carName">Chettinadu Gravy</h3>
                <p id="carSub">Fiery Chettinad-style masala gravy</p>
                <div className="row">
                  <button type="button" className="pill" id="carPrev" aria-label="Previous flavour">
                    ←
                  </button>
                  <span className="price" id="carPrice">
                    $0
                  </span>
                  <button type="button" className="pill" id="carCustom">
                    Customise
                  </button>
                  <button type="button" className="pill dark" id="carAdd">
                    Add to bag
                  </button>
                  <button type="button" className="pill" id="carNext" aria-label="Next flavour">
                    →
                  </button>
                </div>
              </div>

              <div className="bottom">
                <div className="cap">
                  <div className="eyebrow" id="eyebrow" />
                  <p id="caption" />
                  <div className="flavours" id="flavours" aria-label="Sauce" />
                  <div className="cats" id="carCats" role="group" aria-label="Jump to a category" />
                </div>
                <div className="dock" id="dock" aria-label="Scene actions" />
              </div>

              <svg id="ring" viewBox="0 0 74 74" aria-hidden="true">
                <circle cx="37" cy="37" r="34" />
              </svg>
              <div id="toast" role="status" aria-live="polite" />

              {/* Customise Sheet */}
              <aside className="sheet" id="custom" aria-label="Customise pack" aria-hidden="true">
                <header>
                  <div>
                    <div className="eyebrow">Customise</div>
                    <h3 id="cuName">Chettinadu Gravy</h3>
                  </div>
                  <button type="button" className="x" data-close aria-label="Close">
                    ✕
                  </button>
                </header>
                <div className="body">
                  <div className="field">
                    <span>Pack size</span>
                    <div className="seg" id="cuSize" role="group" aria-label="Pack size" />
                  </div>
                  <div className="field">
                    <label htmlFor="cuHeat">Heat</label>
                    <input type="range" id="cuHeat" min="1" max="5" step="1" />
                    <div className="heatrow">
                      <span>Mild</span>
                      <span id="cuHeatLbl">Medium</span>
                      <span>Fiery</span>
                    </div>
                  </div>
                  <div className="field">
                    <span>Pouch finish</span>
                    <div className="seg" id="cuFinish" role="group" aria-label="Pouch finish" />
                  </div>
                  <div className="field">
                    <span>Quantity</span>
                    <div className="qty">
                      <button type="button" id="qMinus" aria-label="Less">
                        −
                      </button>
                      <output id="qVal">1</output>
                      <button type="button" id="qPlus" aria-label="More">
                        +
                      </button>
                    </div>
                  </div>
                  <p className="note">
                    You will see every change on the pouch right away. Hold any pouch to come back here.
                  </p>
                </div>
                <footer>
                  <div className="total">
                    <span>Total</span>
                    <b id="cuTotal">$0</b>
                  </div>
                  <button type="button" className="pill dark wide" id="cuAdd">
                    Add to bag
                  </button>
                  <button type="button" className="pill wide" id="cuBulk">
                    Request a bulk quote
                  </button>
                </footer>
              </aside>

              {/* All 34 Sauces Sheet */}
              <aside className="sheet range" id="range" aria-label="All sauces" aria-hidden="true">
                <header>
                  <div>
                    <div className="eyebrow">The range</div>
                    <h3>All sauces</h3>
                  </div>
                  <button type="button" className="x" data-close aria-label="Close">
                    ✕
                  </button>
                </header>
                <div className="body" id="rangeBody" />
              </aside>

              {/* Bag Sheet */}
              <aside className="sheet" id="bag" aria-label="Bag" aria-hidden="true">
                <header>
                  <div>
                    <div className="eyebrow">Your bag</div>
                    <h3>Bag</h3>
                  </div>
                  <button type="button" className="x" data-close aria-label="Close">
                    ✕
                  </button>
                </header>
                <div className="body">
                  <div className="items" id="bagItems" />
                </div>
                <footer>
                  <div className="total">
                    <span>Subtotal</span>
                    <b id="bagTotal">$0</b>
                  </div>
                  <button type="button" className="pill dark wide" id="bagEnquire">
                    Place order enquiry
                  </button>
                </footer>
              </aside>

              {/* Trade & Retail Enquiry Sheet */}
              <aside className="sheet" id="enquire" aria-label="Enquiry" aria-hidden="true">
                <header>
                  <div>
                    <div className="eyebrow">Trade &amp; retail</div>
                    <h3>Enquire</h3>
                  </div>
                  <button type="button" className="x" data-close aria-label="Close">
                    ✕
                  </button>
                </header>
                <div className="body">
                  <form className="enq" id="enqForm" noValidate>
                    <label htmlFor="eName">
                      Name
                      <input id="eName" name="name" autoComplete="name" required />
                    </label>
                    <label htmlFor="eCo">
                      Business (optional)
                      <input id="eCo" name="company" autoComplete="organization" />
                    </label>
                    <label htmlFor="eMail">
                      Email
                      <input id="eMail" name="email" type="email" autoComplete="email" required />
                    </label>
                    <label htmlFor="eType">
                      I am a
                      <select id="eType" name="type">
                        <option>Home cook</option>
                        <option>Restaurant or caterer</option>
                        <option>Retailer or distributor</option>
                        <option>Private-label partner</option>
                      </select>
                    </label>
                    <label htmlFor="eMsg">
                      Message
                      <textarea id="eMsg" name="message" rows={4} />
                    </label>
                    <span className="err" id="eErr" />
                    <button className="pill dark wide" type="submit">
                      Send enquiry
                    </button>
                    <p className="note" id="eNote">
                      Your bag is attached to the enquiry. You can also write to us at {BRAND.emails.primary}
                    </p>
                  </form>
                </div>
              </aside>
            </div>
            <PresentationPlayer />
          </div>

          {/* 8-Scene Scroll Trigger Track */}
          <main id="track">
            <section id="s-hero">
              <h1 className="sr">Aaroor Granmaas: ready-to-cook Indian sauces. Tradition. Perfected.</h1>
              <p className="sr">
                A single Aaroor Granmaas pouch turns slowly in the light. Drag it to turn it, click for a
                closer look, or hold it to make it yours.
              </p>
            </section>
            <section id="s-rotate">
              <h2 className="sr">Every side has a recipe</h2>
              <p className="sr">
                The pouch turns as you scroll, showing the recipe and the story.
              </p>
            </section>
            <section id="s-explode">
              <h2 className="sr">All the flavour, already in</h2>
              <p className="sr">
                Everything is slowly roasted, freshly ground and blended into one rich paste.
              </p>
            </section>
            <section id="s-gravy">
              <h2 className="sr">Cut it. Pour it. Sorted.</h2>
              <p className="sr">
                The paste pours straight from the pouch into the pan.
              </p>
            </section>
            <section id="s-cook">
              <h2 className="sr">Let it bubble</h2>
              <p className="sr">
                Turn the flame knob and stir with the ladle inside the kadai.
              </p>
            </section>
            <section id="s-dish">
              <h2 className="sr">Restaurant, at home</h2>
              <p className="sr">
                Pull away the muslin cloth to reveal the finished dish.
              </p>
            </section>
            <section id="s-specs">
              <h2 className="sr">Made with care</h2>
              <p className="sr">
                Pack sizes, shelf life, certifications and supply capabilities.
              </p>
            </section>
            <section id="s-collection">
              <h2 className="sr">The collection</h2>
              <p className="sr">
                Browse the range, customise a pack and add it to your bag.
              </p>
            </section>
          </main>
        </div>

        <SiteMenu open={navOpen} onClose={closeMenu} />

        {/* ============ Below the scenes ============ */}
        <section className="after-scenes relative z-[3] page-warm border-t border-[#ecdfc9]" aria-labelledby="home-story">
          <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-20 md:py-28 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <img {...dish("chettinadu")} alt="A bowl of Chettinadu gravy" loading="lazy" className="dish w-full max-w-[520px] mx-auto" />
            <div>
              <p className="lab-eyebrow mb-4">Our story</p>
              <h2 id="home-story" className="font-display text-5xl md:text-6xl tracking-[-0.03em] leading-[0.98]">
                It started in{" "}
                <em className="italic" style={{ color: "var(--flav)" }}>a mother&apos;s kitchen.</em>
              </h2>
              <p className="mt-6 text-[17px] text-[#553f35] leading-relaxed max-w-xl">
                {BRAND.matriarch} cooked for her family in Aaroor, a village in Thiruvarur, Tamil Nadu. Her son,{" "}
                {BRAND.founder}, turned those recipes into sauces that anyone can cook with. Open a pouch, add your
                vegetables, meat or fish, and dinner tastes like someone spent all day on it.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/#showcase" className="lab-pill dark big">
                  <Play className="w-4 h-4" fill="currentColor" /> Watch our story
                </Link>
                <Link to="/about" className="lab-pill big">Read more about us</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="after-scenes relative z-[3] bg-[#fffcf6] px-6 md:px-10 pb-20 md:pb-28" aria-labelledby="home-range">
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <h2 id="home-range" className="font-display text-5xl md:text-6xl tracking-[-0.03em] leading-[0.98]">
                What are you{" "}
                <em className="italic" style={{ color: "var(--flav)" }}>craving?</em>
              </h2>
              <Link to="/products" className="lab-pill big self-start md:self-auto">
                See all {FLAVOURS.length} sauces <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="craving">
              {CATS.map(([key, label]) => (
                <Link key={key} to={familyPath(key)} className="crave">
                  <img {...dish(CAT_DISH[key])} alt="" loading="lazy" />
                  <b>{label}</b>
                  <span>{FLAVOURS.filter((f) => f.cat === key).length} sauces</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section
          id="trusted-certified"
          className="relative z-[3] bg-white border-t border-[#ecdfc9] py-20 md:py-28 px-6 md:px-10"
          aria-labelledby="trusted-heading"
        >
          <div className="max-w-[1320px] mx-auto space-y-14">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div>
                <p className="lab-eyebrow mb-3">Food you can trust</p>
                <h2
                  id="trusted-heading"
                  className="font-display text-5xl sm:text-6xl md:text-7xl text-[#24120d] tracking-[-0.03em] leading-[0.94]"
                >
                  Trusted &amp;{" "}
                  <em className="italic" style={{ color: "var(--flav)" }}>
                    certified.
                  </em>
                </h2>
              </div>
              <p className="max-w-md text-[15px] text-[#553f35] leading-relaxed">
                Made and exported by {BRAND.legalEntity} in Chennai, with every food safety, spice board and customs
                paper in place for India and the UK.
              </p>
            </div>

            {/* Certificates */}
            <CertificationMarquee variant="grid" />

            {/* Continuous Ribbon Marquee */}
            <div className="border-y border-[#ecdfc9] py-2">
              <CertificationMarquee variant="marquee" />
            </div>

            {/* Legal Registration & Directory Navigation Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              <div className="lg:col-span-7 rounded-2xl border border-[#ecdfc9] bg-[#faf1e1] p-6 md:p-8 grid sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-[13px] text-[#7f6a5c]">
                    Our food licence
                  </p>
                  <p className="font-display text-3xl text-[#24120d] mt-1">
                    {BRAND.fssaiDisplay}
                  </p>
                  <p className="text-xs text-[#553f35] mt-2 leading-relaxed">
                    {BRAND.indiaAddress.full}
                  </p>
                </div>
                <div>
                  <p className="text-[13px] text-[#7f6a5c]">
                    Our UK importer
                  </p>
                  <p className="font-display text-3xl text-[#24120d] mt-1">
                    {BRAND.ukImporter.phone}
                  </p>
                  <p className="text-xs text-[#553f35] mt-2 leading-relaxed">
                    {BRAND.ukImporter.entity} · {BRAND.ukImporter.contact} · {BRAND.ukImporter.address}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-[#ecdfc9] bg-white p-6 md:p-8 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[13px] text-[#7f6a5c]">
                    For your kitchen or shop
                  </p>
                  <h3 className="font-display text-3xl text-[#24120d] mt-1">
                    All {FLAVOURS.length} sauces, in {CATS.length} families
                  </h3>
                  <p className="text-sm text-[#553f35] mt-2">
                    See every sauce, ask about bulk orders, export and your own label, or print our brochure.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to="/products" className="lab-pill dark">
                    <span>See all sauces</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link to="/export" className="lab-pill">
                    <span>Export &amp; Bulk</span>
                  </Link>
                  <Link to="/brochure" className="lab-pill">
                    <span>Brochure</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="after-scenes relative z-[3] page-warm border-t border-[#ecdfc9] px-6 md:px-10 py-20 md:py-28" aria-labelledby="faq">
          <div className="max-w-[1320px] mx-auto grid lg:grid-cols-[1fr_1.7fr] gap-10">
            <h2 id="faq" className="font-display text-5xl md:text-6xl tracking-[-0.03em] leading-[0.98]">
              Good{" "}
              <em className="italic" style={{ color: "var(--flav)" }}>questions.</em>
            </h2>
            <div className="border-b border-[#ecdfc9]">
              {FAQS.map(([q, a]) => (
                <details key={q} className="faq border-t border-[#ecdfc9]">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Index;
