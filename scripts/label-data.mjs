/* Writes label-designs/labels.json (all label wording and colours) from the site's product data. Refuses to overwrite your edits. */
import fs from "node:fs";
import { build } from "esbuild";
const out = "label-designs/labels.json";
if (fs.existsSync(out) && !process.argv.includes("--force")) { console.log(out + " already exists; use --force to regenerate it."); process.exit(0); }
const b = await build({ entryPoints: ["src/data/products.ts"], bundle: true, write: false, format: "esm", loader: { ".png": "empty" }, alias: { "@": process.cwd() + "/src" }, define: { "import.meta.glob": "__glob" }, banner: { js: "const __glob = () => ({});" } });
const { FLAVOURS, PREP, USAGE } = await import("data:text/javascript;base64," + Buffer.from(b.outputFiles[0].text).toString("base64"));
// Wording of the four original packs (spelling corrected; ** marks allergens in bold).
const ORIG = {
  chettinadu: { prepare: ["Take 400 gms of chicken / vegetables / paneer in a pan", "Add 200 gms of Chettinad Gravy and mix well", "Cook and boil for 15 minutes", "Garnish with 2 tablespoons of butter"],
    usage: "Can be cooked with vegetable or meat",
    ingredients: "Onion, Tomato, Vegetable Oil, Coconut Paste, Cumin, Curry Leaf, Fennel, Pepper, Garlic, Ginger, Coconut Oil, **Cashew Nuts**, Turmeric, **Ghee (Milk)**, Coriander, Salt, Chilli, Cardamom, Cinnamon, Clove, Star Anise, Kal Pasi, Bay Leaf.",
    nutrition: [["Energy(kcal)", "175.35kcal"], ["Protein", "3.55g"], ["Total Fat", "10.71g"], ["  Saturated Fat", "1.65g"], ["Cholesterol", "00.0"], ["Carbohydrate", "16.19g"], ["  Total Sugar", "2.0g"], ["  Added Sugar", "20g"], ["Sodium", "60.00mg"]], mfgDate: "19.04.2026", batch: "LGM19042601" },
  biryani: { prepare: ["Take 400 gms of rice / chicken / vegetables in a pan", "Add 200 gms of Hyderabad Biryani mix and blend well", "Cook and steam for 15 minutes on low flame", "Garnish with fried onions and 2 tablespoons of ghee"],
    usage: "Can be cooked with vegetable or meat",
    ingredients: "Onion, **Curd (Milk)**, Oil, Garlic, Ginger, Salt, Mint leaves, Coriander leaves, Lemon juice, Green chilli, Chilli powder, Turmeric powder, Kashmiri chilli powder, Cardamom, Cinnamon, **Ghee (Milk)**, Clove, Kalpaasi, Bay leaves",
    nutrition: [["Energy(kcal)", "319 kcal"], ["Protein", "4.30g"], ["Total Fat", "28.6g"], ["  Saturated Fat", "7.38g"], ["Cholesterol", "10.0"], ["Carbohydrate", "11.1g"], ["  Total Sugar", "2.0g"], ["  Added Sugar", "20g"], ["Sodium", "1895mg"]], mfgDate: "19.04.2026", batch: "LGM17042601" },
  kadai: { title: "Kadaai Masala", prepare: ["Take 400 gms of chicken / vegetables / paneer in a pan", "Add 200 gms of Kadai Masala and mix well", "Cook and sauté for 15 minutes", "Garnish with chopped coriander and 2 tablespoons of butter"],
    usage: "Can be cooked with vegetable or meat", ingredients: "Onion, Tomato, Garlic, Turmeric, Chilli, Coriander, Oil, Salt", mfgDate: "19.04.2026", batch: "LGM17042602" },
  kulambu: { usage: "", prepare: ["Take 400 gms of vegetables in a pan", "Add 200 gms of Vathakulambu mix and stir well", "Cook and simmer for 15 minutes", "Garnish with curry leaves and 2 tablespoons of gingelly oil"],
    ingredients: "Onion, Garlic, Tomato, Oil, Chilli powder, Turmeric powder, Coriander powder, Pepper powder, Fenugreek, Asafoetida, Salt, Jaggery, Urad dhal, Gingelly oil, Curry leaves, Coconut paste, Tamarind, **Mustard**", mfgDate: "19.04.2026", batch: "LGM17042602" },
};
const rows = FLAVOURS.map((f, i) => ({
  no: i + 1, id: f.id, title: f.name, template: f.tpl, colour: ORIG[f.id] ? "original" : f.color, dish: f.tpl, netWeight: "1 KG",
  prepare: PREP[f.cat](f.name).map(([t]) => t.replace(/\.$/, "")), usage: USAGE[f.cat],
  ingredients: "[ Add the ingredients list for " + f.name + " here ]", nutrition: null, mfgDate: "DD.MM.YYYY", batch: "LGM________", ...ORIG[f.id],
}));
fs.writeFileSync(out, JSON.stringify(rows, null, 2));
console.log(rows.length + " labels written to " + out);
