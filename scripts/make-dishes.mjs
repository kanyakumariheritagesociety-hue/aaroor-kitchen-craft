/* Serves each dish photo in the bowl or plate from the original packs.
   In : label-designs/parts/photos/<id>.jpg + the food area below.  Out: label-designs/parts/dishes/<id>.png
   Usage: node scripts/make-dishes.mjs [id ...], then node scripts/build-labels.mjs */
import fs from "node:fs";
import { chromium } from "playwright-core";
const P = "label-designs/parts/";
const uri = (f, t) => `data:image/${t};base64,${fs.readFileSync(f).toString("base64")}`;
// Food area in each photo: centre x, centre y, half width, half height, in units of photo width = 270; optional other vessel.
const FOOD = {
  "badam-kebab": [126, 156, 72, 46], "base-gravy": [120, 116, 80, 60], "chicken-kebab": [140, 84, 122, 72], "chilli-chicken-sauce": [178, 108, 88, 88],
  "curry-leaves-rice": [146, 250, 98, 125], "dhonna-biryani": [206, 172, 58, 46], "dindugal-biryani": [130, 98, 98, 72], "fish-fry-paste": [152, 90, 62, 41],
  "green-gravy": [135, 108, 104, 68, "kulambu"], "hariyali-kebab": [128, 135, 86, 72], "hot-garlic-sauce": [130, 142, 96, 94], "immunity-gravy": [135, 94, 104, 64, "kulambu"],
  "kara-kulambu": [132, 122, 96, 90], "kongu-biryani": [122, 122, 90, 68], "lemon-rice": [135, 74, 60, 58], "makkhani-gravy": [166, 57, 70, 41, "chettinadu"],
  "manchurian-sauce": [138, 186, 74, 70], "meen-kulambu": [133, 98, 80, 76], "nellore-biryani": [135, 70, 100, 56], "paste-65": [135, 180, 125, 150],
  "pepper-gravy": [136, 98, 94, 60], "puliyodharai": [137, 135, 114, 114], "sambar-paste": [122, 82, 80, 44, "kulambu"], "schezwan-sauce": [135, 135, 126, 126],
  "south-indian-gravy": [153, 212, 82, 82], "tandoori-chicken": [140, 100, 104, 84], "tangari-kebab": [132, 246, 90, 70], "tomato-rice": [146, 206, 106, 88],
  "vindaloo-gravy": [130, 86, 70, 68], "wedding-biryani": [147, 96, 55, 52],
};
// Vessel per pack style: opening centre and radii in units of cut-out width = 480; heap = food piled up with a loose edge.
const VESSEL = { chettinadu: [238, 186, 196, 140], biryani: [238, 171, 190, 142, "heap"], kadai: [193, 196, 156, 154], kulambu: [236, 188, 192, 117] };
const vessel = (l) => FOOD[l.id][4] || l.template;
const labels = JSON.parse(fs.readFileSync("label-designs/labels.json", "utf8"));
const only = process.argv.slice(2), jobs = labels.filter((l) => FOOD[l.id] && fs.existsSync(P + `photos/${l.id}.jpg`) && (!only.length || only.includes(l.id)));
const b = await chromium.launch({ channel: "chrome", headless: true });
const run = async () => {
  const p = await b.newPage();
  for (let l; (l = jobs.shift()); ) {
    const out = await p.evaluate(async ([vu, pu, V, F]) => {
      const im = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
      const v = await im(vu), ph = await im(pu), W = v.naturalWidth, H = v.naturalHeight, k = W / 480, q = ph.naturalWidth / 270;
      const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; return [c, x]; };
      const [cx, cy, rx, ry] = V.slice(0, 4).map((n) => n * k), [fx, fy, fw, fh] = F.map((n) => n * q), heap = V[4];
      const [c, x] = mk(); // empty vessel: the clean left half mirrored, which removes spoons and garnish on the right
      x.save(); x.beginPath(); x.rect(0, 0, cx, H); x.clip(); x.drawImage(v, 0, 0); x.restore();
      x.save(); x.beginPath(); x.rect(cx - 0.5, 0, W, H); x.clip(); x.translate(2 * cx, 0); x.scale(-1, 1); x.drawImage(v, 0, 0); x.restore();
      const [f, y] = mk(); y.drawImage(ph, fx - fw * 1.06, fy - fh * 1.06, fw * 2.12, fh * 2.12, cx - rx * 1.06, cy - ry * 1.06, rx * 2.12, ry * 2.12);
      const d = y.getImageData(0, 0, W, H), a = d.data, hist = [];
      const inside = (X, Y) => Math.hypot((X - cx) / rx, (Y - cy) / ry);
      for (let Y = 0; Y < H; Y += 3) for (let X = 0; X < W; X += 3) if (inside(X, Y) < 0.95) { const i = (Y * W + X) * 4; hist.push(a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11); }
      hist.sort((m, n) => m - n); const lo = hist[(hist.length * 0.02) | 0] * 0.8, hi = hist[(hist.length * 0.985) | 0], g = Math.min(1.4, 215 / (hi - lo)), mid = (hist[hist.length >> 1] - lo) * g / 255, gam = Math.min(1.15, Math.max(0.72, Math.log(0.42) / Math.log(Math.max(0.05, mid))));
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
        const i = (Y * W + X) * 4, an = Math.atan2((Y - cy) / ry, (X - cx) / rx), rough = heap ? 0.014 * Math.sin(an * 7 + 1) + 0.01 * Math.sin(an * 17 + 2) + 0.007 * Math.sin(an * 41) + 0.004 * Math.sin(an * 83) : 0, r = inside(X, Y) + rough;
        const L0 = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11, s = heap ? 1 - 0.3 * Math.max(0, (r - 0.8) / 0.2) ** 2 * (0.6 + 0.4 * Math.sin(an)) : 1 - 0.62 * Math.max(0, (r - 0.8) / 0.2) ** 1.6 * (0.62 - 0.38 * Math.sin(an));
        const v3 = [0, 1, 2].map((n) => Math.max(0, ((L0 + (a[i + n] - L0) * 1.05 - lo) * g) / 255)), over = Math.max(1, ...v3.map((t) => t / 0.97));
        for (let n = 0; n < 3; n++) a[i + n] = 255 * Math.pow(v3[n] / over, gam) * s;
        a[i + 3] = 255 * Math.min(1, Math.max(0, ((1 - r) * rx) / 1.8 + 0.5));
      }
      y.putImageData(d, 0, 0);
      if (heap) { x.save(); x.shadowColor = "rgba(40,25,10,.55)"; x.shadowBlur = 9 * k; x.shadowOffsetY = 3 * k; x.drawImage(f, 0, 0); x.restore(); } else x.drawImage(f, 0, 0);
      return c.toDataURL();
    }, [uri(P + `dishes/${vessel(l)}.png`, "png"), uri(P + `photos/${l.id}.jpg`, "jpeg"), VESSEL[vessel(l)], FOOD[l.id].slice(0, 4)]);
    fs.writeFileSync(P + `dishes/${l.id}.png`, Buffer.from(out.split(",")[1], "base64"));
  }
};
const n = jobs.length; await Promise.all([run(), run(), run()]); await b.close(); console.log(n + " dishes made");
