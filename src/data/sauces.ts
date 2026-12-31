/** The words on each sauce page and each family page. */
import { FLAVOURS, type CategoryKey, type FlavourItem } from "@/data/products";

interface SauceText {
  /** What the dish is and how to enjoy it. */
  about: string;
  /** Serving ideas. */
  serve: string;
}

export const SAUCES: Record<string, SauceText> = {
  "wedding-biryani": { about: "This is the biryani that fills the big copper pots at South Indian weddings: fragrant, generous and made to please a crowd. Our Wedding Biryani sauce brings that celebration to an ordinary Sunday.", serve: "Serve it with onion raita, a boiled egg and brinjal gravy, just as it comes on a banana leaf." },
  "dindugal-biryani": { about: "Dindigul, in Tamil Nadu, is known for a biryani with a sharper, more peppery bite, traditionally cooked with small-grained seeraga samba rice. Our Dindugal Biryani sauce gives you that lively southern taste.", serve: "Try it with seeraga samba rice and mutton, with a cool raita beside it." },
  "kongu-biryani": { about: "The Kongu region around Coimbatore and Erode likes its biryani gentle and homely, letting the rice and meat speak. This is a mild one that children enjoy too.", serve: "Lovely with chicken or vegetables, plain curd and a wedge of lime." },
  "dhonna-biryani": { about: "Dhonna biryani is a Bengaluru favourite, named after the cup of dried leaves it is served in. It is known for its fresh, herby character and short-grained rice.", serve: "Serve it hot in bowls with raita and a simple chicken fry." },
  "nellore-biryani": { about: "Nellore, on the Andhra coast, does not do shy food. This biryani sauce is bold and spicy, for people who like their rice with real heat.", serve: "Cook it with chicken, prawns or mutton, and keep plenty of cool curd on the table." },
  biryani: { about: "Hyderabadi dum biryani is the royal one: rice and meat layered in a pot, sealed, and finished slowly in their own steam. Our Hyderabad Biryani sauce does the careful spicing for you.", serve: "Layer it with long-grain basmati, then serve with mirchi ka salan or raita." },
  kulambu: { about: "Vatha kulambu is one of Tamil Nadu's great comfort dishes, a dark, tangy tamarind gravy with a deep, slow-cooked taste. It is even better the next day.", serve: "Pour it over hot rice with a spoon of sesame oil, and crunch an appalam on the side." },
  "kara-kulambu": { about: "Kara means spicy, and this kulambu lives up to its name. It is a rich, hot and tangy South Indian gravy that turns a few vegetables into a proper meal.", serve: "Add brinjal, drumstick or small onions, and eat it with steamed rice." },
  "meen-kulambu": { about: "Meen kulambu is the fish curry of the Tamil coast, tangy, spicy and made for scooping up with rice. All you need to bring is the fish.", serve: "Simmer it gently with firm fish, and serve with plain rice or soft idlis." },
  "lemon-rice": { about: "Bright, tangy lemon rice is what South Indian families pack for train journeys and school lunches. Mix this into cooked rice and it is ready in minutes.", serve: "Good with potato fry, appalam or pickle, warm or at room temperature." },
  puliyodharai: { about: "Puliyodharai is the tamarind rice given at temples across Tamil Nadu, tangy and full of flavour. This mix gives you that temple taste at home.", serve: "Stir it through cooled rice and leave it to rest for a little while. It travels very well." },
  "tomato-rice": { about: "Tomato rice is the quick supper every South Indian home knows by heart: tangy, gently spiced and bright red. Just add rice.", serve: "Serve with onion raita and chips, or a fried egg on top." },
  "curry-leaves-rice": { about: "Karuveppilai sadam, or curry leaf rice, is fragrant, green and wonderfully simple. A lovely way to turn plain rice into something special.", serve: "Eat it with curd, appalam or a dry vegetable fry." },
  "paste-65": { about: "Chicken 65 was born in Chennai and is now loved all over India: crisp, red and impossible to stop eating. This paste gives you the coating in one step.", serve: "Coat chicken, paneer, gobi or mushroom, fry until crisp, and serve with onion rings and lemon." },
  "sambar-paste": { about: "Sambar is part of nearly every South Indian meal, from breakfast idlis to Sunday lunch. This paste gives your dal and vegetables that familiar, homely taste.", serve: "Simmer with cooked toor dal and vegetables, and pour over idli, dosa, vada or rice." },
  "fish-fry-paste": { about: "Crisp at the edges and full of masala, a good fish fry needs a good paste. Rub it on, let it rest, and into the pan it goes.", serve: "Use it on any firm fish or prawns, and finish with lemon and sliced onion." },
  "tangari-kebab": { about: "Tangari kebab is all about the chicken leg: marinated deeply, then roasted until smoky and charred at the edges. This marinade brings the tandoor taste home.", serve: "Slash the drumsticks, coat well, then grill or bake. Serve with mint chutney." },
  "badam-kebab": { about: "Badam means almond. This is a rich, nutty and gentle kebab paste for days when you want something a little royal and not too spicy.", serve: "Perfect with boneless chicken or paneer, a soft naan and sliced onions." },
  "hariyali-kebab": { about: "Hariyali means greenery, and this minty green marinade is as fresh as it sounds. It keeps chicken and paneer juicy while they grill.", serve: "Grill it on skewers with peppers and onion, and squeeze lemon over the top." },
  "chicken-kebab": { about: "A classic chicken kebab, well spiced, golden and just hot enough. This is the one to keep ready for barbecues and hungry guests.", serve: "Grill, bake or pan-fry, then wrap in a roti with onions and chutney." },
  "tandoori-chicken": { about: "Tandoori chicken gets its name from the tandoor, the clay oven it is roasted in. This smoky marinade gives you that famous red, charred chicken from your own oven or grill.", serve: "Serve with lemon, onion rings, mint chutney and hot naan." },
  chettinadu: { about: "Chettinad cooking, from the heart of Tamil Nadu, is known for its bold, freshly ground spices. Our Chettinadu Gravy is dark, fiery and full of character, and it is one we are very proud of.", serve: "Cook it with chicken, mutton or mushroom, and serve with parotta, dosa or rice." },
  "south-indian-gravy": { about: "This is the everyday curry of South Indian homes: warm, balanced and good with almost anything. If you are not sure where to start, start here.", serve: "Use it with vegetables, egg or chicken, beside chapati, idiyappam or rice." },
  "pepper-gravy": { about: "Black pepper was the heat of Indian cooking long before chillies arrived. This gravy celebrates it: bold, warming and perfect for a rainy day.", serve: "Wonderful with chicken, mutton or egg, and a flaky parotta." },
  "makkhani-gravy": { about: "Makkhani means buttery, and this is the silky, gently spiced gravy behind butter chicken and paneer makhani. Everyone at the table will like this one.", serve: "Add grilled chicken or paneer, finish with a spoon of cream, and tear into a hot naan." },
  "base-gravy": { about: "Every restaurant kitchen has a base gravy ready, because so many curries begin with it. Keep a pouch at home and you can cook whatever you fancy.", serve: "Add your own touches, vegetables, paneer, egg or meat, and make it yours." },
  kadai: { about: "Named after the heavy iron pan it is cooked in, kadai gravy brings bell pepper and onion together in a smoky, chunky curry.", serve: "Toss with paneer or chicken and extra peppers, and serve with butter naan." },
  "green-gravy": { about: "A fresh, herby green curry that is light, mild and full of flavour. A lovely change from the usual red gravies.", serve: "Try it with chicken, paneer, potatoes or peas, with rice or roti." },
  "vindaloo-gravy": { about: "Vindaloo comes from Goa, where Portuguese sailors and local cooks met in the kitchen. It is tangy, hot and loved around the world.", serve: "Traditional with pork, and just as good with chicken, lamb or potato. Serve with plain rice." },
  "immunity-gravy": { about: "A warm, golden gravy made with turmeric and spice, in the style of the comforting food Indian grandmothers cook when the weather turns.", serve: "Good with vegetables, chicken or lentils, and a bowl of soft rice." },
  "schezwan-sauce": { about: "Schezwan sauce is the fiery heart of Indo-Chinese street food. Ours has the tingle of Sichuan peppercorn and plenty of heat.", serve: "Toss with fried rice, noodles, paneer or chicken over a high flame." },
  "manchurian-sauce": { about: "Manchurian was invented in India, and we have loved it ever since: crisp bites in a glossy, sweet and tangy sauce.", serve: "Use it with gobi, vegetable balls or chicken, beside fried rice or noodles." },
  "chilli-chicken-sauce": { about: "The Indo-Chinese dish everyone orders first. This sauce gives you restaurant-style chilli chicken, hot, glossy and ready in minutes.", serve: "Toss with fried chicken or paneer, peppers and onion, then finish with spring onion." },
  "hot-garlic-sauce": { about: "Bold garlic, plenty of chilli and a glossy finish. This Indo-Chinese sauce makes a quick stir-fry taste like a night out.", serve: "Good with prawns, chicken, vegetables or noodles, cooked on high heat." },
};

export const FAMILIES: Record<CategoryKey, { slug: string; title: string; accent: string; seo: string; intro: string }> = {
  biryani: { slug: "biryani-sauces", title: "Biryani", accent: "sauces.", seo: "Biryani Sauces and Bases", intro: "Six biryanis (or biriyanis, as we say at home) from six places, each with its own character. Add the sauce to your meat or vegetables, then the soaked rice and water, and cook on a low flame." },
  kulambu: { slug: "kulambu", title: "Tamil", accent: "kulambu.", seo: "Vatha, Kara and Meen Kulambu", intro: "Tangy, slow-cooked gravies from Tamil homes, made for a plate of hot rice. Add vegetables or fish, and boil for 15 minutes." },
  rice: { slug: "rice-mixes", title: "South Indian", accent: "rice mixes.", seo: "South Indian Rice Mixes", intro: "Lemon, tamarind, tomato and curry leaf rice, ready in minutes. Cook your rice, let it cool, and stir one of these through." },
  paste: { slug: "cooking-pastes", title: "Cooking", accent: "pastes.", seo: "65, Sambar and Fish Fry Pastes", intro: "For crisp chicken 65, golden fish fry and proper sambar. The masala is already ground, so there is nothing to measure." },
  kebab: { slug: "kebab-tandoori-marinades", title: "Kebab and tandoori", accent: "marinades.", seo: "Kebab and Tandoori Marinades", intro: "Coat, rest, then grill, bake or roast until charred. Smoky, creamy or minty, there is one for every barbecue." },
  gravy: { slug: "curry-gravies", title: "Curry", accent: "gravies.", seo: "Ready-to-Cook Indian Curry Gravies", intro: "From fiery Chettinadu to buttery Makkhani. Take 2 kg of chicken, vegetables or paneer, add a 1 kg pouch, and cook for 15 minutes." },
  chinese: { slug: "indo-chinese-sauces", title: "Indo-Chinese", accent: "sauces.", seo: "Schezwan and Indo-Chinese Sauces", intro: "The food of Indian street stalls and Saturday nights. High flame, quick toss, and it is on the table." },
};

export const sauceSlug = (f: FlavourItem) => f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const saucePath = (f: FlavourItem) => `/products/${sauceSlug(f)}`;
export const familyPath = (c: CategoryKey) => `/products/${FAMILIES[c].slug}`;
export const sauceBySlug = (slug?: string) => FLAVOURS.find((f) => sauceSlug(f) === slug);
export const familyBySlug = (slug?: string) => (Object.keys(FAMILIES) as CategoryKey[]).find((c) => FAMILIES[c].slug === slug);

/** What goes in the pot, matching the cooking steps printed on the pack. */
export const NEEDS: Record<CategoryKey, string[]> = {
  gravy: ["2 kg chicken, vegetables or paneer", "Chopped coriander, to finish"],
  kulambu: ["2 kg vegetables or fish", "Steamed rice, to serve"],
  biryani: ["Chicken, mutton or vegetables", "Soaked basmati rice", "Water", "Fresh mint, to finish"],
  rice: ["Cooked rice, cooled"],
  paste: ["Chicken, fish or paneer"],
  kebab: ["Chicken, paneer or vegetables"],
  chinese: ["Chicken, vegetables or paneer", "Spring onion, to finish"],
};

export const FAQS: [string, string][] = [
  ["What is Aaroor Granmaas?", "Aaroor Granmaas is a range of 34 ready-to-cook Indian sauces: biryani bases, curry gravies, kulambu, pastes, kebab marinades, rice mixes and Indo-Chinese sauces. It is a brand of The Culinarian Hospitality, and our recipes come from Mrs Anjammal's kitchen in Aaroor, Tamil Nadu."],
  ["How do I cook with the sauces?", "For most gravies, put 2 kg of chicken, vegetables or paneer in a pan, add a 1 kg pouch, and cook for 15 minutes. Garnish and serve. Every sauce has its own steps on its page and on the back of the pouch."],
  ["How many people does one pouch serve?", "A 1 kg pouch makes about 20 plates. We also pack 5 kg for restaurants, hotels and caterers."],
  ["Do the sauces contain preservatives?", "No. We add no artificial preservatives, colours or flavours."],
  ["How long do they keep?", "18 months at room temperature, unopened. You do not need a fridge."],
  ["Where are you based?", "Our company is in Chennai, Tamil Nadu, India. The brand began in Aaroor village, in the Thiruvarur district of Tamil Nadu."],
  ["Do you supply in bulk and export?", "Yes. We supply restaurants, cloud kitchens, hotels, caterers and shops, from 100 units an order, and we export worldwide with FSSAI and Spices Board registration. In the UK we have our own importer. We can also make sauces under your own label."],
];
