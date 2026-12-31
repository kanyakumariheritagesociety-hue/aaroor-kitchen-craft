/* Builds every front and back label from the original pack artwork.
   In : label-designs/labels.json (wording, colours), label-designs/parts/originals, label-designs/parts/dishes
   Out: label-designs/front|back/<no>-<id>.svg (layered, live text) + .png, and src/assets/labels/<id>.webp for the website.
   Usage: node scripts/build-labels.mjs [id ...]   (needs Google Chrome installed) */
import fs from "node:fs";
import { chromium } from "playwright-core";
const L = "label-designs/", P = L + "parts/";
const uri = (f, t = "png") => `data:image/${t};base64,${fs.readFileSync(f).toString("base64")}`;
const unuri = (u) => Buffer.from(u.split(",")[1], "base64");
const W = 1024, H = 1536;

// Geometry measured on the original 1024x1536 artwork.
const T = {
  chettinadu: { front: { logo: [202.3, 26.5, 0.5815], title: [762, 830], titleBox: [80, 715, 945, 805], region: [80, 560, 944, 1392], dishBox: [170, 865, 850, 1384], patch: [130, 620, 890, 710], net: [512, 1447], netBox: [325, 1425, 705, 1475], netSize: 41, netSp: 7 },
    back: { logo: [349.6, 32.1, 0.3176], overlay: true, text: [[72, 394, 973, 1402]], panel: [66, 396, 973, 1402], hole: [98, 880, 454, 1236], patch: [480, 900, 930, 1050], x: 104, w: 845, top: 418, mfg: [611, 1101], table: [103, 884], man: 1263, ink: "#120b08" } },
  biryani: { front: { logo: [232.9, 35.5, 0.5779], title: [746, 800], titleBox: [100, 705, 941, 790], region: [80, 560, 944, 1392], dishBox: [150, 820, 860, 1340], patch: [240, 630, 780, 700], net: [514, 1457], netBox: [335, 1435, 697, 1485], netSize: 38, netSp: 6 },
    back: { logo: [373.7, -10.8, 0.2796], sp: 2.6, headX: 217, text: [[214, 272, 800, 318], [176, 324, 872, 1300], [212, 1300, 810, 1364]], panel: [175, 268, 872, 1366], hole: [174, 860, 490, 1176], patch: [530, 880, 860, 1040], x: 192, w: 690, top: 303, mfg: [512, 1081], table: [178, 865], man: 1200, manX: 214, ink: "#120b08" } },
  kadai: { front: { logo: [203.8, 25.3, 0.5815], title: [747, 830], titleBox: [130, 710, 890, 785], dishBox: [200, 812, 860, 1345], patch: [130, 625, 890, 705], net: [515, 1445], netBox: [330, 1423, 700, 1473], netSize: 39, netSp: 7 },
    back: { sp: 2.4, text: [[130, 212, 907, 1290], [168, 1290, 860, 1332]], panel: [130, 205, 908, 1332], patch: [180, 640, 850, 980], x: 156, w: 735, top: 241, mfg: [530, 1046], table: [156, 740], man: 1165, manX: 174, ink: "#120b08" } },
  kulambu: { front: { logo: [230.1, 35.2, 0.5806], title: [694, 730], titleBox: [130, 655, 880, 735], dishBox: [200, 775, 812, 1240], patch: [200, 1235, 800, 1275], net: [515, 1391], netBox: [340, 1370, 690, 1415], netSize: 37, netSp: 6 },
    back: { text: [[178, 285, 860, 1343], [860, 385, 915, 1285], [166, 1150, 178, 1343]], panel: [165, 285, 917, 1343], light: true, patch: [200, 790, 850, 1000], x: 187, w: 710, top: 325, mfg: [530, 1043], table: [187, 790], man: 1177, manX: 172, ink: "#FFFFFF" } },
};

/* ---------- pixel work, runs inside Chrome ---------- */
const lib = () => {
  window.load = async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return { c, x, d: x.getImageData(0, 0, c.width, c.height) }; };
  const lum = (a, i) => a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114;
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // Fill masked pixels: smooth colour from the surroundings plus real cloth texture from a clean patch.
  window.heal = (d, mask, patch, region) => {
    const { width: W, height: H, data: a } = d, S = 8, w = W / S, h = H / S;
    const v = new Float32Array(w * h * 3), known = new Uint8Array(w * h), cnt = new Uint16Array(w * h);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (mask[y * W + x]) continue; const c = (y >> 3) * w + (x >> 3); cnt[c]++; for (let k = 0; k < 3; k++) v[c * 3 + k] += a[(y * W + x) * 4 + k]; }
    const wall = new Uint8Array(w * h); if (region) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) wall[j * w + i] = region.some((q) => i * S + 3 >= q[0] && i * S + 5 <= q[2] && j * S + 3 >= q[1] && j * S + 5 <= q[3]) ? 0 : 1;
    const mean = [0, 0, 0]; let n = 0;
    for (let y = patch[1]; y < patch[3]; y++) for (let x = patch[0]; x < patch[2]; x++) { n++; for (let k = 0; k < 3; k++) mean[k] += a[(y * W + x) * 4 + k]; }
    for (let c = 0; c < w * h; c++) { if (cnt[c] >= 40) { known[c] = 1; for (let k = 0; k < 3; k++) v[c * 3 + k] /= cnt[c]; } else for (let k = 0; k < 3; k++) v[c * 3 + k] = mean[k] / n; }
    if (region) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!wall[j * w + i] && !cnt[j * w + i]) known[j * w + i] = 0;
    for (let it = 0; it < 900; it++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const c = y * w + x; if (known[c] || wall[c]) continue; const nb = [c - 1, c + 1, c - w, c + w].filter((q) => !wall[q]); if (!nb.length) continue; for (let k = 0; k < 3; k++) { const o = c * 3 + k, avg = nb.reduce((t, q) => t + v[q * 3 + k], 0) / nb.length; v[o] += (avg - v[o]) * 1.85; } }
    if (region) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = j * w + i; if (!wall[c]) continue; const nb = []; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const e = c + p + q * w; if (i + p >= 0 && i + p < w && j + q >= 0 && j + q < h && !wall[e]) nb.push(e); } if (nb.length) for (let k = 0; k < 3; k++) v[c * 3 + k] = nb.reduce((t, e) => t + v[e * 3 + k], 0) / nb.length; }
    const pw = patch[2] - patch[0], ph = patch[3] - patch[1], hf = new Float32Array(pw * ph), R = 7;
    const integ = new Float64Array((pw + 1) * (ph + 1));
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) integ[(y + 1) * (pw + 1) + x + 1] = lum(a, ((y + patch[1]) * W + x + patch[0]) * 4) + integ[y * (pw + 1) + x + 1] + integ[(y + 1) * (pw + 1) + x] - integ[y * (pw + 1) + x];
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(pw, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(ph, y + R + 1); hf[y * pw + x] = lum(a, ((y + patch[1]) * W + x + patch[0]) * 4) - (integ[y1 * (pw + 1) + x1] - integ[y0 * (pw + 1) + x1] - integ[y1 * (pw + 1) + x0] + integ[y0 * (pw + 1) + x0]) / ((x1 - x0) * (y1 - y0)); }
    const mir = (i, m) => { i %= 2 * m; return i < m ? i : 2 * m - 1 - i; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!mask[y * W + x]) continue; const fx = Math.min(w - 1.001, Math.max(0, (x + 0.5) / S - 0.5)), fy = Math.min(h - 1.001, Math.max(0, (y + 0.5) / S - 0.5)), i = fx | 0, j = fy | 0, u = fx - i, t = fy - j, g = hf[mir(y, ph) * pw + mir(x, pw)], o = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) { const q = (ii, jj) => v[(jj * w + ii) * 3 + k]; a[o + k] = (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - t) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * t + g; } }
  };
  window.box = (m, W, b) => { for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) m[y * W + x] = 1; };
  // Mask glyphs inside a box: pixels that differ from the box's typical tone, grown by r.
  window.glyphs = (d, m, b, r, tol) => {
    const { width: W, data: a } = d, s = [];
    for (let y = b[1]; y < b[3]; y += 3) for (let x = b[0]; x < b[2]; x += 3) s.push(lum(a, (y * W + x) * 4));
    s.sort((p, q) => p - q); const med = s[s.length >> 1];
    for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) if (tol < 0 ? lum(a, (y * W + x) * 4) < -tol : Math.abs(lum(a, (y * W + x) * 4) - med) > tol) for (let j = Math.max(b[1], y - r); j < Math.min(b[3], y + r + 1); j++) for (let i = Math.max(b[0], x - r); i < Math.min(b[2], x + r + 1); i++) m[j * W + i] = 1;
  };
  // Cut the dish out: everything unlike the healed cloth, largest blob, holes filled, soft edge.
  window.cut = (o, clean, b) => {
    const W = o.width, bw = b[2] - b[0], bh = b[3] - b[1], on = new Uint8Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = ((y + b[1]) * W + x + b[0]) * 4; on[y * bw + x] = Math.abs(o.data[i] - clean.data[i]) + Math.abs(o.data[i + 1] - clean.data[i + 1]) + Math.abs(o.data[i + 2] - clean.data[i + 2]) > 42 ? 1 : 0; }
    const lab = new Int32Array(bw * bh); let best = 0, bn = 0, id = 0;
    const flood = (s, val, mark) => { const q = [s]; let n = 0; lab[s] = mark; while (q.length) { const p = q.pop(); n++; const x = p % bw; for (const r of [x ? p - 1 : -1, x < bw - 1 ? p + 1 : -1, p - bw, p + bw]) if (r >= 0 && r < bw * bh && !lab[r] && on[r] === val) { lab[r] = mark; q.push(r); } } return n; };
    for (let p = 0; p < bw * bh; p++) if (on[p] && !lab[p]) { const n = flood(p, 1, ++id); if (n > bn) { bn = n; best = id; } }
    for (let p = 0; p < bw * bh; p++) on[p] = lab[p] === best ? 1 : 0; lab.fill(0);
    for (let x = 0; x < bw; x++) for (const p of [x, (bh - 1) * bw + x]) if (!on[p] && !lab[p]) flood(p, 0, 1);
    for (let y = 0; y < bh; y++) for (const p of [y * bw, y * bw + bw - 1]) if (!on[p] && !lab[p]) flood(p, 0, 1);
    const c = document.createElement("canvas"); c.width = bw; c.height = bh; const x2 = c.getContext("2d"), im = x2.createImageData(bw, bh), sol = (x, y) => (x < 0 || y < 0 || x >= bw || y >= bh ? 0 : lab[y * bw + x] ? 0 : 1);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += sol(x + i, y + j); const i = ((y + b[1]) * W + x + b[0]) * 4, q = (y * bw + x) * 4; for (let k = 0; k < 3; k++) im.data[q + k] = o.data[i + k]; im.data[q + 3] = 255 * ss(0.45, 0.95, s / 25); }
    x2.putImageData(im, 0, 0); return c.toDataURL();
  };
  window.shield = async (u, q) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = 1024; c.height = 1536; const x = c.getContext("2d"); x.drawImage(i, q[0], q[1], 1024 * q[2], 1024 * q[2]); const a = x.getImageData(0, 0, 1024, 1536).data, n = Math.round(12 * q[2]), out = new Uint8Array(1024 * 1536); for (let y = n; y < 760; y++) for (let X = n; X < 1024 - n; X++) { let ok = 1; for (let j = -n; j <= n && ok; j += n) for (let k = -n; k <= n; k += n) if (a[((y + j) * 1024 + X + k) * 4 + 3] < 200) { ok = 0; break; } out[y * 1024 + X] = ok; } return out; };
  window.recolour = (d, tpl, ref, hex, keep) => {
    const a = d.data, tg = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    for (let i = 0; i < a.length; i += 4) {
      if (keep && keep[i >> 2]) continue;
      const r = a[i] + 3, g = a[i + 1] + 3, l = lum(a, i);
      let w = tpl === "kadai" ? 1 - ss(0.98, 1.2, r / g) : tpl === "kulambu" ? 1 - ss(1.1, 1.27, r / g) : 1 - ss(0.42, 0.62, g / r);
      w *= 1 - ss(95, 135, l); if (!w) continue;
      const k = Math.pow(l / ref, 1.02);
      for (let c = 0; c < 3; c++) a[i + c] = a[i + c] * (1 - w) + Math.min(255, tg[c] * k) * w;
    }
  };
  window.meanLum = (d, b) => { let s = 0, n = 0; for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) { s += lum(d.data, (y * d.width + x) * 4); n++; } return s / n; };
  window.put = (o, q) => { o.x.putImageData(o.d, 0, 0); return q ? o.c.toDataURL("image/jpeg", q) : o.c.toDataURL(); };
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const FONT = `@import url("https://fonts.googleapis.com/css2?family=League+Spartan:wght@700&amp;family=Poppins:ital,wght@0,400;0,500;0,700;1,400&amp;display=swap");`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const newPage = async () => { const p = await browser.newPage({ viewport: { width: W, height: H } }); await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@700&family=Poppins:ital,wght@0,400;0,500;0,700;1,400&display=swap"><canvas></canvas>`, { waitUntil: "load" }); await p.evaluate(lib); await p.evaluate(() => Promise.all(["700 40px 'League Spartan'", "400 20px Poppins", "500 20px Poppins", "700 20px Poppins", "italic 400 20px Poppins"].map((f) => document.fonts.load(f)))); return p; };

/* ---------- 1. blank templates, dish cut-outs, gold-tagline logo ---------- */
fs.mkdirSync(P + "blank-templates", { recursive: true }); fs.mkdirSync(P + "dishes", { recursive: true });
const prep = await newPage();
const logo = await prep.evaluate(async (u) => { const o = await load(u), a = o.d.data, W = o.c.width, k = W / 1024;
  for (let y = 0; y < o.c.height; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (y / k > 940 - (x / k - 205) * 0.437 && a[i + 3] && a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11 < 90) { a[i] = 226; a[i + 1] = 178; a[i + 2] = 84; } }
  o.x.putImageData(o.d, 0, 0); const c = document.createElement("canvas"); c.width = c.height = 720; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(o.c, 0, 0, 720, 720); return c.toDataURL(); }, uri("src/assets/granmaas-logo.png"));
fs.writeFileSync(P + "logo.png", unuri(logo));
await Promise.all(Object.entries(T).map(async ([t, g]) => {
  const p = await newPage();
  const r = await p.evaluate(async ([fu, bu, f, b]) => {
    const o = await load(fu), src = new ImageData(new Uint8ClampedArray(o.d.data), o.d.width, o.d.height), W = o.d.width, n = W * o.d.height;
    let m = new Uint8Array(n); glyphs(o.d, m, f.titleBox, 7, 26); box(m, W, f.dishBox); heal(o.d, m, f.patch, f.region && [f.region]);
    const dish = cut(src, o.d, f.dishBox);
    m = new Uint8Array(n); glyphs(o.d, m, f.netBox, 7, -105); { const [x0, y0, x1, y1] = f.netBox, a = o.d.data; for (let x = x0; x < x1; x++) for (let k = 0; k < 3; k++) { let A = 0, B = 0; for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) { A += a[((y0 - 2 - j) * W + x + i) * 4 + k]; B += a[((y1 + 1 + j) * W + x + i) * 4 + k]; } for (let y = y0; y < y1; y++) if (m[y * W + x]) { const t = (y - y0) / (y1 - y0); a[(y * W + x) * 4 + k] = (A * (1 - t) + B * t) / 20; } } }
    const q = await load(bu); m = new Uint8Array(n); for (const t of b.text) glyphs(q.d, m, t, 5, b.light ? 34 : 26); if (b.hole) box(m, W, b.hole); heal(q.d, m, b.patch, b.text);
    return { front: put(o), back: put(q), dish };
  }, [uri(P + `originals/${t}-front.png`), uri(P + `originals/${t}-back.png`), g.front, g.back]);
  fs.writeFileSync(P + `blank-templates/${t}-front.png`, unuri(r.front)); fs.writeFileSync(P + `blank-templates/${t}-back.png`, unuri(r.back));
  if (!fs.existsSync(P + `dishes/${t}.png`) || process.argv.includes("--fresh-dishes")) fs.writeFileSync(P + `dishes/${t}.png`, unuri(r.dish));
  await p.close();
}));
await prep.close();

/* ---------- 2. labels ---------- */
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const jobs = JSON.parse(fs.readFileSync(L + "labels.json", "utf8")).filter((l) => !only.length || only.includes(l.id));
for (const d of [L + "front", L + "back", "src/assets/labels"]) fs.mkdirSync(d, { recursive: true });

async function one(page, l) {
  const g = T[l.template], name = `${String(l.no).padStart(2, "0")}-${l.id}`;
  const bg = await page.evaluate(async ([fu, bu, tpl, fp, hex, lu, fl, bl]) => { const out = []; for (const u of [fu, bu]) { const o = await load(u); if (hex !== "original") recolour(o.d, tpl, u === fu ? meanLum(o.d, fp) : tpl === "kadai" ? meanLum(o.d, [200, 90, 820, 150]) : tpl === "kulambu" ? meanLum(o.d, [200, 790, 850, 1000]) : tpl === "biryani" ? meanLum(o.d, [40, 500, 100, 1000]) : meanLum(o.d, [60, 250, 330, 370]), hex, u === fu ? await shield(lu, fl) : bl && (await shield(lu, bl))); out.push(put(o, 0.93)); } return out; },
    [uri(P + `blank-templates/${l.template}-front.png`), uri(P + `blank-templates/${l.template}-back.png`), l.template, g.front.patch, l.colour, logo, g.front.logo, g.back.logo || null]);
  // text layout measured with the real fonts
  const lay = await page.evaluate(([l, f, b]) => {
    const x = document.querySelector("canvas").getContext("2d"), SP = "'League Spartan'";
    const wid = (t, font, sp) => { x.font = font; return [...t].reduce((s, c) => s + x.measureText(c).width + sp, 0) - sp; };
    const T = l.title.toUpperCase(), fit = (ls) => { let z = 72; while (Math.max(...ls.map((t) => wid(t, `700 ${z}px ${SP}`, z * 0.15))) > f.title[1] && z > 20) z -= 0.5; return z; };
    let lines = [T], size = fit(lines);
    if (size < 52 && T.includes(" ")) { const w = T.split(" "); for (let i = 1; i < w.length; i++) { const c = [w.slice(0, i).join(" "), w.slice(i).join(" ")], z = Math.min(54, fit(c)); if (z > size) { size = z; lines = c; } } }
    // rich wrap: returns lines of [text, style] runs
    const wrap = (t, z, sp, w) => { const out = [[]]; let X = 0; t.split("**").forEach((seg, k) => seg.split(/(?<= )/).forEach((word) => { if (!word) return; const st = k % 2 ? "700" : "400", ww = wid(word.trimEnd(), `${st} ${z}px Poppins`, sp); if (X + ww > w && X) { out.push([]); X = 0; } const cur = out[out.length - 1], last = cur[cur.length - 1]; if (last && last[1] === st) last[0] += word; else cur.push([word, st]); X += wid(word, `${st} ${z}px Poppins`, sp) + sp; })); return out; };
    const manX = b.manX || b.x;
    return { lines, size, prep: l.prepare.map((s) => wrap(s, 20, b.sp || 3.1, b.w - 34)), ing: wrap("**Ingredients** : " + l.ingredients, 22, 3.6, b.w), man: wrap("**Manufactured & Exported by**: THE CULINARIAN HOSPITALITY, Door No. 12/29, (K.K Complex) 1st Floor, Choolaimedu High Road, Choolaimedu, Chennai - 600 094.", 19, 2.9, b.w - (manX - b.x) - 6) };
  }, [l, g.front, g.back]);
  const f = g.front, b = g.back, im = (id, u, x, y, w, h) => `<image id="${id}" href="${u}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const lg = (q) => im("logo", logo, q[0], q[1], +(1024 * q[2]).toFixed(1), +(1024 * q[2]).toFixed(1));
  const wrapSvg = (body, t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n<title>${esc(t)}</title>\n<style>${FONT}</style>\n${body}\n</svg>\n`;
  const dishFile = [l.id, l.dish].map((n) => P + `dishes/${n}.png`).find((p) => fs.existsSync(p));
  const [dx, dy, dx2, dy2] = f.dishBox;
  const ls = +(lay.size * 0.15).toFixed(2), lh = lay.size * 1.12;
  const front = wrapSvg([im("background", bg[0], 0, 0, W, H),
    `<g id="product-name" font-family="League Spartan, Josefin Sans, Arial, sans-serif" font-weight="700" font-size="${lay.size}" letter-spacing="${ls}" fill="#EFE3C8" text-anchor="middle">\n` + lay.lines.map((t, i) => `<text x="${512 + ls / 2}" y="${(f.title[0] + lay.size * 0.35 + (i - (lay.lines.length - 1) / 2) * lh).toFixed(1)}">${esc(t)}</text>`).join("\n") + "\n</g>",
    `<image id="dish" href="${uri(dishFile)}" x="${dx}" y="${dy}" width="${dx2 - dx}" height="${dy2 - dy}" preserveAspectRatio="xMidYMid meet"/>`,
    `<text id="net-weight" x="${f.net[0] + f.netSp / 2}" y="${f.net[1] + f.netSize * 0.35}" font-family="Poppins, Arial, sans-serif" font-weight="700" font-size="${f.netSize}" letter-spacing="${f.netSp}" fill="#2B1A10" text-anchor="middle">Net Wt: ${esc(l.netWeight)}</text>`].join("\n"), l.title + " - front");

  const runs = (r) => r.map(([t, w]) => (w === "700" ? `<tspan font-weight="700">${esc(t)}</tspan>` : esc(t))).join("");
  const out = []; let y = b.top;
  out.push(`<text id="how-to-prepare" x="${b.headX || b.x}" y="${y}" font-family="League Spartan, Arial, sans-serif" font-weight="700" font-size="35" letter-spacing="4.6">HOW TO PREPARE</text>`); y += 42;
  const st = []; for (const s of lay.prep) { st.push(`<circle cx="${b.x + 9}" cy="${y - 7}" r="3.6"/>`); for (const r of s) { st.push(`<text x="${b.x + 26}" y="${y}">${runs(r)}</text>`); y += 33; } }
  out.push(`<g id="steps" font-size="20" letter-spacing="${b.sp || 3.1}">\n${st.join("\n")}\n</g>`); y += 12;
  if (l.usage) { out.push(`<text id="usage" x="${b.x}" y="${y}" font-size="18.5" letter-spacing="2.9"><tspan font-weight="700">USAGE</tspan> : <tspan font-style="italic">${esc(l.usage.toUpperCase())}</tspan></text>`); y += 45; } else y += 12;
  out.push(`<g id="ingredients" font-size="22" letter-spacing="3.6">\n${lay.ing.map((r, i) => `<text x="${b.x}" y="${y + i * 37}">${runs(r)}</text>`).join("\n")}\n</g>`); y += lay.ing.length * 37 + 10;
  out.push(`<g id="allergy-note" font-size="21" letter-spacing="3.3"><circle cx="${b.x + 9}" cy="${y - 7}" r="3.8"/><text x="${b.x + 26}" y="${y}">Allergies are mentioned in <tspan font-weight="700">bold letters</tspan></text></g>`);
  if (l.nutrition) { const [tx, ty0] = b.table, ty = Math.max(ty0, y + 22), tw = 316, rh = Math.min(27, (b.man - 28 - ty - 78) / l.nutrition.length), h = 72 + l.nutrition.length * rh, ix = tx + 22, iw = tw - 44, mx = ix + iw * 0.6;
    out.push(`<g id="nutrition" font-family="Roboto, Arial, sans-serif" fill="#111" letter-spacing="0">\n<rect x="${tx}" y="${ty}" width="${tw}" height="${(h + 8).toFixed(1)}" fill="#fff"/>\n<text x="${tx + tw / 2}" y="${ty + 28}" font-size="23.500" font-weight="700" text-anchor="middle">Nutritional Information</text>\n<text font-size="9.500" font-weight="700" text-anchor="middle"><tspan x="${(ix + mx) / 2}" y="${ty + 50}">Servings per pack: 2</tspan><tspan x="${(ix + mx) / 2}" y="${ty + 61}">Serving Size: 100g *</tspan></text>\n<text x="${(mx + ix + iw) / 2}" y="${ty + 59}" font-size="16.500" text-anchor="middle">Per 100g</text>\n<path d="M${ix} ${ty + 38}h${iw}V${ty + 72 + l.nutrition.length * rh - 2}h-${iw}zM${mx} ${ty + 38}V${ty + 70 + l.nutrition.length * rh}${l.nutrition.map((_, i) => `M${ix} ${ty + 70 + i * rh}h${iw}`).join("")}" fill="none" stroke="#111" stroke-width="1.500"/>\n${l.nutrition.map(([k, v], i) => `<text y="${(ty + 70 + i * rh + rh * 0.71).toFixed(1)}" font-size="16.500"><tspan x="${ix + (k.startsWith(" ") ? 24 : 11)}">${esc(k.trim())}</tspan><tspan x="${ix + iw - 14}" text-anchor="end">${esc(v)}</tspan></text>`).join("\n")}\n</g>`); }
  const [mx, my] = b.mfg, mb = b.manX || b.x;
  out.push(`<g id="dates" font-size="18" letter-spacing="2.700">\n${[["Mfg Date:", l.mfgDate], ["Best before:", "18 months"], ["Batch Number:", l.batch]].map(([k, v], i) => `<text x="${mx}" y="${my + i * 33}"><tspan font-weight="700">${k}</tspan> ${esc(v)}</text>`).join("\n")}\n</g>`);
  out.push(`<g id="manufacturer" font-size="19" letter-spacing="2.900">\n${lay.man.map((r, i) => `<text x="${mb}" y="${b.man + i * 33}">${runs(r)}</text>`).join("\n")}\n<text x="${mb}" y="${b.man + lay.man.length * 33 - 3}" font-size="15" letter-spacing="2.200"><tspan font-weight="700">FSSAI Lic. No</tspan>: 22423537000456</text>\n<text x="${mb}" y="${b.man + lay.man.length * 33 + 25}" font-size="15" letter-spacing="2.200"><tspan font-weight="700">Country of Origin:</tspan> India</text>\n</g>`);
  const overflow = y > Math.min(b.mfg[1] - 40, l.nutrition ? 1e9 : b.mfg[1] - 40);
  const back = wrapSvg([im("background", bg[1], 0, 0, W, H), b.overlay ? lg(b.logo) : "", `<g id="text" font-family="Poppins, Arial, sans-serif" fill="${b.ink}">\n${out.join("\n")}\n</g>`].filter(Boolean).join("\n"), l.title + " - back");

  const shot = await browser.newPage({ viewport: { width: W, height: H } });
  for (const [side, svg] of [["front", front], ["back", back]]) {
    const file = L + `${side}/${name}`; fs.writeFileSync(file + ".svg", svg);
    await shot.setContent(`<style>body{margin:0}svg{display:block}</style>` + svg.replace(/<style>.*?<\/style>/, ""), { waitUntil: "load" });
    await shot.addStyleTag({ url: "https://fonts.googleapis.com/css2?family=League+Spartan:wght@700&family=Poppins:ital,wght@0,400;0,500;0,700;1,400&display=swap" });
    await shot.evaluate(() => document.fonts.ready);
    await shot.screenshot({ path: file + ".png" });
    if (side === "front") { const cdp = await shot.context().newCDPSession(shot); const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 88, clip: { x: 0, y: 0, width: W, height: H, scale: 0.78125 } }); fs.writeFileSync(`src/assets/labels/${l.id}.webp`, Buffer.from(data, "base64")); }
    else { const bad = await shot.evaluate(([x2, manY]) => { const o = []; for (const t of document.querySelectorAll("#text text")) { const r = t.getBBox(); if (r.x + r.width > x2) o.push(t.textContent.slice(0, 30)); } return o; }, [b.panel[2] + 3]); if (bad.length || overflow) console.log("CHECK", l.id, overflow ? "vertical overlap" : "", bad.join(" | ")); }
  }
  await shot.close();
}
const total = jobs.length;
await Promise.all([0, 1, 2, 3].map(async () => { const p = await newPage(); for (let l; (l = jobs.shift()); ) await one(p, l); }));
await browser.close();
console.log(total + " labels built");
