import dishHeights from "./dish-heights.json";
import logoArt from "@/assets/logo-pack.webp";

export type TemplateKey = "chettinadu" | "kadai" | "biryani" | "kulambu";
export type CategoryKey = "biryani" | "kulambu" | "rice" | "paste" | "kebab" | "gravy" | "chinese";

export interface FlavourItem {
  id: string;
  art: string;
  tpl: TemplateKey;
  name: string;
  sub: string;
  tag: string;
  cat: CategoryKey;
  color: string;
  gravy: string;
  paste: string;
  cream: number;
  heat: number;
  /** Price of a 1 kg pouch in US dollars. 0 for now: set the real price on each product below. */
  price: number;
  dish: "rice" | "gravy";
  rice?: string;
}

export const LOGO_ART = logoArt;

/** Pack label per product id, rendered by scripts/build-labels.mjs. */
export const LABEL_ART: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/labels/*.webp", { eager: true, import: "default" }) as Record<string, string>).map(
    ([file, url]) => [file.split("/").pop()!.replace(".webp", ""), url]
  )
);

/** The same labels, small, for cards and lists. Made by scripts/seo-images.mjs. */
export const LABEL_ART_SMALL: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/labels-small/*.webp", { eager: true, import: "default" }) as Record<string, string>).map(
    ([file, url]) => [file.split("/").pop()!.replace(".webp", ""), url]
  )
);

/** Dish picture per product id, made by scripts/web-dishes.mjs. */
export const DISH_ART: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/dishes/*.webp", { eager: true, import: "default" }) as Record<string, string>).map(
    ([file, url]) => [file.split("/").pop()!.replace(".webp", ""), url]
  )
);

/** Picture and size of a dish, for an <img>. */
export const dish = (id: string) => ({ src: DISH_ART[id], width: 460, height: (dishHeights as Record<string, number>)[id] });

export const FLAVOURS: FlavourItem[] = [
  { id: "wedding-biryani", art: "wedding-biryani", tpl: "biryani", name: "Wedding Biryani", sub: "Grand wedding-style biriyani sauce", tag: "Bestseller", cat: "biryani", color: "#4A1236", gravy: "#9C6B18", paste: "#6F4C0F", cream: 0, heat: 3, price: 0, dish: "rice" },
  { id: "dindugal-biryani", art: "dindugal-biryani", tpl: "biryani", name: "Dindugal Biryani", sub: "Famous Dindugal-style biriyani blend", tag: "Spicy", cat: "biryani", color: "#7A2C0C", gravy: "#894016", paste: "#622C0D", cream: 0, heat: 4, price: 0, dish: "rice" },
  { id: "kongu-biryani", art: "kongu-biryani", tpl: "biryani", name: "Kongu Biryani", sub: "Kongu region traditional biriyani base", tag: "Mild", cat: "biryani", color: "#0E4A47", gravy: "#A07819", paste: "#735510", cream: 0, heat: 2, price: 0, dish: "rice" },
  { id: "dhonna-biryani", art: "dhonna-biryani", tpl: "biryani", name: "Dhonna Biryani", sub: "Authentic dhonna-style biriyani sauce", tag: "Bestseller", cat: "biryani", color: "#1E2D66", gravy: "#915417", paste: "#683B0E", cream: 0, heat: 3, price: 0, dish: "rice" },
  { id: "nellore-biryani", art: "nellore-biryani", tpl: "biryani", name: "Nellore Biryani", sub: "Andhra Nellore-style spicy biriyani", tag: "Spicy", cat: "biryani", color: "#2A2A2A", gravy: "#912F17", paste: "#68200E", cream: 0, heat: 4, price: 0, dish: "rice" },
  { id: "biryani", art: "biryani", tpl: "biryani", name: "Hyderabad Biryani", sub: "Royal Hyderabadi dum biriyani base", tag: "Bestseller", cat: "biryani", color: "#8E1414", gravy: "#A8421A", paste: "#7C2A0D", cream: 0, heat: 3, price: 0, dish: "rice" },
  { id: "kulambu", art: "kulambu", tpl: "kulambu", name: "Vatha Kulambu", sub: "Tangy tamarind-based traditional kulambu", tag: "Spicy", cat: "kulambu", color: "#4A4A18", gravy: "#62290E", paste: "#43190A", cream: 0, heat: 3, price: 0, dish: "gravy" },
  { id: "kara-kulambu", art: "kara-kulambu", tpl: "kulambu", name: "Kara Kulambu", sub: "Rich and spicy South Indian kara kulambu", tag: "Spicy", cat: "kulambu", color: "#6E1F10", gravy: "#A02B19", paste: "#731D10", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "meen-kulambu", art: "meen-kulambu", tpl: "kulambu", name: "Meen Kulambu", sub: "Authentic fish curry kulambu base", tag: "Spicy", cat: "kulambu", color: "#0F4352", gravy: "#B7461D", paste: "#893213", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "lemon-rice", art: "lemon-rice", tpl: "biryani", name: "Lemon Rice Mix", sub: "Instant lemon rice seasoning mix", tag: "Mild", cat: "rice", color: "#7D6608", gravy: "#A8901A", paste: "#786710", cream: 0, heat: 2, price: 0, dish: "rice", rice: "#F6D53A" },
  { id: "puliyodharai", art: "puliyodharai", tpl: "biryani", name: "Puliyodharai Mix", sub: "Temple-style tamarind rice mix", tag: "Mild", cat: "rice", color: "#4B2612", gravy: "#723812", paste: "#52270B", cream: 0, heat: 2, price: 0, dish: "rice", rice: "#B9844E" },
  { id: "tomato-rice", art: "tomato-rice", tpl: "biryani", name: "Tomato Rice Mix", sub: "Tangy tomato rice ready mix", tag: "Mild", cat: "rice", color: "#9C2A16", gravy: "#992D18", paste: "#6D1F0F", cream: 0, heat: 2, price: 0, dish: "rice", rice: "#EE7A45" },
  { id: "curry-leaves-rice", art: "curry-leaves-rice", tpl: "biryani", name: "Curry Leaves Mix", sub: "Fragrant curry leaves rice mix", tag: "Mild", cat: "rice", color: "#2D4A19", gravy: "#598916", paste: "#3F620D", cream: 0, heat: 2, price: 0, dish: "rice", rice: "#B8C47A" },
  { id: "paste-65", art: "paste-65", tpl: "chettinadu", name: "65 Paste", sub: "Crispy 65-style fry paste", tag: "Spicy", cat: "paste", color: "#A3201A", gravy: "#AB291B", paste: "#7A1B11", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "sambar-paste", art: "sambar-paste", tpl: "kadai", name: "Sambar Paste", sub: "Authentic South Indian sambar paste", tag: "Mild", cat: "paste", color: "#8A4A0A", gravy: "#AF6A1C", paste: "#7E4B11", cream: 0, heat: 2, price: 0, dish: "gravy" },
  { id: "fish-fry-paste", art: "fish-fry-paste", tpl: "chettinadu", name: "Fish Fry Paste", sub: "Crispy fish fry masala paste", tag: "Spicy", cat: "paste", color: "#0B3B5C", gravy: "#AB3D1B", paste: "#7A2911", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "tangari-kebab", art: "tangari-kebab", tpl: "chettinadu", name: "Tangari Kebab", sub: "Smoky tangari-style kebab marinade", tag: "Spicy", cat: "kebab", color: "#5A1E0E", gravy: "#822A14", paste: "#5D1D0D", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "badam-kebab", art: "badam-kebab", tpl: "chettinadu", name: "Badam Kebab", sub: "Rich almond-infused kebab paste", tag: "Mild", cat: "kebab", color: "#7A5A22", gravy: "#B7791D", paste: "#8C5C13", cream: 0.3, heat: 2, price: 0, dish: "gravy" },
  { id: "hariyali-kebab", art: "hariyali-kebab", tpl: "chettinadu", name: "Hariyali Kebab", sub: "Minty green hariyali kebab marinade", tag: "Mild", cat: "kebab", color: "#1F4D2B", gravy: "#5D9918", paste: "#416D0F", cream: 0, heat: 2, price: 0, dish: "gravy" },
  { id: "chicken-kebab", art: "chicken-kebab", tpl: "chettinadu", name: "Chicken Kebab", sub: "Classic chicken kebab spice blend", tag: "Bestseller", cat: "kebab", color: "#8C3A0E", gravy: "#AB4B1B", paste: "#7A3411", cream: 0, heat: 3, price: 0, dish: "gravy" },
  { id: "tandoori-chicken", art: "tandoori-chicken", tpl: "chettinadu", name: "Tandoori Chicken Paste", sub: "Smoky clay-oven tandoori marinade", tag: "Bestseller", cat: "kebab", color: "#B0261C", gravy: "#A5231A", paste: "#761710", cream: 0, heat: 3, price: 0, dish: "gravy" },
  { id: "chettinadu", art: "chettinadu", tpl: "chettinadu", name: "Chettinadu Gravy", sub: "Fiery Chettinad-style masala gravy", tag: "Spicy", cat: "gravy", color: "#5C0B1A", gravy: "#94340F", paste: "#6E200A", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "south-indian-gravy", art: "south-indian-gravy", tpl: "chettinadu", name: "South Indian Gravy", sub: "Traditional South Indian curry base", tag: "Bestseller", cat: "gravy", color: "#6B3A12", gravy: "#A04F19", paste: "#733710", cream: 0, heat: 3, price: 0, dish: "gravy" },
  { id: "pepper-gravy", art: "pepper-gravy", tpl: "chettinadu", name: "Pepper Gravy", sub: "Bold black pepper curry gravy", tag: "Spicy", cat: "gravy", color: "#1E1E1C", gravy: "#6E3911", paste: "#4E280B", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "makkhani-gravy", art: "makkhani-gravy", tpl: "kadai", name: "Makkhani Gravy", sub: "Silky, rich buttery makhani base", tag: "Bestseller", cat: "gravy", color: "#B5531A", gravy: "#B74B1D", paste: "#893613", cream: 0.3, heat: 3, price: 0, dish: "gravy" },
  { id: "base-gravy", art: "base-gravy", tpl: "kadai", name: "Base Gravy", sub: "Versatile all-purpose curry base", tag: "Mild", cat: "gravy", color: "#7A4A2A", gravy: "#A03919", paste: "#732710", cream: 0, heat: 2, price: 0, dish: "gravy" },
  { id: "kadai", art: "kadai", tpl: "kadai", name: "Kadai Gravy", sub: "Smoky bell pepper and onion kadai gravy", tag: "Mild", cat: "gravy", color: "#17392B", gravy: "#A03C14", paste: "#73270B", cream: 0.2, heat: 3, price: 0, dish: "gravy" },
  { id: "green-gravy", art: "green-gravy", tpl: "kadai", name: "Green Gravy", sub: "Fresh herb-based green curry gravy", tag: "Mild", cat: "gravy", color: "#3E5A12", gravy: "#689117", paste: "#4A680E", cream: 0, heat: 2, price: 0, dish: "gravy" },
  { id: "vindaloo-gravy", art: "vindaloo-gravy", tpl: "kadai", name: "Vindaloo Gravy", sub: "Tangy and spicy Goan vindaloo base", tag: "Spicy", cat: "gravy", color: "#7E0F23", gravy: "#911B17", paste: "#68110E", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "immunity-gravy", art: "immunity-gravy", tpl: "kadai", name: "Immunity Gravy", sub: "Turmeric and spice immunity-boost gravy", tag: "Mild", cat: "gravy", color: "#9A7410", gravy: "#B7841D", paste: "#835D12", cream: 0, heat: 2, price: 0, dish: "gravy" },
  { id: "schezwan-sauce", art: "schezwan-sauce", tpl: "chettinadu", name: "Schezwan Sauce", sub: "Fiery Schezwan with Sichuan peppercorn", tag: "Spicy", cat: "chinese", color: "#B01E1E", gravy: "#991C18", paste: "#6D120F", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "manchurian-sauce", art: "manchurian-sauce", tpl: "chettinadu", name: "Manchurian Sauce", sub: "Sweet-tangy Manchurian coating sauce", tag: "Mild", cat: "chinese", color: "#3B2316", gravy: "#6B2F11", paste: "#4C200A", cream: 0, heat: 2, price: 0, dish: "gravy" },
  { id: "chilli-chicken-sauce", art: "chilli-chicken-sauce", tpl: "chettinadu", name: "Chilli Chicken Sauce", sub: "Indo-Chinese restaurant-style sauce", tag: "Spicy", cat: "chinese", color: "#6A0E0E", gravy: "#822314", paste: "#5D170D", cream: 0, heat: 4, price: 0, dish: "gravy" },
  { id: "hot-garlic-sauce", art: "hot-garlic-sauce", tpl: "chettinadu", name: "Hot Garlic Sauce", sub: "Bold garlic-chilli Indo-Chinese sauce", tag: "Spicy", cat: "chinese", color: "#5A3A6A", gravy: "#912317", paste: "#68170E", cream: 0, heat: 4, price: 0, dish: "gravy" },
];

export const CATS: [CategoryKey, string][] = [
  ["biryani", "Biryani"],
  ["kulambu", "Kulambu"],
  ["rice", "Rice mixes"],
  ["paste", "Pastes"],
  ["kebab", "Kebabs"],
  ["gravy", "Gravies"],
  ["chinese", "Indo-Chinese"],
];

export const START_INDEX = FLAVOURS.findIndex((f) => f.id === "chettinadu");

export const SIZES = [
  { g: 1000, label: "1 kg", mult: 1, scale: 1, serves: 20 },
  { g: 5000, label: "5 kg", mult: 4.6, scale: 1.14, serves: 100 },
] as const;

export const FINISHES = ["Matte", "Gloss", "Metallic"] as const;
export const HEATS = ["Mild", "Gentle", "Medium", "Hot", "Fiery"] as const;

export const LABELS: Record<
  string,
  {
    ingredients: string;
    nutrition: [string, string][];
    mfg: string;
    batch: string;
  }
> = {
  chettinadu: {
    ingredients:
      "Onion, Tomato, Vegetable Oil, Coconut Paste, Cumin, Curry Leaf, Fennel, Pepper, Garlic, Ginger, Coconut Oil, Turmeric, **Ghee (Milk)**, Coriander, Salt, Chilli, Cardamom, Cinnamon, Clove, Star Anise, Kal Pasi, Bay Leaf.",
    nutrition: [
      ["Energy (By Calculation)", "197 kcal"],
      ["Carbohydrates (By difference)", "17.1 g"],
      ["Total Fat", "13.0 g"],
      ["Saturated Fat (SF)", "4.78 g"],
      ["Trans Fatty Acid (TF)", "BLQ(LOQ:0.1)"],
      ["Cholesterol", "BLQ(LOQ:10.0)"],
      ["Protein (N x 6.25)", "2.93 g"],
      ["Dietary fibre", "4.22 g"],
      ["Added Sugars", "BLQ(LOQ:2.0)"],
      ["Sodium as Na", "890 mg"],
      ["Calcium as Ca", "75.2 mg"],
      ["Iron as Fe", "2.02 mg"],
    ],
    mfg: "19.04.2026",
    batch: "LGM19042601",
  },
};

export const PREP: Record<CategoryKey, (name: string) => [string][]> = {
  gravy: (n) => [
    ["Take 2 kgs of chicken / vegetables / paneer in a pan"],
    [`Add 1 kg of ${n} and mix well`],
    ["Cook and boil for 15 minutes"],
    ["Garnish with chopped coriander."],
  ],
  kulambu: (n) => [
    ["Take 2 kgs of vegetables / fish in a pan"],
    [`Add 1 kg of ${n} and mix well`],
    ["Cook and boil for 15 minutes"],
    ["Serve hot with steamed rice."],
  ],
  biryani: (n) => [
    ["Cook chicken / mutton / vegetables in a pan"],
    [`Add ${n} and mix well`],
    ["Add soaked basmati rice and water, then cover"],
    ["Cook on low heat (dum) and garnish with mint."],
  ],
  rice: (n) => [
    ["Cook rice and let it cool"],
    [`Heat ${n} in a pan`],
    ["Add the rice and mix gently"],
    ["Garnish and serve."],
  ],
  paste: (n) => [
    ["Clean and cut chicken / fish / paneer"],
    [`Coat well with ${n}`],
    ["Rest so the masala sets"],
    ["Fry, grill or bake until cooked."],
  ],
  kebab: (n) => [
    ["Clean and cut chicken / paneer / vegetables"],
    [`Coat well with ${n}`],
    ["Rest so the marinade sets"],
    ["Grill, bake or roast until charred."],
  ],
  chinese: (n) => [
    ["Fry or saute chicken / vegetables / paneer"],
    [`Add ${n} and toss well`],
    ["Cook on high heat until glossy"],
    ["Garnish with spring onion."],
  ],
};

export const USAGE: Record<CategoryKey, string> = {
  gravy: "Can be cooked with vegetable or meat",
  kulambu: "Can be cooked with vegetable or fish",
  biryani: "Can be cooked with vegetable or meat",
  rice: "Mix with cooked rice",
  paste: "Can be used with meat, fish or paneer",
  kebab: "Can be used with meat, paneer or vegetables",
  chinese: "Can be cooked with vegetable or meat",
};

export const SCENES = [
  { key: "hero", name: "Welcome", lines: ["Tradition.", "Perfected."], cap: "Ready-to-cook sauces from Mrs Anjammal's kitchen in Aaroor, Tamil Nadu. Drag the pouch to turn it, or hold it to make it yours.", hint: [] },
  { key: "rotate", name: "Every side", lines: ["Every side", "has a recipe."], cap: "The name is on the front, the recipe is on the back. Give it a spin.", hint: [] },
  { key: "explode", name: "The flavour", lines: ["All the flavour.", "Already in."], cap: "Slowly roasted, freshly ground and blended into one rich paste. The hard work is done for you.", hint: [] },
  { key: "gravy", name: "Pour", lines: ["Cut it.", "Pour it.", "Sorted."], cap: "No grinding, no marinating. Just cut the corner and pour it straight into the pan.", hint: [] },
  { key: "cook", name: "Cook", lines: ["Let it", "bubble."], cap: "Turn up the flame and give it a slow stir. Soon it is thick, glossy and ready.", hint: [] },
  { key: "dish", name: "Serve", lines: ["Now,", "the best part."], alt: ["Dinner is ready,", "in 30 minutes."], altB: ["Dum biryani,", "in 30 minutes."], altR: ["Flavoured rice,", "in minutes."], cap: "Pull the cloth away and see what you made.", capAlt: "Tap the bowl for a fresh garnish. Call everyone to the table.", hint: [] },
  { key: "specs", name: "Our promise", lines: ["Made with", "care."], cap: "For family dinners, busy restaurants and stores around the world.", hint: [] },
  { key: "collection", name: "Our sauces", lines: ["Find your", "favourite."], cap: "Swipe through all our sauces. Hold a pouch to choose its size, heat and finish.", hint: [] },
] as const;

export const formatPrice = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

/** One dish picture to stand for each family. */
export const CAT_DISH: Record<CategoryKey, string> = {
  biryani: "biryani",
  gravy: "makkhani-gravy",
  kulambu: "meen-kulambu",
  paste: "fish-fry-paste",
  rice: "lemon-rice",
  kebab: "tandoori-chicken",
  chinese: "chilli-chicken-sauce",
};
