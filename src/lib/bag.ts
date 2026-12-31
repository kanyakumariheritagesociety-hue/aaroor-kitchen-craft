import { FLAVOURS, type FlavourItem } from "@/data/products";

const KEY = "granmaas-bag-v2";

/** Adds one 1 kg pouch to the bag shown on the homepage. */
export const addToBag = (f: FlavourItem) => {
  try {
    const i = FLAVOURS.indexOf(f),
      key = `${i}-0-${f.heat}-1`;
    const bag = JSON.parse(localStorage.getItem(KEY) || "[]");
    const hit = bag.find((b: { key: string; qty: number }) => b.key === key);
    if (hit) hit.qty += 1;
    else bag.push({ key, i, size: 0, heat: f.heat, finish: 1, qty: 1 });
    localStorage.setItem(KEY, JSON.stringify(bag));
    return true;
  } catch {
    return false;
  }
};
