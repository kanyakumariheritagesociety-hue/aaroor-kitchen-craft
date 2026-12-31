/* Small website copies of the dish cut-outs: label-designs/parts/dishes/<id>.png -> src/assets/dishes/<id>.webp */
import fs from "node:fs";
import { chromium } from "playwright-core";
const P = "label-designs/parts/dishes/", O = "src/assets/dishes/";
fs.mkdirSync(O, { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true }), p = await b.newPage();
for (const f of fs.readdirSync(P)) {
  const u = await p.evaluate(async (s) => {
    const i = new Image(); i.src = s; await i.decode();
    const t = document.createElement("canvas"); t.width = i.width; t.height = i.height; const x = t.getContext("2d"); x.drawImage(i, 0, 0);
    const a = x.getImageData(0, 0, t.width, t.height).data; let l = t.width, r = 0, u = t.height, d = 0;
    for (let y = 0; y < t.height; y += 2) for (let X = 0; X < t.width; X += 2) if (a[(y * t.width + X) * 4 + 3] > 40) { l = Math.min(l, X); r = Math.max(r, X); u = Math.min(u, y); d = Math.max(d, y); }
    const c = document.createElement("canvas"), w = 460; c.width = w; c.height = Math.round((w * (d - u)) / (r - l)); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, l, u, r - l, d - u, 0, 0, w, c.height);
    return c.toDataURL("image/webp", 0.86);
  }, "data:image/png;base64," + fs.readFileSync(P + f).toString("base64"));
  fs.writeFileSync(O + f.replace(".png", ".webp"), Buffer.from(u.split(",")[1], "base64"));
}
await b.close(); console.log("done");

/* Heights of the pictures (all are 460 wide), so pages keep their place while they load. */
const { sizes } = await import("./dish-sizes.mjs");
console.log(Object.keys(sizes).length, "sizes");
