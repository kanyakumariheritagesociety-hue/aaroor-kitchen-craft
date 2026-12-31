/* Light website images: small pack pictures, logo, certificates, app icons and sharing pictures.
   Run again after changing a label, the logo or a sauce name:  node scripts/seo-images.mjs */
import fs from "node:fs";
import { chromium } from "playwright-core";
const read = (f) => `data:image/${f.endsWith("webp") ? "webp" : "png"};base64,` + fs.readFileSync(f).toString("base64");
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const size = (src, w, type, q, pad = 0, bg = "") =>
  p.evaluate(async ([src, w, type, q, pad, bg]) => {
    const i = new Image(); i.src = src; await i.decode();
    const square = !!pad || !!bg, k = square ? (w * (1 - pad)) / Math.max(i.width, i.height) : w / i.width;
    const c = document.createElement("canvas"); c.width = w; c.height = square ? w : Math.round(i.height * k);
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, w); }
    x.drawImage(i, (w - i.width * k) / 2, (c.height - i.height * k) / 2, i.width * k, i.height * k);
    return c.toDataURL(type, q).split(",")[1];
  }, [src, w, type, q, pad, bg]);
const save = (f, d) => fs.writeFileSync(f, Buffer.from(d, "base64"));
const LOGO = read("src/assets/granmaas-logo.png");

for (const d of ["src/assets/labels-small", "public/og"]) fs.mkdirSync(d, { recursive: true });
for (const f of fs.readdirSync("src/assets/labels")) save(`src/assets/labels-small/${f}`, await size(read(`src/assets/labels/${f}`), 420, "image/webp", 0.8));
save("src/assets/logo-small.webp", await size(LOGO, 240, "image/webp", 0.88));
save("src/assets/logo-pack.webp", await size(LOGO, 1024, "image/webp", 0.9));
for (const c of ["dgft", "fssai", "gst", "msme", "spices-board"]) save(`src/assets/cert-${c}.webp`, await size(read(`src/assets/cert-${c}.png`), 300, "image/webp", 0.88));
save("public/icon-48.png", await size(LOGO, 48, "image/png", 1, 0.04));
save("public/icon-192.png", await size(LOGO, 192, "image/png", 1, 0.06));
save("public/icon-512.png", await size(LOGO, 512, "image/png", 1, 0.24, "#fff6e4"));
save("public/apple-touch-icon.png", await size(LOGO, 180, "image/png", 1, 0.16, "#fff6e4"));

/* sharing pictures, 1200 x 630 */
const src = fs.readFileSync("src/data/products.ts", "utf8");
const items = [...src.matchAll(/\{ id: "([^"]+)".*?name: "([^"]+)", sub: "([^"]+)"/g)].map((m) => ({ file: m[2].toLowerCase().replace(/[^a-z0-9]+/g, "-"), id: m[1], h: m[2], s: m[3] }));
items.push({ file: "home", id: "chettinadu", h: "Tradition. Perfected.", s: "Ready-to-cook Indian sauces" });
await p.setContent(`<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Geist:wght@500&family=Instrument+Serif&display=block"><style>
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(70% 120% at 80% 40%,#8a2a20,#8a2a2000),#4a1013;color:#fdf3dd;font-family:Geist}
#l{position:absolute;left:64px;top:46px;height:118px}h1{position:absolute;left:64px;top:206px;width:540px;margin:0;font:400 92px/.98 "Instrument Serif";letter-spacing:-.02em}
#t{position:absolute;left:0;top:0}p{font:500 29px/1.35 Geist;margin:24px 0 0;color:#efd2ae;letter-spacing:0}
#k{position:absolute;left:640px;top:44px;height:542px;border-radius:8px;box-shadow:0 30px 50px #2008}#d{position:absolute;left:836px;top:288px;width:390px;filter:drop-shadow(0 24px 24px #2009)}
</style><img id=l><h1><span id=h></span><p id=s></p></h1><img id=k><img id=d>`);
await p.evaluate(() => Promise.all([document.fonts.load('400 92px "Instrument Serif"'), document.fonts.load("500 29px Geist")]));
await p.evaluate((s) => (document.querySelector("#l").src = s), LOGO);
for (const it of items) {
  await p.evaluate(async ([it, k, d]) => {
    const $ = (s) => document.querySelector(s);
    $("#h").textContent = it.h; $("#s").textContent = it.s; $("#k").src = k; $("#d").src = d;
    await Promise.all([$("#k").decode(), $("#d").decode(), $("#l").decode()]);
  }, [it, read(`src/assets/labels/${it.id}.webp`), read(`src/assets/dishes/${it.id}.webp`)]);
  await p.screenshot({ path: `public/og/${it.file}.jpg`, type: "jpeg", quality: 82 });
}
await b.close();
console.log(items.length, "sharing pictures");
