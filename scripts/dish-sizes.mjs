/* Reads the height of every picture in src/assets/dishes into src/data/dish-heights.json */
import fs from "node:fs";
const D = "src/assets/dishes/";
export const sizes = {};
for (const f of fs.readdirSync(D)) {
  const b = fs.readFileSync(D + f), kind = b.toString("latin1", 12, 16);
  sizes[f.replace(".webp", "")] = kind === "VP8X" ? 1 + b.readUIntLE(27, 3) : kind === "VP8L" ? 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff) : b.readUInt16LE(28) & 0x3fff;
}
fs.writeFileSync("src/data/dish-heights.json", JSON.stringify(sizes) + "\n");
