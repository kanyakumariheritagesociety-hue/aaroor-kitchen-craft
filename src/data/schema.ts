/** Structured data: tells search engines, in their own format, what each page is about. */
import { BRAND } from "@/data/brand";
import { CATS, DISH_ART, FLAVOURS, PREP, type FlavourItem } from "@/data/products";
import { FAMILIES, FAQS, NEEDS, SAUCES, familyPath, sauceSlug, saucePath } from "@/data/sauces";

export const SITE = "https://www.granmaas.org";
const ORG = `${SITE}/#organization`;
const abs = (path: string) => (path === "/" ? `${SITE}/` : SITE + path);
export const ogImage = (name: string) => `${SITE}/og/${name}.jpg`;

export const organization = {
  "@type": ["Organization", "LocalBusiness"],
  "@id": ORG,
  name: BRAND.name,
  alternateName: ["Granmaas", "Aaroor Granmaas Cooking Sauces"],
  legalName: BRAND.legalEntity,
  slogan: BRAND.tagline,
  description:
    "Maker and exporter of ready-to-cook Indian sauces in Chennai, India. FSSAI and Spices Board registered. Supplies homes, restaurants, cloud kitchens, retailers and importers.",
  url: `${SITE}/`,
  logo: `${SITE}/icon-512.png`,
  image: ogImage("home"),
  email: BRAND.emails.india,
  founder: { "@type": "Person", name: "Senthilkumar", honorificPrefix: "Chef" },
  foundingLocation: { "@type": "Place", name: BRAND.originVillage },
  address: {
    "@type": "PostalAddress",
    streetAddress: "Door No. 12/29, K.K Complex, 1st Floor, Choolaimedu High Road, Choolaimedu",
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    postalCode: "600094",
    addressCountry: "IN",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "18:00",
  },
  areaServed: ["India", "United Kingdom", "Worldwide"],
  contactPoint: [
    { "@type": "ContactPoint", contactType: "sales", email: BRAND.emails.india, areaServed: "Worldwide", availableLanguage: ["English", "Tamil", "Hindi"] },
    { "@type": "ContactPoint", contactType: "customer support", email: BRAND.emails.india, areaServed: "IN", availableLanguage: ["English", "Tamil", "Hindi"] },
    { "@type": "ContactPoint", contactType: "sales", email: BRAND.ukImporter.email, telephone: BRAND.ukImporter.phone, areaServed: "GB", availableLanguage: "English" },
  ],
  knowsAbout: ["Indian cooking sauces", "Biryani sauce", "Chettinadu gravy", "Vatha kulambu", "Tandoori marinade", "Schezwan sauce", "Private-label sauces", "Restaurant bulk supply"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Aaroor Granmaas cooking sauces",
    itemListElement: CATS.map(([c, label]) => ({ "@type": "OfferCatalog", name: label, url: abs(familyPath(c)) })),
  },
};

export const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: BRAND.name,
  alternateName: "Granmaas",
  url: `${SITE}/`,
  inLanguage: "en",
  publisher: { "@id": ORG },
};

export const crumbs = (...trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

export const sauceList = (items: FlavourItem[], name: string) => ({
  "@type": "ItemList",
  name,
  numberOfItems: items.length,
  itemListElement: items.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: abs(saucePath(f)) })),
});

export const faqPage = {
  "@type": "FAQPage",
  mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

const HALF_HOUR = ["gravy", "kulambu", "biryani"];

/** The cooking steps as a recipe, plus the product itself once it has a real price. */
export const sauceSchema = (f: FlavourItem) => {
  const url = abs(saucePath(f)),
    images = [ogImage(sauceSlug(f)), SITE + DISH_ART[f.id]];
  const recipe = {
    "@type": "Recipe",
    "@id": `${url}#recipe`,
    name: `${f.name}: how to cook it`,
    description: SAUCES[f.id].about,
    image: images,
    author: { "@id": ORG },
    recipeCuisine: f.cat === "chinese" ? "Indo-Chinese" : "Indian",
    recipeCategory: "Main course",
    keywords: `${f.name.toLowerCase()}, ${f.sub.toLowerCase()}, ready to cook`,
    ...(HALF_HOUR.includes(f.cat) && { totalTime: "PT30M", recipeYield: "20 servings" }),
    recipeIngredient: [`Aaroor Granmaas ${f.name}, 1 kg pouch`, ...NEEDS[f.cat]],
    recipeInstructions: PREP[f.cat](f.name).map(([text], i) => ({ "@type": "HowToStep", name: `Step ${i + 1}`, text })),
  };
  // A product without a price is reported as an error by Google, so it waits for one.
  if (f.price <= 0) return [recipe];
  return [
    recipe,
    {
      "@type": "Product",
      "@id": `${url}#product`,
      name: `${BRAND.name} ${f.name}`,
      description: SAUCES[f.id].about,
      sku: f.id,
      image: images,
      category: FAMILIES[f.cat].seo,
      brand: { "@type": "Brand", name: BRAND.name },
      manufacturer: { "@id": ORG },
      weight: { "@type": "QuantitativeValue", value: 1, unitCode: "KGM" },
      offers: { "@type": "Offer", url, price: f.price.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock", seller: { "@id": ORG } },
    },
  ];
};
