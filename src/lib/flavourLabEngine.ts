import {
  FLAVOURS,
  CATS,
  START_INDEX,
  SIZES,
  FINISHES,
  HEATS,
  LABELS,
  PREP,
  USAGE,
  SCENES,
  LABEL_ART,
  LOGO_ART,
  formatPrice,
  type FlavourItem,
} from "@/data/products";

declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
    Lenis: any;
    __lab?: Record<string, unknown>;
  }
}

const RAPIER_URL = "https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.14.0/rapier.es.js";
const ENQUIRY_ENDPOINT = "";
const START = START_INDEX;
const NS = SCENES.length;
const DF = '"Instrument Serif", "Times New Roman", serif';
const UF = 'Geist, Inter, "Helvetica Neue", Arial, sans-serif';

const importUrl = (u: string): Promise<any> => new Function("u", "return import(u)")(u);

/* The animation helpers are only needed on the homepage, so they load with it. */
const HELPERS = [
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
  "https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js",
];
let helpers: Promise<unknown> | undefined;
const loadHelpers = () =>
  (helpers ??= Promise.all(
    HELPERS.map(
      (src) =>
        new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = src;
          s.async = false;
          s.onload = () => resolve();
          s.onerror = () => {
            helpers = undefined;
            reject(new Error("Could not load " + src));
          };
          document.head.appendChild(s);
        })
    )
  ));

export async function mountFlavourLab(root: HTMLElement): Promise<() => void> {
  let disposed = false;
  const ac = new AbortController();
  const { signal } = ac;
  const timers = new Set<number>();
  const setT = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!disposed) fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const clearT = (id: number | null | undefined) => {
    if (id == null) return;
    window.clearTimeout(id);
    timers.delete(id);
  };

  const three = Promise.all([
    importUrl("three"),
    importUrl("three/addons/geometries/RoundedBoxGeometry.js"),
    importUrl("three/addons/utils/BufferGeometryUtils.js"),
  ]);
  await loadHelpers();
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Lenis = window.Lenis;

  const [THREE, { RoundedBoxGeometry }, { mergeGeometries }] = await three;

  if (disposed) return () => {};

  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as T;
  const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const sm = (t: number) => t * t * (3 - 2 * t);
  const sstep = (a: number, b: number, x: number) => sm(clamp((x - a) / (b - a), 0, 1));
  const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  function mulberry(a: number) {
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function track(keys: [number, any][], p: number) {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i],
        b = keys[i + 1];
      if (p <= b[0]) {
        const t = sm((p - a[0]) / (b[0] - a[0] || 1));
        return Array.isArray(a[1])
          ? a[1].map((v: number, j: number) => v + (b[1][j] - v) * t)
          : a[1] + (b[1] - a[1]) * t;
      }
    }
    return keys[keys.length - 1][1];
  }

  function makeCanvas(w: number, h: number) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function store(k: string, v?: unknown) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
      localStorage.setItem(k, JSON.stringify(v));
      return null;
    } catch {
      return null;
    }
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(pointer: coarse)").matches;

  /* =====================================================================
     Artwork
     ===================================================================== */
  const ARTIMG: Record<string, HTMLImageElement> = {};
  const artSrc = (k: string) => (k === "logo" ? LOGO_ART : LABEL_ART[k]) || "";

  function artImg(k: string): HTMLImageElement {
    let im = ARTIMG[k];
    if (im) return im;
    im = ARTIMG[k] = new Image();
    im.decoding = "async";
    im.onload = () => onArtLoad(k);
    im.src = artSrc(k);
    return im;
  }

  function onArtLoad(k: string) {
    if (disposed) return;
    FLAVOURS.forEach((f, i) => {
      if ((k === "logo" || f.id === k) && productMats[i]) paintProduct(i);
    });
  }

  /* =====================================================================
     1. State & Customisation
     ===================================================================== */
  const cust = FLAVOURS.map((f) => ({ size: 0, heat: f.heat, finish: 1, qty: 1 }));
  const unitPrice = (i: number) => FLAVOURS[i].price * SIZES[cust[i].size].mult;
  const S: any = { P: 0, sel: START, showcase: false, revealed: false, scene: -1, t: 0, heat: 0, flavourAdded: 0, ready: false };

  /* =====================================================================
     2. Renderer, scene, light
     ===================================================================== */
  const stage = $("#stage");
  const canvas = $<HTMLCanvasElement>("#gl");
  let renderer: any;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  } catch (e) {
    root.insertAdjacentHTML(
      "beforeend",
      '<div id="nogl"><div><h2 style="font-family:var(--f-display);font-weight:400;font-size:44px;margin:0">Tradition. Perfected.</h2><p>This experience needs WebGL. Try a recent version of Chrome, Safari or Firefox.</p></div></div>'
    );
    throw e;
  }
  renderer.setClearColor(0xffffff, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  // Resolution steps down on slower graphics chips so motion stays fluid.
  const QUALITY = [1, 0.82, 0.68, 0.56];
  const perf = { q: 0, ema: 16, n: 0, frame: 0 };
  renderer.setPixelRatio(DPR);
  function tuneQuality(raw: number) {
    if (raw > 0.2) return;
    perf.ema += (raw * 1000 - perf.ema) * 0.08;
    if (++perf.n < 45 || perf.ema < 23 || perf.q >= QUALITY.length - 1) return;
    perf.n = 0;
    perf.q++;
    renderer.setPixelRatio(DPR * QUALITY[perf.q]);
  }
  // Lighter PBR material: same look, without the costly clearcoat and sheen passes.
  const stdMat = (o: Record<string, any>) => {
    const p = { ...o };
    for (const k of Object.keys(p)) if (/^(clearcoat|sheen|specular)/.test(k)) delete p[k];
    return new THREE.MeshStandardMaterial(p);
  };

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  function studioEnv() {
    const s = new THREE.Scene();
    const g = new THREE.SphereGeometry(20, 48, 24),
      pos = g.attributes.position,
      col: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 20,
        k = 0.07 + 0.3 * sm((y + 1) / 2);
      col.push(k, k * 0.985, k * 0.96);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const box = (w: number, h: number, k: number, p: [number, number, number], tint = 0xffffff) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide })
      );
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    box(16, 7, 7, [0, 13, 3]);
    box(3.5, 11, 5.5, [-11, 3, 7], 0xfff3e4);
    box(2.5, 11, 4, [11, 4, -5], 0xe8f0ff);
    box(10, 3, 1.4, [0, 1.5, -13]);
    box(18, 6, 0.9, [0, -8, 6], 0xf4efe6);
    return s;
  }
  const envTex = pmrem.fromScene(studioEnv(), 0.025).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1.15;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 120);

  const key = new THREE.DirectionalLight(0xfff4e8, 1.9);
  key.position.set(3.5, 7, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.1);
  rim.position.set(-5, 3, -4);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e2d8, 0.35));

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: 0x2a1d12, opacity: 0.15 })
  );
  ground.receiveShadow = true;
  scene.add(ground);
  const groundK = ground.clone();
  groundK.material = ground.material.clone();
  scene.add(groundK);

  const TABLE = -6.2,
    KY = TABLE + 0.34;

  function canvasTex(c: HTMLCanvasElement) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  function radialTex(inner = "rgba(0,0,0,.55)", size = 256) {
    const c = makeCanvas(size, size),
      x = c.getContext("2d")!;
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }
  const blobTex = radialTex("rgba(30,20,10,.5)");

  function normalTex(h: HTMLCanvasElement, strength = 2, repeat = 1) {
    const W = h.width,
      Hh2 = h.height,
      src = h.getContext("2d")!.getImageData(0, 0, W, Hh2).data;
    const out = makeCanvas(W, Hh2),
      ox = out.getContext("2d")!,
      img = ox.createImageData(W, Hh2),
      d = img.data;
    const at = (xx: number, yy: number) => src[(((yy + Hh2) % Hh2) * W + ((xx + W) % W)) * 4] / 255;
    for (let y = 0; y < Hh2; y++)
      for (let xx = 0; xx < W; xx++) {
        const dx = (at(xx + 1, y) - at(xx - 1, y)) * strength,
          dy = (at(xx, y + 1) - at(xx, y - 1)) * strength;
        const l = Math.hypot(dx, dy, 1),
          k = (y * W + xx) * 4;
        d[k] = ((-dx / l) * 0.5 + 0.5) * 255;
        d[k + 1] = ((dy / l) * 0.5 + 0.5) * 255;
        d[k + 2] = ((1 / l) * 0.5 + 0.5) * 255;
        d[k + 3] = 255;
      }
    ox.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(out);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  function noiseCanvas(size: number, fn: (x: CanvasRenderingContext2D, n: number, r: () => number) => void) {
    const c = makeCanvas(size, size),
      x = c.getContext("2d")!;
    fn(x, size, mulberry(size * 31 + fn.length));
    return c;
  }

  function dataTex(c: HTMLCanvasElement, repeat = 1, srgb = false) {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  const paperH = noiseCanvas(512, (x, n, r) => {
    x.fillStyle = "#808080";
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = r() > 0.5 ? `rgba(255,255,255,${0.04 + r() * 0.07})` : `rgba(0,0,0,${0.04 + r() * 0.07})`;
      x.fillRect(r() * n, r() * n, 1 + r() * 2, 1);
    }
    for (let i = 0; i < 700; i++) {
      x.strokeStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`;
      x.lineWidth = 0.6;
      x.beginPath();
      const a = r() * TAU,
        X = r() * n,
        Y = r() * n,
        L = 4 + r() * 14;
      x.moveTo(X, Y);
      x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L);
      x.stroke();
    }
  });
  const paperNormal = normalTex(paperH, 1.6, 2);

  const hammerH = noiseCanvas(512, (x, n, r) => {
    x.fillStyle = "#808080";
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 520; i++) {
      const X = r() * n,
        Y = r() * n,
        rad = 9 + r() * 16;
      for (const [ox, oy] of [
        [0, 0],
        [n, 0],
        [-n, 0],
        [0, n],
        [0, -n],
      ]) {
        const g = x.createRadialGradient(X + ox, Y + oy, 0, X + ox, Y + oy, rad);
        g.addColorStop(0, "rgba(0,0,0,.35)");
        g.addColorStop(0.7, "rgba(0,0,0,.08)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g;
        x.beginPath();
        x.arc(X + ox, Y + oy, rad, 0, TAU);
        x.fill();
      }
    }
  });
  const ironNormal = normalTex(hammerH, 3.2, 1);
  ironNormal.repeat.set(10, 3);
  const ironRough = dataTex(
    noiseCanvas(256, (x, n, r) => {
      x.fillStyle = "rgb(0,120,0)";
      x.fillRect(0, 0, n, n);
      for (let i = 0; i < 260; i++) {
        const X = r() * n,
          Y = r() * n,
          rad = 6 + r() * 30,
          g = x.createRadialGradient(X, Y, 0, X, Y, rad);
        const v = r() > 0.5 ? 60 : 190;
        g.addColorStop(0, `rgba(0,${v},0,.45)`);
        g.addColorStop(1, `rgba(0,${v},0,0)`);
        x.fillStyle = g;
        x.fillRect(X - rad, Y - rad, rad * 2, rad * 2);
      }
    }),
    1
  );
  ironRough.repeat.set(4, 2);

  const ironColor = dataTex(
    noiseCanvas(256, (x, n, r) => {
      x.fillStyle = "#3a3836";
      x.fillRect(0, 0, n, n);
      for (let i = 0; i < 180; i++) {
        const X = r() * n,
          Y = r() * n,
          rad = 8 + r() * 40,
          g = x.createRadialGradient(X, Y, 0, X, Y, rad);
        const c = r() > 0.6 ? "70,48,30" : r() > 0.5 ? "22,22,24" : "60,60,64";
        g.addColorStop(0, `rgba(${c},.35)`);
        g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g;
        x.fillRect(X - rad, Y - rad, rad * 2, rad * 2);
      }
    }),
    1,
    true
  );
  ironColor.repeat.set(3, 1);

  const stoneColor = dataTex(
    noiseCanvas(512, (x, n, r) => {
      x.fillStyle = "#2b2926";
      x.fillRect(0, 0, n, n);
      for (let i = 0; i < 1400; i++) {
        x.fillStyle = r() > 0.45 ? `rgba(200,188,166,${0.08 + r() * 0.22})` : `rgba(10,8,6,${0.3 + r() * 0.4})`;
        const s = 0.4 + r() * 0.9;
        x.beginPath();
        x.arc(r() * n, r() * n, s, 0, TAU);
        x.fill();
      }
      for (let i = 0; i < 40; i++) {
        const X = r() * n,
          Y = r() * n,
          rad = 30 + r() * 80,
          g = x.createRadialGradient(X, Y, 0, X, Y, rad);
        g.addColorStop(0, "rgba(70,58,44,.18)");
        g.addColorStop(1, "rgba(70,58,44,0)");
        x.fillStyle = g;
        x.fillRect(X - rad, Y - rad, rad * 2, rad * 2);
      }
    }),
    1,
    true
  );
  stoneColor.repeat.set(3, 1);
  const stoneNormal = normalTex(paperH, 0.8, 1);
  stoneNormal.repeat.set(4, 2);

  const weaveH = noiseCanvas(512, (x, n, r) => {
    const img = x.createImageData(n, n),
      d = img.data;
    for (let y = 0; y < n; y++)
      for (let X = 0; X < n; X++) {
        const warp = Math.floor(X / 3) % 2,
          weft = Math.floor(y / 3) % 2;
        const v =
          128 +
          70 * (warp ^ weft ? Math.sin(((y % 3) / 3) * Math.PI) : -Math.sin(((X % 3) / 3) * Math.PI) * 0.6 + 0.4) +
          (r() - 0.5) * 34;
        const k = (y * n + X) * 4;
        d[k] = d[k + 1] = d[k + 2] = v;
        d[k + 3] = 255;
      }
    x.putImageData(img, 0, 0);
  });
  const weaveNormal = normalTex(weaveH, 1.2, 1);

  const barkH = noiseCanvas(256, (x, n, r) => {
    for (let X = 0; X < n; X++) {
      const v = 128 + 60 * Math.sin(X * 0.55 + Math.sin(X * 0.13) * 2) + (r() - 0.5) * 40;
      x.fillStyle = `rgb(${v},${v},${v})`;
      x.fillRect(X, 0, 1, n);
    }
    for (let i = 0; i < 900; i++) {
      x.fillStyle = `rgba(0,0,0,${r() * 0.3})`;
      x.fillRect(r() * n, r() * n, 1, 3 + r() * 10);
    }
  });
  const barkNormal = normalTex(barkH, 2.4, 1);
  barkNormal.repeat.set(2, 1);

  const wrinkleH = noiseCanvas(256, (x, n, r) => {
    x.fillStyle = "#808080";
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 160; i++) {
      x.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.25)";
      x.lineWidth = 1 + r() * 2.5;
      x.beginPath();
      let X = r() * n,
        Y = r() * n;
      x.moveTo(X, Y);
      for (let k = 0; k < 5; k++) {
        X += (r() - 0.5) * 30;
        Y += r() * 30;
        x.lineTo(X, Y);
      }
      x.stroke();
    }
  });
  const wrinkleNormal = normalTex(wrinkleH, 2.2, 1);
  wrinkleNormal.repeat.set(2, 3);

  function blob(r: number) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false })
    );
    m.scale.set(r, 1, r);
    m.renderOrder = -1;
    return m;
  }

  /* =====================================================================
     3. Packaging artwork
     ===================================================================== */
  const PW = 1.34,
    PH = 2.0,
    PD = 0.44;

  function drawFront(c: HTMLCanvasElement, f: FlavourItem, o: { size: number }) {
    const x = c.getContext("2d")!,
      W = c.width,
      H = c.height,
      im = artImg(f.id);
    x.fillStyle = f.color;
    x.fillRect(0, 0, W, H);
    if (im.complete && im.naturalWidth) x.drawImage(im, 0, 0, W, H);
    if (o.size !== 0) {
      const bw = W * 0.47,
        bh = H * 0.07,
        bx = (W - bw) / 2,
        by = H * (f.tpl === "kulambu" ? 0.9055 : f.tpl === "biryani" ? 0.9486 : 0.942) - bh / 2,
        g = x.createLinearGradient(0, by, 0, by + bh);
      g.addColorStop(0, "#F3D88E");
      g.addColorStop(0.5, "#D6A84E");
      g.addColorStop(1, "#B98A35");
      x.fillStyle = g;
      x.beginPath();
      x.roundRect(bx, by, bw, bh, bh / 2);
      x.fill();
      x.fillStyle = "#3B210C";
      x.textAlign = "center";
      x.font = `700 ${Math.round(bh * 0.5)}px ${UF}`;
      x.fillText(`Net Wt: ${SIZES[o.size].label.toUpperCase()}`, W / 2, by + bh * 0.68);
    }
  }

  function drawFrontMaps(c: HTMLCanvasElement, f: FlavourItem, o: { finish: number }) {
    const x = c.getContext("2d")!,
      W = c.width,
      H = c.height,
      im = artImg(f.id);
    x.fillStyle = "rgb(0,90,0)";
    x.fillRect(0, 0, W, H);
    if (o.finish === 2 && im.complete && im.naturalWidth) {
      x.drawImage(im, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H),
        a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const r = a[i],
          g = a[i + 1],
          b = a[i + 2],
          gold = r > 140 && g > 95 && b < 125 && r - b > 55;
        a[i] = 0;
        a[i + 1] = gold ? 60 : 160;
        a[i + 2] = gold ? 255 : 0;
      }
      x.putImageData(d, 0, 0);
    }
  }

  function spaced(x: CanvasRenderingContext2D, t: string, X: number, Y: number, sp: number, align = "left") {
    let w = 0;
    for (const ch of t) w += x.measureText(ch).width + sp;
    w -= sp;
    let cx = align === "center" ? X - w / 2 : align === "right" ? X - w : X;
    for (const ch of t) {
      x.fillText(ch, cx, Y);
      cx += x.measureText(ch).width + sp;
    }
    return w;
  }

  function spacedW(x: CanvasRenderingContext2D, t: string, sp: number) {
    let w = 0;
    for (const ch of t) w += x.measureText(ch).width + sp;
    return w - sp;
  }

  function richWrap(
    x: CanvasRenderingContext2D,
    text: string,
    X: number,
    Y: number,
    maxW: number,
    lh: number,
    sp: number,
    font: string,
    bold: string
  ) {
    const words: [string, boolean][] = [];
    text.split(/(\*\*[^*]+\*\*)/).forEach((seg) => {
      const b = seg.startsWith("**");
      seg
        .replace(/\*\*/g, "")
        .split(" ")
        .forEach((w) => w && words.push([w, b]));
    });
    let cx = X,
      y = Y;
    for (const [w, b] of words) {
      x.font = b ? bold : font;
      const ww = spacedW(x, w, sp),
        gap = spacedW(x, " ", sp) + sp;
      if (cx + ww > X + maxW && cx > X) {
        cx = X;
        y += lh;
      }
      spaced(x, w, cx, y, sp);
      cx += ww + gap;
    }
    return y;
  }

  function goldGrad(x: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#F6E2A0");
    g.addColorStop(0.45, "#D4A64E");
    g.addColorStop(0.55, "#C79A44");
    g.addColorStop(1, "#F1D58C");
    return g;
  }

  function filigree(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, flip: boolean) {
    x.save();
    x.translate(cx, cy);
    x.scale(flip ? -s : s, s);
    x.strokeStyle = "#D9B262";
    x.lineCap = "round";
    const curl = (r: number, a0: number, a1: number, w: number) => {
      x.lineWidth = w;
      x.beginPath();
      x.arc(0, 0, r, a0, a1);
      x.stroke();
    };
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(0, 150);
    x.bezierCurveTo(0, 60, 20, 20, 90, 6);
    x.bezierCurveTo(120, 0, 150, 10, 170, 4);
    x.stroke();
    x.save();
    x.translate(44, 44);
    curl(26, Math.PI * 0.2, Math.PI * 1.9, 2.4);
    x.translate(10, 4);
    curl(12, Math.PI * 1.1, Math.PI * 2.6, 2);
    x.restore();
    x.save();
    x.translate(18, 104);
    curl(14, -Math.PI * 0.5, Math.PI * 1.2, 2);
    x.restore();
    x.save();
    x.translate(112, 22);
    curl(13, Math.PI * 0.7, Math.PI * 2.3, 2);
    x.restore();
    for (const [lx, ly, r] of [
      [70, 70, 6],
      [36, 132, 5],
      [140, 34, 5],
    ]) {
      x.beginPath();
      x.ellipse(lx, ly, r * 1.6, r * 0.7, -0.7, 0, TAU);
      x.fillStyle = "#D9B262";
      x.fill();
    }
    x.restore();
  }

  function shade(hex: string, k: number) {
    const c = new THREE.Color(hex);
    const hsl: any = {};
    c.getHSL(hsl);
    c.setHSL(hsl.h, hsl.s, clamp(hsl.l + k * hsl.l, 0, 1));
    return "#" + c.getHexString();
  }

  function drawBack(c: HTMLCanvasElement, f: FlavourItem, o: { size: number }) {
    const x = c.getContext("2d")!,
      W = c.width,
      k = W / 1024,
      L = LABELS[f.id] || null,
      n = f.name;
    x.save();
    x.scale(k, k);
    const WW = 1024,
      HH = 1536;
    const bg = x.createRadialGradient(WW / 2, HH * 0.42, 120, WW / 2, HH * 0.5, HH * 0.78);
    bg.addColorStop(0, shade(f.color, 0.28));
    bg.addColorStop(1, shade(f.color, -0.38));
    x.fillStyle = bg;
    x.fillRect(0, 0, WW, HH);
    x.globalAlpha = 0.07;
    x.fillStyle = "#F2D79A";
    for (let yy = 0; yy < HH; yy += 64)
      for (let xx = (yy / 64) % 2 ? 32 : 0; xx < WW; xx += 64) {
        x.beginPath();
        x.ellipse(xx, yy, 9, 15, 0, 0, TAU);
        x.fill();
        x.beginPath();
        x.ellipse(xx, yy, 15, 5, 0, 0, TAU);
        x.fill();
      }
    x.globalAlpha = 1;
    x.fillStyle = goldGrad(x, 0, 0, WW, 0);
    x.fillRect(262, 15, 185, 5);
    x.fillRect(710, 15, 190, 5);
    x.fillRect(28, 235, 4, HH - 270);
    x.fillRect(WW - 32, 235, 4, HH - 270);
    filigree(x, 22, 18, 1.15, false);
    filigree(x, WW - 22, 18, 1.15, true);
    const lg = artImg("logo");
    if (lg.complete && lg.naturalWidth) x.drawImage(lg, 360, 40, 300, 300);

    x.fillStyle = goldGrad(x, 692, 265, 692, 357);
    x.beginPath();
    x.roundRect(692, 265, 278, 92, 8);
    x.fill();
    x.strokeStyle = "#8A6420";
    x.lineWidth = 2;
    x.stroke();
    x.fillStyle = "#3A220C";
    x.textAlign = "center";
    x.font = `700 21px ${UF}`;
    x.fillText("STORAGE", 831, 288);
    x.fillRect(700, 296, 262, 1.5);
    x.font = `500 11px ${UF}`;
    x.fillText("Store in a cool, dry place away from direct sunlight.", 831, 314);
    x.fillRect(700, 320, 262, 1);
    x.fillText("Once opened, refrigerate and use within 3 days.", 831, 337);
    x.fillText("Do not freeze after opening.", 831, 351);

    x.fillStyle = "#F5ECD7";
    x.beginPath();
    x.roundRect(55, 382, 930, 1032, 40);
    x.fill();
    x.lineWidth = 6;
    x.strokeStyle = goldGrad(x, 55, 382, 985, 1414);
    x.stroke();
    const fitW = (t: string, w: number, base: number, wt = 400) => {
      let z = base;
      x.font = `${wt} ${z}px ${UF}`;
      while (x.measureText(t).width > w && z > 8) {
        z -= 0.5;
        x.font = `${wt} ${z}px ${UF}`;
      }
    };
    x.textAlign = "left";
    x.fillStyle = "#1E1410";
    x.font = `800 32px ${UF}`;
    spaced(x, "HOW TO PREPARE", 113, 418, 7);
    x.font = `500 21px ${UF}`;
    PREP[f.cat](n).forEach(([t], i) => {
      const s = `${i + 1}.${t}`;
      let sp = 4.5;
      while (spacedW(x, s, sp) > 790 && sp > 0) sp -= 0.5;
      spaced(x, s, 113, 455 + i * 34, sp);
    });
    x.font = `800 19px ${UF}`;
    const uw = spaced(x, "USAGE", 113, 590, 4.5);
    x.font = `italic 500 19px ${UF}`;
    spaced(x, " :  " + USAGE[f.cat].toUpperCase(), 113 + uw + 6, 590, 4.2);
    const fontI = `400 23px ${UF}`,
      boldI = `800 23px ${UF}`;
    let y = richWrap(
      x,
      L
        ? "**Ingredients** :  " + L.ingredients
        : `**Ingredients** :  Full ingredient and allergen declaration for ${n} is printed on every pack and available on request.`,
      101,
      643,
      840,
      38,
      4.4,
      fontI,
      boldI
    );
    x.fillStyle = "#8E2A16";
    y = richWrap(
      x,
      "• : For allergens, see ingredients in bold underline. May contain traces of other Tree Nuts and Milk products. Produced in a facility that handles allergens.",
      106,
      y + 40,
      846,
      25,
      3,
      `400 15px ${UF}`,
      `700 15px ${UF}`
    );
    const top = Math.max(y + 40, 880);

    x.fillStyle = "#FFFFFF";
    x.strokeStyle = goldGrad(x, 110, top, 376, top);
    x.lineWidth = 5;
    x.beginPath();
    x.roundRect(110, top, 266, 384, 8);
    x.fill();
    x.stroke();
    x.fillStyle = "#111";
    x.textAlign = "left";
    if (L && L.nutrition) {
      x.font = `700 25px ${UF}`;
      x.fillText("Nutritional Information", 122, top + 38);
      x.lineWidth = 1;
      x.strokeStyle = "#999";
      x.strokeRect(120, top + 50, 246, 324);
      x.font = `600 11px ${UF}`;
      x.fillText("Servings per pack: 2", 133, top + 64);
      x.fillText("Serving Size: 100g", 133, top + 76);
      x.font = `500 17px ${UF}`;
      x.textAlign = "center";
      x.fillText("Per 100g", 316, top + 75);
      L.nutrition.forEach(([a, b], i) => {
        const yy = top + 86 + i * 24;
        x.fillStyle = "#ccc";
        x.fillRect(120, yy, 246, 1);
        x.fillRect(262, top + 50, 1, 324);
        x.fillStyle = "#111";
        x.textAlign = "left";
        fitW(a, 124, 13);
        x.fillText(a, 130, yy + 17);
        x.textAlign = "center";
        fitW(b, 96, 13);
        x.fillText(b, 314, yy + 17);
      });
    } else {
      x.font = `700 24px ${UF}`;
      x.fillText("In every pack", 126, top + 40);
      const rows = [
        "No artificial additives",
        "No preservatives",
        "Ready in under 30 minutes",
        `Serves about ${SIZES[o.size].serves} per ${SIZES[o.size].label}`,
        "Same taste, every batch",
        "Made in Chennai, India",
      ];
      rows.forEach((r, i) => {
        const yy = top + 82 + i * 50;
        x.fillStyle = "#eee";
        x.fillRect(122, yy + 18, 242, 1);
        x.fillStyle = f.color;
        x.beginPath();
        x.arc(136, yy - 5, 8, 0, TAU);
        x.fill();
        x.strokeStyle = "#fff";
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(131, yy - 5);
        x.lineTo(135, yy - 1);
        x.lineTo(141, yy - 10);
        x.stroke();
        x.fillStyle = "#222";
        x.font = `500 15.5px ${UF}`;
        x.fillText(r, 154, yy);
      });
    }

    const bx = 602,
      by = top + 18;
    x.fillStyle = "#fff";
    x.strokeStyle = goldGrad(x, bx, by, bx + 334, by);
    x.lineWidth = 5;
    x.beginPath();
    x.roundRect(bx, by, 334, 140, 8);
    x.fill();
    x.stroke();
    x.lineWidth = 1;
    x.strokeStyle = "#bbb";
    x.beginPath();
    x.moveTo(bx + 166, by + 8);
    x.lineTo(bx + 166, by + 132);
    for (const yy of [52, 95]) {
      x.moveTo(bx + 6, by + yy);
      x.lineTo(bx + 328, by + yy);
    }
    x.stroke();
    const cells = [
      ["MFG DATE", L ? L.mfg : "See pack"],
      ["BEST BEFORE", "18 months from Mfg"],
      ["BATCH NO.", L ? L.batch : "See pack"],
      ["NET WEIGHT", SIZES[o.size].label.toUpperCase()],
      ["COUNTRY OF ORIGIN", "India"],
      ["FSSAI LIC. NO.", "22423537000456"],
    ];
    x.textAlign = "center";
    cells.forEach(([a, b], i) => {
      const cx = bx + 83 + (i % 2) * 166,
        cy = by + 22 + Math.floor(i / 2) * 43;
      x.fillStyle = "#222";
      x.font = `500 11px ${UF}`;
      x.fillText(a, cx, cy);
      x.font = `${i === 2 || i === 3 ? 700 : 500} 13.5px ${UF}`;
      x.fillText(b, cx, cy + 18);
    });

    const ix = 644,
      iy = by + 170;
    x.fillStyle = "#fff";
    x.strokeStyle = goldGrad(x, ix, iy, ix + 292, iy);
    x.lineWidth = 5;
    x.beginPath();
    x.roundRect(ix, iy, 292, 158, 8);
    x.fill();
    x.stroke();
    x.fillStyle = "#111";
    x.font = `700 23px ${UF}`;
    x.fillText("UK Importer:", ix + 146, iy + 34);
    x.fillStyle = "#999";
    x.fillRect(ix + 22, iy + 27, 30, 1.5);
    x.fillRect(ix + 240, iy + 27, 30, 1.5);
    x.textAlign = "left";
    const rowsI = [
      ["The Culinarian Hospitality (GRANMAAS)", "Abishek Senthilkumar"],
      ["111 Gibbons Road, B75 5HB, United Kingdom"],
      ["info@granmaas.org"],
      ["+44 7436 194653"],
    ];
    rowsI.forEach((r, i) => {
      const yy = iy + 62 + i * 24 + (i ? 8 : 0);
      x.strokeStyle = "#B08A3E";
      x.lineWidth = 1.6;
      x.beginPath();
      x.arc(ix + 30, yy - 4, 7, 0, TAU);
      x.stroke();
      x.fillStyle = "#111";
      fitW(r[0], 232, 11.5, i ? 400 : 700);
      x.fillText(r[0], ix + 48, yy);
      if (r[1]) {
        x.font = `400 10.5px ${UF}`;
        x.fillText(r[1], ix + 48, yy + 13);
      }
    });

    x.fillStyle = "#1E1410";
    richWrap(
      x,
      "**Manufactured & Exported by** :  **THE CULINARIAN HOSPITALITY**, Door No. 12/29, (K.K Complex) 1st Floor, Choolaimedu High Road, Choolaimedu, Chennai - 600 094. TamilNadu, India",
      101,
      Math.max(top + 414, 1300),
      840,
      28,
      4,
      `400 17px ${UF}`,
      `800 17px ${UF}`
    );
    x.fillStyle = "#F2E3C0";
    x.font = `400 17px ${UF}`;
    x.textAlign = "center";
    spaced(x, "•  Product of India", WW / 2, 1474, 4, "center");
    x.restore();
  }

  function drawBase(c: HTMLCanvasElement, f: FlavourItem) {
    const x = c.getContext("2d")!;
    x.fillStyle = f.color;
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(201,160,74,.5)";
    x.fillRect(0, c.height / 2 - 2, c.width, 4);
  }

  const productMats: any[] = [];
  const matLRU: number[] = [];
  const MAT_MAX = isTouch ? 9 : 14;

  function makeMats(i: number) {
    const cv = { front: makeCanvas(680, 1020), back: makeCanvas(720, 1080), base: makeCanvas(256, 128) };
    const tex: Record<string, any> = {},
      mats: Record<string, any> = {};
    for (const k of ["front", "back", "base"] as const) {
      tex[k] = canvasTex(cv[k]);
      mats[k] = new THREE.MeshPhysicalMaterial({
        map: tex[k],
        roughness: 0.42,
        normalMap: wrinkleNormal,
        normalScale: new THREE.Vector2(0.025, 0.025),
        clearcoat: 0.45,
        clearcoatRoughness: 0.05,
        specularIntensity: 0.45,
        envMapIntensity: 0.8,
      });
    }
    const fx = makeCanvas(340, 510),
      fxTex = new THREE.CanvasTexture(fx);
    mats.front.roughnessMap = fxTex;
    mats.front.metalnessMap = fxTex;
    return { cv, tex, mats, fx, fxTex, refl: null };
  }

  function getMats(i: number) {
    let p = productMats[i];
    const k = matLRU.indexOf(i);
    if (k >= 0) matLRU.splice(k, 1);
    matLRU.push(i);
    if (p) return p;
    p = productMats[i] = makeMats(i);
    paintProduct(i);
    for (let g = 0; matLRU.length > MAT_MAX && g < matLRU.length; ) {
      const j = matLRU[g],
        near = Math.abs(j - car.cur) < 4 && S.P > 6.3;
      if (j === S.sel || j === i || near) {
        g++;
        continue;
      }
      matLRU.splice(g, 1);
      releaseMats(j);
    }
    return p;
  }

  function releaseMats(j: number) {
    const p = productMats[j];
    if (!p) return;
    for (const k in p.tex) p.tex[k].dispose();
    p.fxTex.dispose();
    for (const m of Object.values(p.mats) as any[]) m.dispose();
    if (p.refl) p.refl.forEach((m: any) => m.dispose());
    productMats[j] = null;
    const it = carItems[j];
    if (it) {
      it.ready = false;
      it.box.material = carPH;
      it.refl.material = carPH;
    }
  }

  function paintProduct(i: number) {
    const f = FLAVOURS[i],
      o = cust[i],
      p = productMats[i];
    if (!p) return;
    drawFront(p.cv.front, f, o);
    drawFrontMaps(p.fx, f, o);
    p.fxTex.needsUpdate = true;
    drawBack(p.cv.back, f, o);
    drawBase(p.cv.base, f);
    for (const k in p.tex) p.tex[k].needsUpdate = true;
    applyFinish(i);
  }

  function applyFinish(i: number) {
    const fin = cust[i].finish;
    if (!productMats[i]) return;
    for (const m of Object.values(productMats[i].mats) as any[]) {
      const fr = m === productMats[i].mats.front;
      if (fin === 0) Object.assign(m, { roughness: fr ? 2.6 : 0.7, metalness: 0, clearcoat: 0 });
      if (fin === 1) Object.assign(m, { roughness: fr ? 1.5 : 0.5, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.3 });
      if (fin === 2) Object.assign(m, { roughness: fr ? 1.4 : 0.45, metalness: fr ? 1 : 0, clearcoat: 0.4, clearcoatRoughness: 0.12 });
      m.needsUpdate = true;
    }
  }
  const FACE_KEYS = ["front", "back", "base"] as const;

  /* =====================================================================
     4. Hero pack — pouch geometry & panels
     ===================================================================== */
  const edgeMat = stdMat({
    color: 0xe9e5dc,
    roughness: 0.85,
    normalMap: paperNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
  });
  const boxRig = new THREE.Group(),
    boxSpin = new THREE.Group();
  boxRig.add(boxSpin);
  scene.add(boxRig);

  function pouchParts() {
    const NU = 40,
      NV = 60;
    const half = (u: number, v: number) => {
      const side = Math.pow(sstep(0, 0.13, u) * sstep(0, 0.13, 1 - u), 0.5),
        top = 1 - sstep(0.79, 0.9, v);
      return (
        0.0035 +
        side *
          top *
          (0.055 + 0.165 * Math.pow(1 - v, 2.3)) *
          (1 + 0.006 * Math.sin(u * 23 + v * 17) * Math.sin(v * 31))
      );
    };
    const shell = (sign: number) => {
      const pos: number[] = [],
        uv: number[] = [],
        idx: number[] = [];
      for (let j = 0; j <= NV; j++)
        for (let i = 0; i <= NU; i++) {
          const u = i / NU,
            v = j / NV;
          pos.push((u - 0.5) * PW, (v - 0.5) * PH, sign * half(u, v));
          uv.push(sign > 0 ? u : 1 - u, v);
        }
      for (let j = 0; j < NV; j++)
        for (let i = 0; i < NU; i++) {
          const a = j * (NU + 1) + i,
            b = a + 1,
            c = a + NU + 1,
            d = c + 1;
          if (sign > 0) idx.push(a, b, d, a, d, c);
          else idx.push(a, d, b, a, c, d);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    const sh = new THREE.Shape();
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      i ? sh.lineTo((u - 0.5) * PW, half(u, 0)) : sh.moveTo((u - 0.5) * PW, half(u, 0));
    }
    for (let i = NU; i >= 0; i--) {
      const u = i / NU;
      sh.lineTo((u - 0.5) * PW, -half(u, 0));
    }
    const base = new THREE.ShapeGeometry(sh, 4);
    base.rotateX(Math.PI / 2);
    base.translate(0, -PH / 2, 0);
    const uvB = base.attributes.uv;
    for (let i = 0; i < uvB.count; i++) uvB.setXY(i, uvB.getX(i) / PW + 0.5, uvB.getY(i) / 0.5 + 0.5);
    const front = shell(1),
      back = shell(-1);
    return { front, back, base, merged: mergeGeometries([front, back, base], true) };
  }

  const POUCH = pouchParts();
  const PANELS = [
    { key: "front", geo: POUCH.front, n: [0, 0, 1] },
    { key: "back", geo: POUCH.back, n: [0, 0, -1] },
    { key: "base", geo: POUCH.base, n: [0, -1, 0] },
  ].map((d) => {
    const mesh = new THREE.Mesh(d.geo, edgeMat);
    mesh.castShadow = true;
    boxSpin.add(mesh);
    return { mesh, d, rest: new THREE.Vector3(), n: new THREE.Vector3(...d.n), ph: rnd(0, TAU) };
  });
  const boxShadow = blob(2.6);
  scene.add(boxShadow);
  function setHeroMats(i: number) {
    const pm = getMats(i);
    for (const p of PANELS) p.mesh.material = pm.mats[p.d.key];
  }
  const pickBox = PANELS.map((p) => p.mesh);

  /* =====================================================================
     5. Spice geometry & materials
     ===================================================================== */
  function tint(g: any, fn: (x: number, y: number, z: number) => [number, number, number]) {
    const p = g.attributes.position,
      c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const k = fn(p.getX(i), p.getY(i), p.getZ(i));
      c[i * 3] = k[0];
      c[i * 3 + 1] = k[1];
      c[i * 3 + 2] = k[2];
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return g;
  }

  function chilliGeometry() {
    const L = 0.4,
      pts: any[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      let r;
      if (t < 0.86) r = 0.056 * Math.pow(Math.sin(Math.PI * 0.5 * Math.min(1, Math.pow(t / 0.86, 0.55))), 0.9) * (1 - 0.25 * Math.pow(t / 0.86, 6));
      else if (t < 0.91) r = 0.05 - (t - 0.86) * 0.5;
      else r = 0.009;
      pts.push(new THREE.Vector2(Math.max(r, 0.0015), t * L));
    }
    const g = new THREE.LatheGeometry(pts, 22);
    g.translate(0, -L / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const t = (y + L / 2) / L,
        a = Math.atan2(z, x);
      const wr = t < 0.86 ? 1 + 0.09 * Math.sin(a * 6 + t * 23) * Math.sin(t * 37 + a * 2) : 1;
      x *= wr;
      z *= wr * 0.62;
      x += Math.pow(1 - t, 2) * 0.09;
      z += Math.sin(t * 5) * 0.01;
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return tint(g, (_x, y) => {
      const t = (y + L / 2) / L;
      if (t > 0.9) return [0.16, 0.13, 0.05];
      if (t > 0.855) return [0.09, 0.07, 0.02];
      const k = 0.75 + 0.25 * t;
      return [0.43 * k, 0.018 * k, 0.012];
    });
  }

  function starGeometry() {
    const parts: any[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + (Math.random() - 0.5) * 0.12,
        len = 0.06 + Math.random() * 0.012;
      const pod = new THREE.SphereGeometry(1, 14, 10),
        pp = pod.attributes.position;
      for (let k = 0; k < pp.count; k++) {
        let x = pp.getX(k),
          y = pp.getY(k),
          z = pp.getZ(k);
        if (y > 0.2) y = 0.2 + (y - 0.2) * 0.3 - Math.exp(-z * z * 30) * 0.35;
        x = x * len;
        y = y * 0.022;
        z = z * 0.021 * (1 - 0.4 * Math.pow(x / len, 2));
        pp.setXYZ(k, x + len * 0.95, y, z);
      }
      pod.computeVertexNormals();
      tint(pod, (_x, y) => (y > 0.002 ? [0.14, 0.055, 0.02] : [0.2, 0.085, 0.03]));
      pod.rotateY(-a);
      parts.push(pod);
      const seed = new THREE.SphereGeometry(1, 10, 8);
      seed.scale(0.016, 0.009, 0.009);
      seed.translate(len * 0.95, 0.005, 0);
      tint(seed, () => [0.5, 0.3, 0.1]);
      seed.rotateY(-a);
      parts.push(seed);
    }
    const hub = new THREE.SphereGeometry(0.02, 12, 8);
    hub.scale(1, 0.9, 1);
    tint(hub, () => [0.12, 0.05, 0.02]);
    parts.push(hub);
    for (const q of parts) q.deleteAttribute("uv");
    return mergeGeometries(parts.map((q) => q.toNonIndexed()));
  }

  function cinnamonGeometry() {
    const sh = new THREE.Shape(),
      turns = 1.7,
      N = 70,
      R0 = 0.03,
      th = 0.0035;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * turns * TAU,
        r = R0 - a * 0.0016;
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      i ? sh.lineTo(x, y) : sh.moveTo(x, y);
    }
    for (let i = N; i >= 0; i--) {
      const a = (i / N) * turns * TAU,
        r = R0 - a * 0.0016 - th;
      sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, steps: 8, bevelEnabled: false, curveSegments: 1 });
    g.center();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      p.setX(i, p.getX(i) * (1 + 0.06 * Math.sin(z * 31)));
    }
    g.computeVertexNormals();
    g.rotateX(Math.PI / 2);
    return g;
  }

  function leafGeometry(len = 0.3, w = 0.07) {
    const s = new THREE.Shape();
    s.moveTo(-len / 2, 0);
    s.quadraticCurveTo(-len * 0.05, w * 1.55, len / 2, 0);
    s.quadraticCurveTo(-len * 0.05, -w * 1.55, -len / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 18 });
    g.center();
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i),
        Z = p.getZ(i),
        u = Z / w;
      p.setY(
        i,
        p.getY(i) +
          Math.abs(u) * 0.014 +
          Math.pow(X / len, 2) * 0.03 -
          Math.exp(-u * u * 60) * 0.004 +
          Math.max(0, Math.sin(X * 46 - Math.abs(Z) * 70)) * 0.0018
      );
    }
    g.computeVertexNormals();
    return g;
  }

  function cardamomGeometry() {
    const g = new THREE.SphereGeometry(0.045, 18, 14),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i);
      const a = Math.atan2(v.y, v.x),
        zt = v.z / 0.045;
      const k = (1 + Math.cos(a * 3) * 0.1 + Math.sin(a * 17 + zt * 9) * 0.015) * (1 - 0.25 * zt * zt);
      p.setXYZ(i, v.x * k, v.y * k, v.z * 1.85 + (zt > 0.95 ? 0.012 : 0));
    }
    g.computeVertexNormals();
    return g;
  }

  function pepperGeometry() {
    const g = new THREE.IcosahedronGeometry(0.034, 4),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i),
        n = v.clone().normalize();
      const w =
        Math.sin(n.x * 21 + Math.sin(n.y * 13) * 2) *
        Math.sin(n.y * 19 + Math.sin(n.z * 11) * 2) *
        Math.sin(n.z * 23 + n.x * 7);
      v.multiplyScalar(1 + w * 0.1);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }

  function cuminGeometry() {
    const g = new THREE.CapsuleGeometry(0.0085, 0.036, 4, 12),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.atan2(z, x),
        k = 1 + 0.14 * Math.cos(a * 9);
      p.setXYZ(i, x * k + Math.pow(y / 0.03, 2) * 0.006, y, z * k);
    }
    g.computeVertexNormals();
    return g;
  }

  function corianderGeometry() {
    const g = new THREE.SphereGeometry(0.024, 28, 18),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.atan2(z, x),
        k = 1 + 0.045 * Math.pow(Math.abs(Math.cos(a * 5)), 3);
      p.setXYZ(i, x * k, y * 0.94, z * k);
    }
    g.computeVertexNormals();
    return g;
  }

  const SPICE_TYPES: Record<string, any> = {
    chilli: { n: 14, geo: chilliGeometry(), mat: stdMat({ color: 0xffffff, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3, vertexColors: true, normalMap: wrinkleNormal, normalScale: new THREE.Vector2(0.9, 0.9), sheen: 0.3, sheenColor: new THREE.Color(0xff6a40) }), col: "#B3170E" },
    pepper: { n: 50, geo: pepperGeometry(), mat: stdMat({ color: 0x241a14, roughness: 0.7, clearcoat: 0.15 }), col: "#2a201a" },
    cardamom: { n: 20, geo: cardamomGeometry(), mat: new THREE.MeshStandardMaterial({ color: 0x8a9a4a, roughness: 0.72, normalMap: wrinkleNormal, normalScale: new THREE.Vector2(0.6, 0.6) }), col: "#8a9a4a" },
    anise: { n: 10, geo: starGeometry(), mat: stdMat({ color: 0xffffff, vertexColors: true, roughness: 0.62, normalMap: barkNormal, normalScale: new THREE.Vector2(0.5, 0.5), clearcoat: 0.15 }), col: "#6a3618" },
    cinnamon: { n: 8, geo: cinnamonGeometry(), mat: new THREE.MeshStandardMaterial({ color: 0x9a5a2c, side: THREE.DoubleSide, roughness: 0.85, normalMap: barkNormal, normalScale: new THREE.Vector2(1.2, 1.2) }), col: "#9a5a2c" },
    bay: { n: 12, geo: leafGeometry(), mat: stdMat({ color: 0x6d7a3a, roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color(0xc9d08a), side: THREE.DoubleSide }), col: "#6d7a3a" },
    cumin: { n: 60, geo: cuminGeometry(), mat: new THREE.MeshStandardMaterial({ color: 0x7d6038, roughness: 0.82 }), col: "#8a6a3e" },
    coriander: { n: 40, geo: corianderGeometry(), mat: new THREE.MeshStandardMaterial({ color: 0xb09358, roughness: 0.78 }), col: "#b59a62" },
  };

  /* =====================================================================
     6. Spice cloud
     ===================================================================== */
  const spiceRoot = new THREE.Group();
  scene.add(spiceRoot);
  const cloud: any[] = [];
  {
    const R = mulberry(42);
    let band = 0;
    for (const [type, T] of Object.entries(SPICE_TYPES)) {
      const n = T.n,
        mesh = new THREE.InstancedMesh(T.geo, T.mat, n);
      for (let i = 0; i < n; i++) {
        const k = 0.74 + R() * 0.4,
          c = new THREE.Color(k * (1 + (R() - 0.5) * 0.12), k * (1 + (R() - 0.5) * 0.1), k * (1 + (R() - 0.5) * 0.14));
        mesh.setColorAt(i, c);
      }
      mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      mesh.userData.type = type;
      const d = {
        type,
        T,
        mesh,
        n,
        pos: new Float32Array(n * 3),
        vel: new Float32Array(n * 3),
        inBox: new Float32Array(n * 3),
        a: new Float32Array(n),
        r: new Float32Array(n),
        y: new Float32Array(n),
        k: new Float32Array(n),
        rot: new Float32Array(n * 6),
        pop: new Float32Array(n),
        size: new Float32Array(n),
        fg: new Uint8Array(n),
        kx: new Float32Array(n),
        kz: new Float32Array(n),
        kd: new Float32Array(n),
      };
      const big = type === "chilli" || type === "anise" || type === "cinnamon" || type === "bay";
      for (let i = 0; i < n; i++) {
        d.inBox[i * 3] = (R() - 0.5) * PW * 0.75;
        d.inBox[i * 3 + 1] = (R() - 0.5) * PH * 0.8;
        d.inBox[i * 3 + 2] = (R() - 0.5) * PD * 0.6;
        d.a[i] = R() * TAU;
        const g = (R() + R() + R()) / 3 - 0.5;
        d.r[i] = 2.0 + band * 0.17 + g * 1.4;
        d.y[i] = ((R() + R()) / 2 - 0.5) * 1.7;
        if (R() < 0.07) {
          d.fg[i] = 1;
          d.r[i] = 1.4 + R() * 1.4;
          d.y[i] = (R() - 0.5) * 2.4;
        }
        d.k[i] = 22 + R() * 30;
        for (let j = 0; j < 3; j++) {
          d.rot[i * 6 + j] = R() * TAU;
          d.rot[i * 6 + 3 + j] = (R() - 0.5) * (big ? 0.9 : 2);
        }
        d.size[i] = (big ? 1.25 : 1.6) * (0.8 + R() * 0.4);
        d.pos.set(d.inBox.subarray(i * 3, i * 3 + 3), i * 3);
      }
      band++;
      spiceRoot.add(mesh);
      cloud.push(d);
    }
  }
  const comp = { rot: 0, vel: 0 };
  const ptrRay = new THREE.Ray();
  const _m4 = new THREE.Matrix4(),
    _q = new THREE.Quaternion(),
    _e = new THREE.Euler(),
    _v = new THREE.Vector3(),
    _v2 = new THREE.Vector3(),
    _s = new THREE.Vector3();
  let repelBoost = 0;
  const _c1 = new THREE.Color();
  const pour = { t: 0, spout: new THREE.Vector3(), dir: new THREE.Vector3(1, 0, 0), stirW: 0 };
  for (const d of cloud) {
    const R = mulberry(d.n * 7 + 3);
    for (let i = 0; i < d.n; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()) * 0.85;
      d.kx[i] = Math.cos(a) * r;
      d.kz[i] = Math.sin(a) * r;
      d.kd[i] = R() * 0.55;
    }
  }

  function updateCloud(dt: number, e: number, c: number, vis: number, t: number, rain = 0, level = 0.3) {
    const anyVis = vis > 0.002;
    const tilt = 0.34,
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const o = ptrRay.origin,
      dir = ptrRay.direction;
    const R = 0.7 + repelBoost * 1.2,
      KR = 10 + repelBoost * 40;
    for (const d of cloud) {
      d.mesh.visible = anyVis;
      if (!anyVis) {
        d.pos.set(d.inBox);
        d.vel.fill(0);
        continue;
      }
      const rr = d.rot;
      if (rain > 0) {
        if (!d.st || pour.t < (d.lastT || 0)) {
          d.st = new Uint8Array(d.n);
          d.tl = new Float32Array(d.n);
        }
        d.lastT = pour.t;
        const surf = KY + level,
          kr = kRadiusAt(level) * 0.93,
          G = -22;
        const big = d.type === "chilli" || d.type === "anise" || d.type === "cinnamon" || d.type === "bay" || d.type === "cardamom";
        for (let i = 0; i < d.n; i++) {
          const i3 = i * 3,
            em = 1.05 + (d.kd[i] / 0.55) * 2.0;
          let stVal = d.st[i];
          if (stVal === 0 && pour.t >= em && pour.t < 3.3) {
            stVal = 1;
            const a = d.kx[i] / 0.85,
              b = d.kz[i] / 0.85;
            d.pos[i3] = pour.spout.x + b * 0.06;
            d.pos[i3 + 1] = pour.spout.y + a * 0.04;
            d.pos[i3 + 2] = pour.spout.z + a * 0.12;
            const sp = 0.7 + (a * a + b * b) * 0.35;
            d.vel[i3] = pour.dir.x * sp + b * 0.22;
            d.vel[i3 + 1] = pour.dir.y * sp + a * 0.1;
            d.vel[i3 + 2] = pour.dir.z * sp + a * 0.3;
          }
          if (stVal === 1) {
            d.vel[i3 + 1] += G * dt;
            d.pos[i3] += d.vel[i3] * dt;
            d.pos[i3 + 1] += d.vel[i3 + 1] * dt;
            d.pos[i3 + 2] += d.vel[i3 + 2] * dt;
            if (d.pos[i3 + 1] <= surf + 0.01) {
              const r = Math.hypot(d.pos[i3], d.pos[i3 + 2]);
              if (r > kr) {
                const k = kr / r;
                d.pos[i3] *= k;
                d.pos[i3 + 2] *= k;
              }
              d.pos[i3 + 1] = surf + 0.01;
              stVal = 2;
              d.tl[i] = pour.t;
              if (big && i % 4 === 0) kGravyMat.userData.u.uPulse.value = Math.max(kGravyMat.userData.u.uPulse.value, 0.25);
            }
          }
          let sc = 0,
            rotT = pour.t;
          if (stVal === 1) sc = 1;
          if (stVal === 2) {
            const age = pour.t - d.tl[i],
              sinkK = sstep(big ? 2.2 : 0.35, big ? 4.4 : 1.4, age);
            const r = Math.hypot(d.pos[i3], d.pos[i3 + 2]),
              w = pour.stirW * 0.45 * (1 - r / 1.4) * dt;
            const cw = Math.cos(w),
              sw = Math.sin(w),
              x = d.pos[i3],
              z = d.pos[i3 + 2];
            d.pos[i3] = x * cw - z * sw;
            d.pos[i3 + 2] = x * sw + z * cw;
            d.pos[i3 + 1] = surf + 0.012 - sinkK * 0.05 + Math.sin(t * 2 + i) * 0.004;
            sc = 1 - sinkK;
            rotT = d.tl[i];
            if (sinkK >= 1) stVal = 3;
          }
          d.st[i] = stVal;
          const i6 = i * 6;
          _e.set(rr[i6] + rotT * rr[i6 + 3] * 3, rr[i6 + 1] + rotT * rr[i6 + 4] * 3, rr[i6 + 2] + rotT * rr[i6 + 5] * 3);
          _q.setFromEuler(_e);
          _v.set(d.pos[i3], d.pos[i3 + 1], d.pos[i3 + 2]);
          _s.setScalar(Math.max(sc * d.size[i] * 0.62, 1e-4));
          d.mesh.setMatrixAt(i, _m4.compose(_v, _q, _s));
        }
        d.mesh.instanceMatrix.needsUpdate = true;
        continue;
      }
      for (let i = 0; i < d.n; i++) {
        const i3 = i * 3;
        const a = d.a[i] + comp.rot + t * (d.fg[i] ? 0.015 : 0.04);
        let cx = Math.cos(a) * d.r[i],
          cz = Math.sin(a) * d.r[i],
          cy = d.y[i] + Math.sin(a * 2 + i) * 0.18;
        if (!d.fg[i]) {
          const y2 = cy * ct - cz * st,
            z2 = cy * st + cz * ct;
          cy = y2;
          cz = z2;
        } else cz += 1.6;
        if (c > 0) {
          const k = c * c;
          cy -= k * (7 + d.kd[i] * 4);
          cx *= 1 - k * 0.35;
          cz *= 1 - k * 0.35;
        }
        const bx = d.inBox[i3],
          by = d.inBox[i3 + 1] + boxRig.position.y,
          bz = d.inBox[i3 + 2];
        const tx = lerp(bx, cx, e),
          ty = lerp(by, cy, e),
          tz = lerp(bz, cz, e);
        const px = d.pos[i3],
          py = d.pos[i3 + 1],
          pz = d.pos[i3 + 2];
        const kk = d.k[i] * 0.45;
        let fx = kk * (tx - px),
          fy = kk * (ty - py),
          fz = kk * (tz - pz);
        const vx = px - o.x,
          vy = py - o.y,
          vz = pz - o.z,
          tp = vx * dir.x + vy * dir.y + vz * dir.z;
        const qx = vx - dir.x * tp,
          qy = vy - dir.y * tp,
          qz = vz - dir.z * tp,
          dist = Math.hypot(qx, qy, qz);
        if (dist < R && e > 0.3) {
          const f = (((R - dist) / R) * KR) / (dist + 0.15);
          fx += qx * f;
          fy += qy * f;
          fz += qz * f;
        }
        const damp = 2 * Math.sqrt(kk);
        d.vel[i3] += (fx - damp * d.vel[i3]) * dt;
        d.vel[i3 + 1] += (fy - damp * d.vel[i3 + 1]) * dt;
        d.vel[i3 + 2] += (fz - damp * d.vel[i3 + 2]) * dt;
        d.pos[i3] += d.vel[i3] * dt;
        d.pos[i3 + 1] += d.vel[i3 + 1] * dt;
        d.pos[i3 + 2] += d.vel[i3 + 2] * dt;
        d.pop[i] *= Math.exp(-dt * 2.5);
        const sc = d.size[i] * vis * (1 + d.pop[i] * 0.5);
        const i6 = i * 6;
        _e.set(rr[i6] + t * rr[i6 + 3] * 0.5, rr[i6 + 1] + t * rr[i6 + 4] * 0.5, rr[i6 + 2] + t * rr[i6 + 5] * 0.5);
        _q.setFromEuler(_e);
        _v.set(d.pos[i3], d.pos[i3 + 1], d.pos[i3 + 2]);
        _s.setScalar(Math.max(sc, 1e-4));
        d.mesh.setMatrixAt(i, _m4.compose(_v, _q, _s));
      }
      d.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /* =====================================================================
     7. Gravy shader
     ===================================================================== */
  // Layered sines read as liquid at this scale and compile instantly, unlike simplex noise.
  const NOISE = `
float snoise(vec3 v){return .5*sin(v.x*2.1+1.3*sin(v.z*1.7+v.y))+.3*sin(v.z*2.9-v.x*1.1+v.y*1.9)+.2*sin(v.x*4.3+v.z*3.7-v.y*2.3);}
`;

  const gravyNoise = (() => {
    const N = 256,
      c = makeCanvas(N, N),
      x = c.getContext("2d")!,
      img = x.createImageData(N, N),
      R = mulberry(77);
    [6, 14, 34, 64].forEach((cells, ch) => {
      const g = Array.from({ length: cells * cells }, () => R());
      for (let y = 0; y < N; y++)
        for (let X = 0; X < N; X++) {
          const u = (X / N) * cells,
            v = (y / N) * cells,
            i = Math.floor(u),
            j = Math.floor(v),
            fu = sm(u - i),
            fv = sm(v - j),
            at = (a: number, b: number) => g[(b % cells) * cells + (a % cells)];
          img.data[(y * N + X) * 4 + ch] = 255 * lerp(lerp(at(i, j), at(i + 1, j), fu), lerp(at(i, j + 1), at(i + 1, j + 1), fu), fv);
        }
    });
    const t = new THREE.DataTexture(new Uint8Array(img.data.buffer), N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  })();

  function makeGravyMat(surface: boolean, amp: number) {
    const m = stdMat({
      color: 0xc9471b,
      roughness: 0.24,
      clearcoat: 0.55,
      clearcoatRoughness: 0.08,
      sheen: 0.08,
      sheenColor: new THREE.Color(0xffc49a),
      sheenRoughness: 0.6,
    });
    const u = {
      uTime: { value: 0 },
      uNoise: { value: gravyNoise },
      uAmp: { value: amp },
      uPoint: { value: new THREE.Vector3(9, 9, 9) },
      uPulse: { value: 0 },
      uPull: { value: new THREE.Vector3() },
      uSwirl: { value: 0 },
      uSwirlAmt: { value: 0 },
      uBoil: { value: 0 },
      uCream: { value: 0 },
      uCreamCol: { value: new THREE.Color(0xf6ead3) },
    };
    m.userData.u = u;
    m.customProgramCacheKey = () => (surface ? "gravy-surface" : "gravy-blob");
    m.onBeforeCompile = (sh: any) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
      uniform float uTime,uAmp,uPulse,uSwirl,uSwirlAmt,uBoil; uniform vec3 uPoint,uPull; varying vec3 vObj;
      ${NOISE}
      float dispF(vec3 p){
        float d = snoise(p*1.6 + vec3(0., uTime*.35, uTime*.2))*uAmp + snoise(p*3.1 - vec3(uTime*.3))*uAmp*.22;
        float r = distance(p, uPoint);
        d += sin(r*18. - uTime*9.)*exp(-r*3.)*uPulse*.07;
        d += max(0., snoise(p*5. + vec3(0., uTime*1.7, 0.)) - .5)*uBoil*.09;
        ${surface ? "float rr=length(p.xz); float a=atan(p.z,p.x); d += sin(a*3. + rr*9. - uSwirl)*uSwirlAmt*.03*smoothstep(0.,.4,rr);" : ""}
        return d;
      }
      vec3 dispP(vec3 p, vec3 n){
        vec3 q = p + n*dispF(p);
        ${surface ? "" : "float pl=length(uPull); if(pl>.0001){ vec3 pd=uPull/pl; float w=pow(max(0.,dot(normalize(p),pd)),3.); q += uPull*w; }"}
        return q;
      }`
        )
        .replace(
          "#include <beginnormal_vertex>",
          `
      vec3 n0 = normalize(normal);
      vec3 tA = normalize(cross(n0, abs(n0.y) < .99 ? vec3(0.,1.,0.) : vec3(1.,0.,0.)));
      vec3 bA = cross(n0, tA);
      vec3 gp0 = dispP(position, n0);
      vec3 gp1 = dispP(position + tA*.012, n0);
      vec3 gp2 = dispP(position + bA*.012, n0);
      vec3 objectNormal = normalize(cross(gp1 - gp0, gp2 - gp0));
      vObj = position;`
        )
        .replace("#include <begin_vertex>", "vec3 transformed = gp0;");
      sh.fragmentShader = sh.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
      uniform float uTime,uCream,uSwirl; uniform vec3 uCreamCol; uniform sampler2D uNoise; varying vec3 vObj;`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
      vec2 gp = vObj.xz + vObj.y*.35;
      vec4 nA = texture2D(uNoise, gp*.22 + uTime*.006);
      vec4 nB = texture2D(uNoise, gp*.41 - uTime*.004);
      float nz = nA.r*2. - 1.;
      diffuseColor.rgb *= .72 + .22*nz;
      float rr = length(vObj.xz); float a = atan(vObj.z, vObj.x);
      float sw = sin(a*2. + rr*${surface ? "11." : "5."} - uSwirl*.6 + nz*1.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, uCreamCol, smoothstep(.9,.985,sw)*uCream*.85);
      float oil = smoothstep(.66,.86, nA.g);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.3,.95,.5), oil*.35);
      float fleck = smoothstep(.76,.92, nB.b);
      diffuseColor.rgb *= mix(1., .42, fleck*.8);
      float seed = smoothstep(.84,.95, nB.a);
      float edge = smoothstep(.72, 1., rr);
      diffuseColor.rgb *= mix(1., .6, edge);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.25,.72,.35), edge*.5*(.6+.4*nz));
      diffuseColor.rgb *= .9 + .1*nB.r;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55,.36,.16), seed*.6);`
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor * mix(1.6, .35, oil) * (1. + fleck*.8), .04, 1.);`
        );
    };
    return m;
  }

  const gravyBlobMat = makeGravyMat(false, 0.045);
  const gravyBlob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), gravyBlobMat);
  gravyBlob.castShadow = true;
  scene.add(gravyBlob);
  const blobShadow = blob(2.4);
  scene.add(blobShadow);
  const pull = { v: new THREE.Vector3(), vel: new THREE.Vector3(), target: new THREE.Vector3(), held: false, anchor: new THREE.Vector3() };

  /* =====================================================================
     8. Kitchen
     ===================================================================== */
  const kitchen = new THREE.Group();
  scene.add(kitchen);
  const iron = stdMat({
    color: 0xffffff,
    map: ironColor,
    metalness: 0.82,
    roughness: 0.62,
    roughnessMap: ironRough,
    normalMap: ironNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  const brassRough = ironRough.clone();
  brassRough.repeat.set(1, 1);
  const brass = stdMat({
    color: 0xc4964a,
    metalness: 1,
    roughness: 0.5,
    roughnessMap: brassRough,
    normalMap: ironNormal,
    normalScale: new THREE.Vector2(0.15, 0.15),
  });
  const kProfile: any[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    kProfile.push(new THREE.Vector2(1.25 * t + 0.0001, 0.6 * Math.pow(t, 1.8)));
  }
  kProfile.push(new THREE.Vector2(1.31, 0.63), new THREE.Vector2(1.31, 0.67), new THREE.Vector2(1.24, 0.665));
  for (let i = 18; i >= 0; i--) {
    const t = i / 18;
    kProfile.push(new THREE.Vector2(1.19 * t + 0.0001, 0.05 + 0.58 * Math.pow(t, 1.8)));
  }
  const kadaiGeo = new THREE.LatheGeometry(kProfile, 64);
  const kadaiRig = new THREE.Group();
  kitchen.add(kadaiRig);
  const kadai = new THREE.Mesh(kadaiGeo, iron);
  kadai.castShadow = true;
  kadai.material.side = THREE.DoubleSide;
  kadaiRig.add(kadai);
  for (const s of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 12, 28, Math.PI), brass);
    h.position.set(s * 1.36, 0.6, 0);
    h.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    h.castShadow = true;
    kadaiRig.add(h);
  }
  const kGravyMat = makeGravyMat(true, 0.02);
  kGravyMat.roughness = 0.34;
  kGravyMat.clearcoat = 0.4;
  kGravyMat.clearcoatRoughness = 0.14;
  kGravyMat.sheen = 0;
  const kGravy = new THREE.Mesh(new THREE.RingGeometry(0.0005, 1, 64, 14).rotateX(-Math.PI / 2), kGravyMat);
  kGravy.receiveShadow = true;
  kadaiRig.add(kGravy);
  const kRadiusAt = (y: number) => 1.19 * Math.pow(clamp((y - 0.05) / 0.58, 0, 1), 1 / 1.8);
  const cookState = { level: 0.3 };

  const burner = new THREE.Group();
  kitchen.add(burner);
  burner.position.set(0, TABLE, 0);
  const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 14, 48).rotateX(Math.PI / 2), iron);
  bRing.position.y = 0.12;
  bRing.castShadow = true;
  burner.add(bRing);
  const bBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.95, 0.1, 48),
    stdMat({ color: 0x1b1b1b, metalness: 0.6, roughness: 0.5 })
  );
  bBase.position.y = 0.05;
  bBase.castShadow = true;
  bBase.receiveShadow = true;
  burner.add(bBase);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.05), iron);
    const a = (i / 4) * TAU + Math.PI / 4;
    s.position.set(Math.cos(a) * 0.72, 0.32, Math.sin(a) * 0.72);
    s.rotation.y = -a;
    burner.add(s);
  }
  const mkFlameMat = (base: string, tip: string, alpha: string) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader:
        "varying float vY; varying vec3 vN, vV; uniform float uTime; void main(){ vY=position.y/.24+.5; vec3 p=position; float id=float(gl_InstanceID); p.x+=sin(uTime*17.+id*2.3+position.y*24.)*.014*vY*vY; p.z+=cos(uTime*13.+id*1.7)*.01*vY*vY; vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.); vN=normalize(normalMatrix*mat3(instanceMatrix)*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
      fragmentShader: `varying float vY; varying vec3 vN, vV; void main(){ float rim=abs(dot(normalize(vN),normalize(vV))); vec3 c=mix(vec3(${base}),vec3(${tip}),smoothstep(.25,1.,vY)); float a=pow(1.-vY,1.3)*smoothstep(0.,.08,vY)*(.35+.65*rim)*${alpha}; gl_FragColor=vec4(c,a); }`,
    });
  const flameMat = mkFlameMat(".18,.36,1.", ".45,.25,.85", ".75"),
    flameCoreMat = mkFlameMat(".55,.75,1.", ".35,.5,1.", ".9");
  const FL = 36,
    flames = new THREE.InstancedMesh(new THREE.ConeGeometry(0.04, 0.24, 10, 1, true), flameMat, FL);
  flames.frustumCulled = false;
  burner.add(flames);
  const flameCore = new THREE.InstancedMesh(new THREE.ConeGeometry(0.022, 0.24, 8, 1, true), flameCoreMat, FL);
  flameCore.frustumCulled = false;
  burner.add(flameCore);
  const fireLight = new THREE.PointLight(0xff8c42, 0, 3.2, 2);
  fireLight.position.set(0, TABLE + 0.3, 0);
  scene.add(fireLight); // always in the scene, so the light count never changes and shaders never recompile
  const fireBlue = new THREE.PointLight(0x5c7cff, 0, 1.6, 2);
  fireBlue.position.set(0, 0.22, 0);

  const cooktop = new THREE.Mesh(
    new RoundedBoxGeometry(2.2, 0.05, 2.3, 4, 0.022),
    stdMat({ color: 0x141414, metalness: 0.3, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 })
  );
  cooktop.position.set(0, TABLE + 0.025, 0.22);
  cooktop.castShadow = true;
  cooktop.receiveShadow = true;
  kitchen.add(cooktop);

  const knob = new THREE.Group();
  knob.position.set(0, TABLE + 0.052, 1.14);
  knob.scale.setScalar(0.82);
  kitchen.add(knob);
  const knobBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.22, 0.16, 40),
    stdMat({ color: 0x232220, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 })
  );
  knobBody.position.y = 0.08;
  knobBody.castShadow = true;
  knob.add(knobBody);
  const knobGrip = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.08, 0.32, 3, 0.02), brass);
  knobGrip.position.y = 0.19;
  knob.add(knobGrip);
  const knobRing = new THREE.Mesh(
    new THREE.RingGeometry(0.27, 0.29, 48, 1, 0, Math.PI * 1.5).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xc4964a, transparent: true, opacity: 0.6 })
  );
  knobRing.position.y = 0.005;
  knob.add(knobRing);
  const knobState = { a: 0, vel: 0, held: false };

  const ladle = new THREE.Group();
  kadaiRig.add(ladle);
  const ladleArm = new THREE.Group();
  ladle.add(ladleArm);
  // A South Indian karandi: deep round bowl, slim brass stem leaving the rim, wooden grip and a hanging hook.
  const lProfile = [];
  for (let i = 0; i <= 12; i++) lProfile.push(new THREE.Vector2(Math.max(1e-4, 0.205 * Math.sin((i / 12) * 1.5)), 0.07 - 0.15 * Math.cos((i / 12) * 1.5)));
  lProfile.push(new THREE.Vector2(0.222, 0.066), new THREE.Vector2(0.224, 0.076), new THREE.Vector2(0.205, 0.08));
  for (let i = 12; i >= 0; i--) lProfile.push(new THREE.Vector2(Math.max(1e-4, 0.192 * Math.sin((i / 12) * 1.5)), 0.076 - 0.14 * Math.cos((i / 12) * 1.5)));
  const ladleMetal = brass.clone();
  ladleMetal.side = THREE.DoubleSide;
  const lBowl = new THREE.Mesh(new THREE.LatheGeometry(lProfile, 40), ladleMetal);
  lBowl.castShadow = true;
  ladleArm.add(lBowl);
  const lPath = new THREE.CatmullRomCurve3(
    [[0.2, 0.05], [0.25, 0.11], [0.34, 0.24], [0.56, 0.5], [0.82, 0.8], [0.99, 0.99], [1.06, 1.04], [1.12, 1.0], [1.11, 0.94]].map(([x, y]) => new THREE.Vector3(x, y, 0))
  );
  const lHandle = new THREE.Mesh(new THREE.TubeGeometry(lPath, 60, 0.021, 10), ladleMetal);
  lHandle.scale.z = 1.35;
  lHandle.castShadow = true;
  ladleArm.add(lHandle);
  const lGrip = new THREE.Mesh(
    new THREE.LatheGeometry([[0.001, -0.27], [0.03, -0.27], [0.036, -0.24], [0.034, 0], [0.041, 0.2], [0.034, 0.27], [0.001, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)), 18),
    stdMat({ color: 0x4a2412, roughness: 0.48 })
  );
  lGrip.position.set(0.8, 0.777, 0);
  lGrip.rotation.z = -0.714;
  lGrip.scale.set(0.95, 0.8, 0.95);
  lGrip.castShadow = true;
  ladleArm.add(lGrip);
  const lFillMat = stdMat({ color: 0xc9471b, roughness: 0.22 });
  const lFill = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32).rotateX(-Math.PI / 2), lFillMat);
  ladleArm.add(lFill);
  const scoopStream = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.55, 1, 12, 6, true).translate(0, -0.5, 0), lFillMat);
  scoopStream.visible = false;
  kadaiRig.add(scoopStream);
  const scoop = { t: 0, lift: 0, tilt: 0 };

  // Pieces of chicken / vegetable / paneer coated in the gravy.
  const chunkGeo = new THREE.IcosahedronGeometry(1, 3);
  {
    const p = chunkGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + 0.13 * Math.sin(x * 3.1 + 1) * Math.cos(z * 2.7) + 0.08 * Math.sin(y * 5.3 + x * 4) + 0.035 * Math.sin(z * 11 + y * 9);
      p.setXYZ(i, x * k * 1.2, y * k * 0.72, z * k * 0.92);
    }
    chunkGeo.computeVertexNormals();
  }
  const chunkMat = stdMat({ color: 0xffffff, roughness: 0.34, normalMap: ironNormal, normalScale: new THREE.Vector2(0.5, 0.5) });
  const CH = 12,
    wokChunks = new THREE.InstancedMesh(chunkGeo, chunkMat, CH),
    dishChunks = new THREE.InstancedMesh(chunkGeo, chunkMat, 9);
  for (const m of [wokChunks, dishChunks]) {
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
  }
  kadaiRig.add(wokChunks);
  const chunkD = Array.from({ length: CH }, (_, i) => ({ a: i * 2.4 + rnd(-0.2, 0.2), r: 0.24 + 0.56 * Math.sqrt((i + 0.5) / CH), s: rnd(0.085, 0.125), y: rnd(0, TAU), h: rnd(-0.012, 0.018), k: 0 }));

  // Rice mixed through the masala in the wok, for every rice product.
  const WR = 2200,
    wokRice = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0125, 0.07, 1, 5).rotateZ(Math.PI / 2), stdMat({ color: 0xffffff, roughness: 0.42 }), WR),
    wokBed = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 10, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc9ae7e, roughness: 0.9 }));
  wokRice.frustumCulled = false;
  wokRice.receiveShadow = wokBed.receiveShadow = true;
  kadaiRig.add(wokRice, wokBed);
  const wrState = { t: 0, mix: 0, painted: -1, sel: -1 };
  const wrD = Array.from({ length: WR }, () => ({ a: rnd(0, TAU), r: Math.sqrt(Math.random()), h: rnd(-0.02, 0.014), ry: rnd(0, TAU), rx: rnd(-0.4, 0.4), rz: rnd(-0.3, 0.3), d: rnd(0, 1.5), k: Math.floor(Math.random() * 5), m: Math.random(), q: new THREE.Quaternion() }));
  for (const d of wrD) d.q.setFromEuler(new THREE.Euler(d.rx, d.ry, d.rz));
  const wrHeight = (r: number) => 0.13 * Math.pow(Math.max(0, 1 - r * r), 0.7);
  const ladleState = { a: 0.6, vel: 0, swirl: 0, held: false, k: 0 };
  const LADLE_R = 0.4;

  const dish = new THREE.Group();
  scene.add(dish);
  dish.add(dishChunks);
  const bProfile = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0.46, 0.02), new THREE.Vector2(0.46, 0.07), new THREE.Vector2(0.5, 0.1)];
  for (let i = 1; i <= 14; i++) {
    const t = i / 14,
      r = 0.5 + t * 0.5;
    bProfile.push(new THREE.Vector2(r, 0.1 + 0.4 * Math.pow(t, 1.6)));
  }
  bProfile.push(new THREE.Vector2(1.025, 0.515), new THREE.Vector2(0.99, 0.53), new THREE.Vector2(0.95, 0.505));
  for (let i = 14; i >= 0; i--) {
    const t = i / 14;
    bProfile.push(new THREE.Vector2(0.94 * t + 0.0001, 0.1 + 0.4 * t * t));
  }
  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry(bProfile, 72),
    stdMat({
      color: 0xffffff,
      map: stoneColor,
      roughness: 0.55,
      normalMap: stoneNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      clearcoat: 0.8,
      clearcoatRoughness: 0.18,
      side: THREE.DoubleSide,
    })
  );
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  dish.add(bowl);
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(1.005, 0.012, 8, 96).rotateX(Math.PI / 2), brass);
  bowlRim.position.y = 0.525;
  dish.add(bowlRim);
  const bRadiusAt = (y: number) => 0.94 * Math.sqrt(clamp((y - 0.1) / 0.4, 0, 1));
  const dGravyMat = makeGravyMat(true, 0.02);
  const dGravy = new THREE.Mesh(new THREE.RingGeometry(0.0005, 1, 64, 14).rotateX(-Math.PI / 2), dGravyMat);
  dish.add(dGravy);
  const dishShadow = blob(3.0);
  scene.add(dishShadow);
  const kitchenShadow = blob(3.6);
  scene.add(kitchenShadow);

  const GN = 44;
  const garnish = new THREE.InstancedMesh(
    leafGeometry(0.12, 0.045),
    stdMat({ color: 0x3f7a2a, roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color(0xa8e07a), side: THREE.DoubleSide }),
    GN
  );
  garnish.frustumCulled = false;
  dish.add(garnish);
  const gData = Array.from({ length: GN }, () => {
    const a = rnd(0, TAU),
      r = Math.sqrt(Math.random()) * 0.62;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, ry: rnd(0, TAU), rx: rnd(-0.3, 0.3), d: rnd(0, 0.7), t: -1 };
  });
  const creamCurve = new THREE.CatmullRomCurve3(
    Array.from({ length: 40 }, (_, i) => {
      const a = i * 0.42,
        r = 0.06 + i * 0.0145;
      return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    })
  );
  const creamMesh = new THREE.Mesh(
    new THREE.TubeGeometry(creamCurve, 240, 0.022, 8),
    stdMat({ color: 0xf7eedd, roughness: 0.25, clearcoat: 1 })
  );
  creamMesh.scale.y = 0.35;
  dish.add(creamMesh);
  const creamCount = creamMesh.geometry.index.count;
  creamMesh.geometry.setDrawRange(0, 0);
  const dishFx = { cream: 0, pop: 0 };

  const isRice = () => FLAVOURS[S.sel].dish === "rice";
  const isBiryani = () => FLAVOURS[S.sel].cat === "biryani";
  const RICE_R = 0.86,
    riceH = (r: number) => 0.43 + 0.27 * Math.pow(Math.max(0, 1 - (r / RICE_R) * (r / RICE_R)), 0.8);
  const rice = new THREE.Group();
  dish.add(rice);
  {
    const bed = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 16, 0, TAU, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xc9ae7e, roughness: 0.9 })
    );
    rice.userData.bed = bed;
    bed.scale.set(RICE_R * 0.97, 0.255, RICE_R * 0.97);
    bed.position.y = 0.425;
    bed.receiveShadow = true;
    rice.add(bed);
    const RN = 4200,
      grain = new THREE.CapsuleGeometry(0.0125, 0.068, 1, 5).rotateZ(Math.PI / 2);
    const gm = new THREE.InstancedMesh(
      grain,
      stdMat({
        color: 0xffffff,
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.5,
        sheen: 0.3,
        sheenColor: new THREE.Color(0xfff3d8),
      }),
      RN
    );
    gm.castShadow = false;
    gm.receiveShadow = true;
    gm.frustumCulled = false;
    const cW = new THREE.Color(0xede5d2),
      cC = new THREE.Color(0xe6d6b2),
      cS = new THREE.Color(0xf2b53a),
      cO = new THREE.Color(0xe07a22),
      cB = new THREE.Color(0xc8692a),
      c = new THREE.Color();
    const m = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      up = new THREE.Vector3(0, 1, 0),
      n = new THREE.Vector3();
    const streaks = Array.from({ length: 10 }, () => ({ a: rnd(0, TAU), w: rnd(0.18, 0.4), k: Math.random() < 0.5 ? 0 : 1 }));
    const kind = new Uint8Array(RN),
      jit = new Float32Array(RN);
    rice.userData.grains = gm;
    rice.userData.kind = kind;
    rice.userData.jit = jit;
    for (let i = 0; i < RN; i++) {
      const a = rnd(0, TAU),
        r = Math.sqrt(Math.random()) * RICE_R * 0.97,
        h = riceH(r);
      v.set(Math.cos(a) * r, h + rnd(-0.018, 0.006), Math.sin(a) * r);
      const dh = ((0.27 * 0.8 * 2 * r) / (RICE_R * RICE_R)) * Math.pow(Math.max(1e-3, 1 - (r / RICE_R) ** 2), -0.2);
      n.set(Math.cos(a) * dh, 1, Math.sin(a) * dh).normalize();
      q.setFromUnitVectors(up, n);
      const q2 = new THREE.Quaternion().setFromEuler(e.set(rnd(-0.35, 0.35), rnd(0, TAU), rnd(-0.25, 0.25)));
      q.multiply(q2);
      sc.set(rnd(0.8, 1.2), 1, 1);
      gm.setMatrixAt(i, m.compose(v, q, sc));
      let col = Math.random() < 0.5 ? cW : cC;
      for (const st of streaks) {
        const d = Math.abs(((a - st.a + Math.PI * 3) % TAU) - Math.PI);
        if (d < st.w && Math.random() < 0.75 * (1 - d / st.w)) col = st.k ? cO : cS;
      }
      if (Math.random() < 0.05) col = cB;
      kind[i] = [cW, cC, cS, cO, cB].indexOf(col);
      jit[i] = rnd(-0.04, 0.03);
      c.copy(col).offsetHSL(0, 0, jit[i]);
      gm.setColorAt(i, c);
    }
    rice.add(gm);
    const ON = 70,
      onionGeo = new THREE.TorusGeometry(0.04, 0.008, 5, 12, Math.PI * 1.1).scale(1, 1, 0.6);
    const on = new THREE.InstancedMesh(onionGeo, new THREE.MeshStandardMaterial({ color: 0x7a3e14, roughness: 0.55 }), ON);
    on.frustumCulled = false;
    for (let i = 0; i < ON; i++) {
      const a = rnd(0, TAU),
        r = Math.pow(Math.random(), 0.7) * 0.55,
        h = riceH(r);
      v.set(Math.cos(a) * r, h + 0.006, Math.sin(a) * r);
      q.setFromEuler(e.set(Math.PI / 2 + rnd(-0.25, 0.25), rnd(0, TAU), rnd(-0.25, 0.25)));
      sc.setScalar(rnd(0.7, 1.3));
      on.setMatrixAt(i, m.compose(v, q, sc));
      on.setColorAt(i, c.set(0x7a3e14).offsetHSL(rnd(-0.01, 0.02), 0, rnd(-0.08, 0.08)));
    }
    rice.add(on);
    rice.userData.onion = on;
  }
  rice.visible = false;

  function ricePalette(f: FlavourItem) {
    const base = new THREE.Color(f.rice || "#EDE5D2");
    return f.cat === "biryani"
      ? [0xede5d2, 0xe6d6b2, 0xf2b53a, 0xe07a22, 0xc8692a].map((h) => new THREE.Color(h))
      : [
          base.clone().lerp(new THREE.Color(0xfff8e8), 0.5),
          base.clone().lerp(new THREE.Color(0xfff8e8), 0.2),
          base.clone().offsetHSL(0.01, 0.06, -0.08),
          base.clone().offsetHSL(-0.01, 0.08, -0.18),
          new THREE.Color(f.id === "curry-leaves-rice" ? 0x22381a : 0x3a2210),
        ];
  }

  function paintRice(f: FlavourItem) {
    const { grains, kind, jit, bed } = rice.userData,
      c = new THREE.Color(),
      base = new THREE.Color(f.rice || "#EDE5D2");
    const pal = ricePalette(f);
    for (let i = 0; i < kind.length; i++) grains.setColorAt(i, c.copy(pal[kind[i]]).offsetHSL(0, 0, jit[i]));
    grains.instanceColor.needsUpdate = true;
    bed.material.color.set(f.cat === "biryani" ? 0xc9ae7e : base.clone().multiplyScalar(0.6));
  }

  const streamMat = stdMat({ color: 0xc9471b, roughness: 0.15, clearcoat: 1 });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, -0.5, 0), streamMat);
  scene.add(stream);

  const pasteMat = makeGravyMat(false, 0.007);
  pasteMat.roughness = 0.3;
  pasteMat.clearcoat = 0.55;
  pasteMat.clearcoatRoughness = 0.18;
  pasteMat.sheen = 0;
  pasteMat.side = THREE.DoubleSide;
  const moundMat = makeGravyMat(false, 0.15);
  moundMat.roughness = 0.32;
  moundMat.clearcoat = 0.5;
  moundMat.sheen = 0;
  moundMat.customProgramCacheKey = () => "gravy-blob";

  const PASTE_N = 140,
    PASTE_R = 14;
  const pPos = new Float32Array(PASTE_N * PASTE_R * 3),
    pNor = new Float32Array(PASTE_N * PASTE_R * 3),
    pIdx: number[] = [];
  for (let k = 0; k < PASTE_N - 1; k++)
    for (let r = 0; r < PASTE_R; r++) {
      const a = k * PASTE_R + r,
        b = k * PASTE_R + ((r + 1) % PASTE_R);
      pIdx.push(a, b, a + PASTE_R, b, b + PASTE_R, a + PASTE_R);
    }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("normal", new THREE.BufferAttribute(pNor, 3));
  pGeo.setIndex(pIdx);
  const pasteRope = new THREE.Mesh(pGeo, pasteMat);
  pasteRope.frustumCulled = false;
  pasteRope.castShadow = true;
  scene.add(pasteRope);

  const mound = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 16, 0, TAU, 0, Math.PI / 2), moundMat);
  mound.castShadow = true;
  kadaiRig.add(mound);
  const chain: { p: any; v: any; r: number; age: number }[] = [];
  const paste = { acc: 0, landed: 0, total: 240, mix: 0, land: new THREE.Vector3(-0.35, 0, 0), ang: 0 };
  function resetPaste() {
    chain.length = 0;
    paste.acc = 0;
    paste.landed = 0;
    paste.mix = 0;
    paste.ang = 0;
  }
  const _T = new THREE.Vector3(),
    _N = new THREE.Vector3(),
    _B = new THREE.Vector3(),
    _Z = new THREE.Vector3(0, 0, 1);

  function stepPaste(dt: number, flow: number, surf: number) {
    if (flow > 0.02) {
      paste.acc += dt;
      while (paste.acc > 0.012) {
        paste.acc -= 0.012;
        if (chain.length < PASTE_N)
          chain.unshift({ p: pour.spout.clone(), v: pour.dir.clone().multiplyScalar(0.42 + flow * 0.1), r: 0.03 + 0.03 * flow, age: 0 });
      }
    }
    for (const q of chain) {
      q.v.y -= 10.5 * dt;
      q.p.addScaledVector(q.v, dt);
      q.age += dt;
    }
    for (let k = 1; k < chain.length; k++) {
      const a = chain[k - 1],
        b = chain[k];
      b.v.x += (a.v.x - b.v.x) * 0.08;
      b.v.z += (a.v.z - b.v.z) * 0.08;
    }
    while (chain.length && chain[chain.length - 1].p.y <= surf) {
      const q = chain.pop()!;
      paste.landed++;
      paste.land.lerp(_v.set(q.p.x, 0, q.p.z), 0.08);
      if (paste.landed % 9 === 0) {
        kGravyMat.userData.u.uPoint.value.set(q.p.x / Math.max(kGravy.scale.x, 0.1), 0, q.p.z / Math.max(kGravy.scale.x, 0.1));
        kGravyMat.userData.u.uPulse.value = Math.max(kGravyMat.userData.u.uPulse.value, 0.35);
      }
    }
    const n = chain.length;
    let rings = 0;
    for (let k = 0; k < n && rings < PASTE_N - 1; k++) {
      const q = chain[k],
        a = chain[Math.max(k - 1, 0)],
        b = chain[Math.min(k + 1, n - 1)];
      _T.subVectors(b.p, a.p);
      if (_T.lengthSq() < 1e-8) _T.set(0, -1, 0);
      _T.normalize();
      _N.crossVectors(_T, _Z);
      if (_N.lengthSq() < 1e-6) _N.set(1, 0, 0);
      _N.normalize();
      _B.crossVectors(_T, _N);
      const sp = q.v.length();
      let r = q.r * clamp(Math.sqrt(0.5 / Math.max(0.5, sp)), 0.38, 1) * (1 + 0.1 * Math.sin(q.age * 11 + k * 0.8));
      if (k === 0) r *= 0.92;
      if (k === n - 1) r *= 1.25;
      for (let j = 0; j < PASTE_R; j++) {
        const an = (j / PASTE_R) * TAU,
          c = Math.cos(an),
          s2 = Math.sin(an),
          o = (rings * PASTE_R + j) * 3;
        const nx = _N.x * c + _B.x * s2,
          ny = _N.y * c + _B.y * s2,
          nz = _N.z * c + _B.z * s2;
        pPos[o] = q.p.x + nx * r;
        pPos[o + 1] = q.p.y + ny * r;
        pPos[o + 2] = q.p.z + nz * r;
        pNor[o] = nx;
        pNor[o + 1] = ny;
        pNor[o + 2] = nz;
      }
      rings++;
    }
    if (n > 1) {
      const q = chain[n - 1];
      for (let j = 0; j < PASTE_R; j++) {
        const o = (rings * PASTE_R + j) * 3;
        pPos[o] = q.p.x + _T.x * q.r * 0.9;
        pPos[o + 1] = q.p.y + _T.y * q.r * 0.9;
        pPos[o + 2] = q.p.z + _T.z * q.r * 0.9;
        pNor[o] = _T.x;
        pNor[o + 1] = _T.y;
        pNor[o + 2] = _T.z;
      }
      rings++;
    }
    pGeo.setDrawRange(0, Math.max(rings - 1, 0) * PASTE_R * 6);
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.normal.needsUpdate = true;
    pasteRope.visible = n > 1;
  }

  function pourAgain() {
    resetPaste();
    pour.t = 0;
    if (S.P < 2.62 || S.P > 4.5) goScene(3);
  }

  const steamTex = (() => {
    const c = makeCanvas(256, 256),
      x = c.getContext("2d")!,
      r = mulberry(5);
    for (let k = 0; k < 3; k++) {
      let X = 128 + (r() - 0.5) * 40;
      for (let Y = 230; Y > 20; Y -= 3) {
        X += (r() - 0.5) * 6 + Math.sin(Y * 0.045 + k) * 1.4;
        const rad = 10 + (230 - Y) * 0.12 + r() * 10,
          g = x.createRadialGradient(X, Y, 0, X, Y, rad);
        g.addColorStop(0, `rgba(235,233,230,${0.035 + r() * 0.03})`);
        g.addColorStop(1, "rgba(235,233,230,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, 256, 256);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const steamMats = [new THREE.Color(0xffffff), new THREE.Color(0xdedad4)];
  const steam = Array.from({ length: 16 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: steamMats[i % 2], transparent: true, depthWrite: false, opacity: 0 }));
    scene.add(s);
    return { s, life: Math.random(), x: rnd(-0.6, 0.6), z: rnd(-0.6, 0.6), sp: rnd(0.22, 0.4), w: rnd(0.8, 1.3) };
  });

  const shock = new THREE.Mesh(
    new THREE.RingGeometry(0.96, 1, 96).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x121211, transparent: true, opacity: 0, depthWrite: false })
  );
  scene.add(shock);

  /* =====================================================================
     9. Cloth — Verlet muslin
     ===================================================================== */
  const CN = isTouch ? 20 : 26,
    CS = 2.7,
    CREST = CS / (CN - 1);
  function clothTexture() {
    const c = makeCanvas(512, 512),
      x = c.getContext("2d")!;
    x.fillStyle = "#EEE8DC";
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 3) {
      x.fillStyle = `rgba(120,100,70,${0.05 + Math.random() * 0.05})`;
      x.fillRect(i, 0, 1, 512);
      x.fillRect(0, i, 512, 1);
    }
    for (let i = 0; i < 2600; i++) {
      x.fillStyle = `rgba(90,70,40,${Math.random() * 0.08})`;
      x.fillRect(Math.random() * 512, Math.random() * 512, 2, 1);
    }
    return c;
  }
  const clothCanvas = clothTexture(),
    clothTex = canvasTex(clothCanvas);
  function paintClothStripe(col: string) {
    const x = clothCanvas.getContext("2d")!;
    const base = clothTexture();
    x.drawImage(base, 0, 0);
    x.fillStyle = col;
    x.fillRect(0, 38, 512, 10);
    x.fillRect(0, 56, 512, 3);
    x.fillRect(0, 464, 512, 10);
    x.fillRect(0, 453, 512, 3);
    clothTex.needsUpdate = true;
  }
  const clothMat = stdMat({
    map: clothTex,
    normalMap: weaveNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    side: THREE.DoubleSide,
    roughness: 0.95,
    sheen: 1,
    sheenColor: new THREE.Color(0xfff4e0),
    sheenRoughness: 0.8,
    transparent: true,
    opacity: 1,
  });
  const clothGeo = new THREE.PlaneGeometry(CS, CS, CN - 1, CN - 1);
  const clothMesh = new THREE.Mesh(clothGeo, clothMat);
  clothMesh.castShadow = true;
  clothMesh.receiveShadow = true;
  clothMesh.frustumCulled = false;
  scene.add(clothMesh);

  const consArr: number[] = [];
  for (let r = 0; r < CN; r++)
    for (let c = 0; c < CN; c++) {
      const i = r * CN + c;
      if (c < CN - 1) consArr.push(i, i + 1, CREST);
      if (r < CN - 1) consArr.push(i, i + CN, CREST);
      if (c < CN - 1 && r < CN - 1) {
        consArr.push(i, i + CN + 1, CREST * Math.SQRT2);
        consArr.push(i + 1, i + CN, CREST * Math.SQRT2);
      }
    }
  const cloth = {
    N: CN * CN,
    p: new Float32Array(CN * CN * 3),
    o: new Float32Array(CN * CN * 3),
    cons: new Float32Array(consArr),
    grab: -1,
    target: new THREE.Vector3(),
    active: false,
    fading: false,
    dropped: false,
  };
  const DISH = new THREE.Vector3(7.2, TABLE, -0.3);
  const DOME = new THREE.Vector3(DISH.x, TABLE + 0.22, DISH.z);

  function dropCloth() {
    const tilt = rnd(-0.25, 0.25);
    for (let r = 0; r < CN; r++)
      for (let c = 0; c < CN; c++) {
        const i = (r * CN + c) * 3,
          x = (c / (CN - 1) - 0.5) * CS,
          z = (r / (CN - 1) - 0.5) * CS;
        cloth.p[i] = DISH.x + x + 0.1;
        cloth.p[i + 1] = TABLE + 2.8 + x * tilt * 0.3 + Math.sin(c * 0.7) * 0.03;
        cloth.p[i + 2] = DISH.z + z;
        cloth.o[i] = cloth.p[i];
        cloth.o[i + 1] = cloth.p[i + 1] + 0.02;
        cloth.o[i + 2] = cloth.p[i + 2];
      }
    cloth.active = true;
    cloth.fading = false;
    cloth.dropped = true;
    cloth.grab = -1;
    clothMat.opacity = 1;
    clothMesh.visible = true;
    S.revealed = false;
    hideGarnish();
    refreshScene(true);
  }

  function stepCloth(dt: number) {
    const P = cloth.p,
      O = cloth.o,
      N = cloth.N,
      g = -9.8 * dt * dt,
      cons = cloth.cons,
      L = cons.length;
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      for (let j = 0; j < 3; j++) {
        const cur = P[k + j],
          v = (cur - O[k + j]) * 0.985;
        O[k + j] = cur;
        P[k + j] = cur + v + (j === 1 ? g : 0);
      }
    }
    for (let it = 0; it < 7; it++) {
      for (let q = 0; q < L; q += 3) {
        const a = cons[q] * 3,
          b = cons[q + 1] * 3,
          rest = cons[q + 2];
        const dx = P[b] - P[a],
          dy = P[b + 1] - P[a + 1],
          dz = P[b + 2] - P[a + 2],
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const f = ((d - rest) / d) * 0.5;
        P[a] += dx * f;
        P[a + 1] += dy * f;
        P[a + 2] += dz * f;
        P[b] -= dx * f;
        P[b + 1] -= dy * f;
        P[b + 2] -= dz * f;
      }
      if (cloth.grab >= 0) {
        const k = cloth.grab * 3;
        P[k] = cloth.target.x;
        P[k + 1] = cloth.target.y;
        P[k + 2] = cloth.target.z;
      }
      for (let i = 0; i < N; i++) {
        const k = i * 3;
        const dx = P[k] - DOME.x,
          dz = P[k + 2] - DOME.z,
          r = Math.sqrt(dx * dx + dz * dz),
          RB = 1.06;
        if (r < RB) {
          let top = TABLE + 0.57 + 0.05 * (1 - (r / RB) * (r / RB)) - 0.07 * Math.max(0, 1 - r / 0.8);
          if (isRice() && r < RICE_R) top = Math.max(top, TABLE + riceH(r) + 0.05);
          if (P[k + 1] < top) {
            if (top - P[k + 1] < RB - r + 0.04) {
              P[k + 1] = top;
              O[k] = lerp(O[k], P[k], 0.3);
              O[k + 2] = lerp(O[k + 2], P[k + 2], 0.3);
            } else {
              const s = RB / (r || 1e-4);
              P[k] = DOME.x + dx * s;
              P[k + 2] = DOME.z + dz * s;
            }
          }
        }
        if (P[k + 1] < TABLE + 0.008) {
          P[k + 1] = TABLE + 0.008;
          O[k] = lerp(O[k], P[k], 0.6);
          O[k + 2] = lerp(O[k + 2], P[k + 2], 0.6);
        }
      }
    }
  }

  function clothCovered() {
    let n = 0;
    const P = cloth.p;
    for (let i = 0; i < cloth.N; i++) {
      const k = i * 3;
      if (Math.hypot(P[k] - DOME.x, P[k + 2] - DOME.z) < 0.8 && P[k + 1] > TABLE + 0.4) n++;
    }
    return n;
  }

  function resetCloth() {
    dropCloth();
    for (let i = 0; i < 420; i++) stepCloth(1 / 60);
    for (let i = 0; i < cloth.N * 3; i++) cloth.o[i] = cloth.p[i];
    syncClothMesh();
  }

  function syncClothMesh() {
    const a = clothGeo.attributes.position;
    a.array.set(cloth.p);
    a.needsUpdate = true;
    clothGeo.computeVertexNormals();
    clothGeo.computeBoundingSphere();
  }

  /* =====================================================================
     10. Physics — Rapier + fallback
     ===================================================================== */
  const COOK_DEFS = [
    ...Array(4).fill({ type: "chilli", shape: "capsule", r: 0.085, hh: 0.2, scale: 1.7 }),
    ...Array(3).fill({ type: "anise", shape: "cyl", r: 0.19, hh: 0.035, scale: 1.7 }),
    ...Array(3).fill({ type: "cinnamon", shape: "cyl", r: 0.052, hh: 0.36, scale: 1.7 }),
    ...Array(3).fill({ type: "cardamom", shape: "ball", r: 0.1, scale: 1.9 }),
    ...Array(3).fill({ type: "bay", shape: "box", hx: 0.25, hy: 0.012, hz: 0.09, r: 0.12, scale: 1.65 }),
  ];
  const PLATES = [
    { type: "chilli", x: -2.6, z: -0.4 },
    { type: "cardamom", x: -2.1, z: 0.95 },
    { type: "anise", x: -0.95, z: 1.9 },
    { type: "cinnamon", x: 2.6, z: -0.4 },
    { type: "bay", x: 2.15, z: 0.95 },
  ].map((q) => ({ ...q, a: Math.atan2(q.z, q.x) }));

  const cookSpices = COOK_DEFS.map((def, i) => {
    const T = SPICE_TYPES[def.type];
    const mesh = new THREE.Mesh(T.geo, T.mat);
    mesh.scale.setScalar(def.scale);
    mesh.castShadow = true;
    mesh.userData.cook = i;
    kitchen.add(mesh);
    const pl = PLATES.find((q) => q.type === def.type)!,
      k = COOK_DEFS.slice(0, i).filter((d) => d.type === def.type).length;
    const n = COOK_DEFS.filter((d) => d.type === def.type).length,
      a = pl.a;
    const long = def.type === "chilli" || def.type === "cinnamon" || def.type === "bay";
    const off = long
      ? new THREE.Vector3(0, 0, (k - (n - 1) / 2) * (def.type === "chilli" ? 0.2 : def.type === "bay" ? 0.2 : 0.14))
      : new THREE.Vector3(Math.cos((k / n) * TAU) * (def.type === "anise" ? 0.23 : 0.13), 0, Math.sin((k / n) * TAU) * (def.type === "anise" ? 0.23 : 0.13));
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
    const home = new THREE.Vector3(
      pl.x + off.x,
      TABLE + 0.024 + (def.shape === "box" ? def.hy : def.shape === "cyl" && !long ? def.hh : def.r) + 0.015 + k * 0.002,
      pl.z + off.z
    );
    const lay =
      long && def.type !== "bay"
        ? new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI / 2))
        : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI / 2);
    return { def, mesh, home, lay, h: null as any, state: "table", t: 0, vis: 1, tw: null as any };
  });

  let phys: any = null;
  function makeFallbackPhys() {
    const B: any[] = [];
    const ladleP = new THREE.Vector3(0, -99, 0);
    return {
      name: "fallback",
      add(def: any, p: any, q: any) {
        const b = { p: p.clone(), v: new THREE.Vector3(), q: q.clone(), w: new THREE.Vector3(), r: def.r * (def.shape === "capsule" || def.shape === "cyl" ? 1.2 : 1), kin: false, en: true };
        B.push(b);
        return b;
      },
      step(dt: number) {
        dt = Math.min(dt, 1 / 30);
        for (const b of B) {
          if (!b.en || b.kin) continue;
          b.v.y -= 9.8 * dt;
          b.v.multiplyScalar(0.996);
          b.p.addScaledVector(b.v, dt);
          if (b.p.y - b.r < TABLE) {
            b.p.y = TABLE + b.r;
            if (b.v.y < 0) b.v.y *= -0.25;
            b.v.x *= 0.9;
            b.v.z *= 0.9;
            b.w.multiplyScalar(0.9);
          }
          const ly = b.p.y - KY,
            rr = Math.hypot(b.p.x, b.p.z);
          if (rr < 1.2 && ly < 0.7) {
            const surf = 0.05 + 0.58 * Math.pow(Math.min(rr / 1.19, 1), 1.8);
            if (ly - b.r < surf) {
              const slope = (0.58 * 1.8 * Math.pow(Math.min(rr / 1.19, 1), 0.8)) / 1.19;
              const n = new THREE.Vector3((-b.p.x / (rr || 1)) * slope, 1, (-b.p.z / (rr || 1)) * slope).normalize();
              const pen = surf - (ly - b.r);
              b.p.addScaledVector(n, pen * n.y);
              const vn = b.v.dot(n);
              if (vn < 0) b.v.addScaledVector(n, -vn * 1.25);
              b.v.multiplyScalar(0.97);
            }
          } else if (rr < 1.33 + b.r && ly < 0.68 && rr >= 1.2) {
            const s = (1.33 + b.r) / rr;
            b.p.x *= s;
            b.p.z *= s;
            b.v.x *= -0.3;
            b.v.z *= -0.3;
          }
          const lp = b.p.distanceTo(ladleP);
          if (lp < b.r + 0.17) {
            _v.subVectors(b.p, ladleP).normalize();
            b.p.addScaledVector(_v, b.r + 0.17 - lp);
            b.v.addScaledVector(_v, 1.5);
          }
          const wl = b.w.length();
          if (wl > 1e-4) {
            _q.setFromAxisAngle(_v2.copy(b.w).divideScalar(wl), wl * dt);
            b.q.premultiply(_q);
          }
        }
        for (let i = 0; i < B.length; i++)
          for (let j = i + 1; j < B.length; j++) {
            const a = B[i],
              c = B[j];
            if (!a.en || !c.en) continue;
            const d = a.p.distanceTo(c.p),
              m = a.r + c.r;
            if (d < m && d > 1e-5) {
              _v.subVectors(c.p, a.p).divideScalar(d);
              const k = (m - d) / 2;
              if (!a.kin) a.p.addScaledVector(_v, -k);
              if (!c.kin) c.p.addScaledVector(_v, k);
            }
          }
      },
      getPos(b: any, o: any) { o.copy(b.p); },
      getQuat(b: any, o: any) { o.copy(b.q); },
      setKinematic(b: any, k: boolean) { b.kin = k; },
      moveKinematic(b: any, p: any) { b.v.subVectors(p, b.p).multiplyScalar(60); b.p.copy(p); },
      setVel(b: any, v: any) { b.v.copy(v); b.w.set(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)); },
      impulse(b: any, v: any) { b.v.add(v); b.w.set(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)); },
      setEnabled(b: any, e: boolean) { b.en = e; },
      setPose(b: any, p: any, q: any) { b.p.copy(p); b.q.copy(q); b.v.set(0, 0, 0); b.w.set(0, 0, 0); },
      ladle(p: any) { ladleP.copy(p); },
    };
  }

  function makeRapierPhys(R: any) {
    const world = new R.World({ x: 0, y: -9.81, z: 0 });
    world.createCollider(R.ColliderDesc.cuboid(30, 0.1, 30).setTranslation(0, TABLE - 0.1, 0).setFriction(0.9));
    const pos = new Float32Array(kadaiGeo.attributes.position.array),
      idx = new Uint32Array(kadaiGeo.index.array);
    world.createCollider(R.ColliderDesc.trimesh(pos, idx).setTranslation(0, KY, 0).setFriction(0.55).setRestitution(0.15));
    world.createCollider(R.ColliderDesc.cylinder(0.06, 0.95).setTranslation(0, TABLE + 0.06, 0));
    for (const q of PLATES) world.createCollider(R.ColliderDesc.cylinder(0.012, 0.5).setTranslation(q.x, TABLE + 0.012, q.z).setFriction(0.9));
    const ladleBody = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -50, 0));
    world.createCollider(R.ColliderDesc.ball(0.17), ladleBody);
    let acc = 0;
    return {
      name: "rapier",
      add(def: any, p: any, q: any) {
        const b = world.createRigidBody(
          R.RigidBodyDesc.dynamic()
            .setTranslation(p.x, p.y, p.z)
            .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
            .setLinearDamping(0.2)
            .setAngularDamping(0.6)
            .setCcdEnabled(true)
        );
        let cd;
        if (def.shape === "capsule") cd = R.ColliderDesc.capsule(def.hh, def.r);
        else if (def.shape === "cyl") cd = R.ColliderDesc.cylinder(def.hh, def.r);
        else if (def.shape === "ball") cd = R.ColliderDesc.ball(def.r);
        else cd = R.ColliderDesc.cuboid(def.hx, def.hy, def.hz);
        world.createCollider(cd.setFriction(0.8).setRestitution(0.22).setDensity(0.6), b);
        return b;
      },
      step(dt: number) {
        acc += Math.min(dt, 0.05);
        let n = 0;
        while (acc >= 1 / 60 && n < 3) {
          world.step();
          acc -= 1 / 60;
          n++;
        }
      },
      getPos(b: any, o: any) { const t = b.translation(); o.set(t.x, t.y, t.z); },
      getQuat(b: any, o: any) { const r = b.rotation(); o.set(r.x, r.y, r.z, r.w); },
      setKinematic(b: any, k: boolean) { b.setBodyType(k ? R.RigidBodyType.KinematicPositionBased : R.RigidBodyType.Dynamic, true); },
      moveKinematic(b: any, p: any) { b.setNextKinematicTranslation({ x: p.x, y: p.y, z: p.z }); },
      setVel(b: any, v: any) { b.setLinvel({ x: v.x, y: v.y, z: v.z }, true); b.setAngvel({ x: rnd(-6, 6), y: rnd(-6, 6), z: rnd(-6, 6) }, true); },
      impulse(b: any, v: any) { const m = b.mass(); b.applyImpulse({ x: v.x * m, y: v.y * m, z: v.z * m }, true); b.setAngvel({ x: rnd(-8, 8), y: rnd(-8, 8), z: rnd(-8, 8) }, true); },
      setEnabled(b: any, e: boolean) { b.setEnabled(e); },
      setPose(b: any, p: any, q: any) { b.setTranslation({ x: p.x, y: p.y, z: p.z }, true); b.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); },
      ladle(p: any) { ladleBody.setNextKinematicTranslation({ x: p.x, y: p.y, z: p.z }); },
    };
  }

  function usePhys(p: any) {
    phys = p;
    for (const c of cookSpices) c.h = phys.add(c.def, c.home, c.lay);
    resetCook();
  }
  function resetCook() {
    for (const c of cookSpices) {
      if (c.tw) c.tw.kill();
      phys.setEnabled(c.h, true);
      phys.setKinematic(c.h, false);
      phys.setPose(c.h, c.home, c.lay);
      c.state = "table";
      c.vis = 1;
    }
    S.flavourAdded = 0;
    cookState.level = 0.3;
  }
  usePhys(makeFallbackPhys());
  function loadRapier() {
    if (disposed) return;
    importUrl(RAPIER_URL)
      .then(async (m) => {
        if (disposed) return;
        const R = m.default || m;
        await R.init();
        if (!disposed) usePhys(makeRapierPhys(R));
      })
      .catch(() => {});
  }

  /* =====================================================================
     11. Carousel
     ===================================================================== */
  const reflMat = (tex: any) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { map: { value: tex }, uOp: { value: 1 } },
      vertexShader: "varying vec2 vUv; varying float vY; void main(){ vUv=uv; vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform sampler2D map; uniform float uOp; varying vec2 vUv; varying float vY; void main(){ vec4 c=texture2D(map,vUv); float a=.22*(1.-smoothstep(-1.,-.15,vY))*uOp; gl_FragColor=vec4(c.rgb,a);\n#include <colorspace_fragment>\n}",
    });
  const carPH = new THREE.MeshBasicMaterial({ color: 0xf3efe7, transparent: true, opacity: 0 });
  const carousel = new THREE.Group();
  scene.add(carousel);
  const carItems = FLAVOURS.map((_f, i) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(POUCH.merged, carPH);
    box.castShadow = true;
    box.userData.car = i;
    const refl = new THREE.Mesh(box.geometry, carPH);
    refl.scale.y = -1;
    refl.position.y = -PH;
    const sh = blob(2.3);
    sh.position.y = -PH / 2 + 0.003;
    const lift = new THREE.Group();
    lift.add(box);
    g.add(lift, refl, sh);
    carousel.add(g);
    return { g, box, refl, sh, lift, hover: 0, hv: 0, spin: 0, ready: false };
  });

  function ensureCar(i: number) {
    const it = carItems[i];
    if (it.ready) return;
    const p = getMats(i);
    it.box.material = FACE_KEYS.map((k) => p.mats[k]);
    it.refl.material = p.refl || (p.refl = FACE_KEYS.map((k) => reflMat(p.tex[k])));
    it.ready = true;
  }
  const car = { cur: START, vel: 0, target: START, drag: false };
  function carGo(i: number) {
    car.target = clamp(Math.round(i), 0, FLAVOURS.length - 1);
  }

  /* =====================================================================
     12. Big type, HUD, scene changes
     ===================================================================== */
  const bigtype = $("#bigtype");
  bigtype.innerHTML = "";
  const btEls = SCENES.map((s: any) => {
    const mk = (lines: string[]) => {
      const el = document.createElement("div");
      el.className = "bt k-" + s.key;
      el.innerHTML = lines
        .map((l, j) => `<span class="l${j ? " i" : ""}">${[...l].map((ch) => `<span class="c">${ch === " " ? "&nbsp;" : ch}</span>`).join("")}</span>`)
        .join("");
      bigtype.appendChild(el);
      gsap.set(el.querySelectorAll(".c"), { yPercent: 115, y: 0 });
      return el;
    };
    return { main: mk(s.lines), alt: s.alt ? mk(s.alt) : null, altB: s.altB ? mk(s.altB) : null, altR: s.altR ? mk(s.altR) : null };
  });

  let btCurrent: HTMLElement | null = null;
  function showBig(el: HTMLElement | null) {
    if (el === btCurrent) return;
    if (btCurrent) {
      const old = btCurrent;
      if (old.classList.contains("k-gravy")) gsap.to(old.querySelectorAll(".l"), { "--mark": 0, duration: 0.4, ease: "power2.in", overwrite: true });
      gsap.to(old.querySelectorAll(".c"), {
        yPercent: -40,
        opacity: 0,
        duration: 0.6,
        ease: "power2.inOut",
        stagger: 0.004,
        overwrite: true,
        onComplete: () => {
          if (old !== btCurrent) old.classList.remove("on");
        },
      });
    }
    btCurrent = el;
    if (el) el.classList.add("on");
    // "Cut it. Pour it. Sorted." lands one step at a time, each with its marker stroke.
    if (el?.classList.contains("k-gravy")) {
      const quick = reduced ? 0 : 1;
      el.querySelectorAll(".l").forEach((l, j) => {
        const at = quick * (0.25 + j * 0.5);
        gsap.fromTo(l.querySelectorAll(".c"), { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: quick * 0.9 + 0.01, ease: "expo.out", stagger: quick * 0.02, delay: at, overwrite: true });
        gsap.fromTo(l, { "--mark": 0 }, { "--mark": 1, duration: quick * 0.6 + 0.01, ease: "power3.out", delay: at + quick * 0.25, overwrite: true });
      });
    } else if (el)
      gsap.fromTo(el.querySelectorAll(".c"), { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: reduced ? 0.01 : 1.5, ease: "expo.out", stagger: reduced ? 0 : 0.014, delay: 0.25, overwrite: true });
  }

  const ticks = $("#ticks");
  ticks.innerHTML = "";
  SCENES.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "tick";
    b.innerHTML = "<i></i>";
    b.setAttribute("aria-label", `Scene ${i + 1}: ${s.name}`);
    b.onclick = () => goScene(i);
    ticks.appendChild(b);
  });

  const flavoursEl = $("#flavours");
  flavoursEl.innerHTML =
    '<button class="sw" id="flPrev" aria-label="Previous sauce">‹</button><i class="dot" id="flDot"></i><small id="flavName"></small><button class="sw" id="flNext" aria-label="Next sauce">›</button><button class="pill sm" id="flAll">All ' +
    FLAVOURS.length +
    " sauces</button>";
  $("#flPrev").onclick = () => selectFlavour((S.sel + FLAVOURS.length - 1) % FLAVOURS.length, true);
  $("#flNext").onclick = () => selectFlavour((S.sel + 1) % FLAVOURS.length, true);
  $("#flAll").onclick = () => openRange();

  let rangeBuilt = false;
  function buildRange() {
    if (rangeBuilt) return;
    rangeBuilt = true;
    $("#rangeBody").innerHTML = CATS.map(
      ([c, label]) =>
        `<h4>${label} <span>${FLAVOURS.filter((f) => f.cat === c).length}</span></h4><div class="grid">` +
        FLAVOURS.map((f, i) =>
          f.cat !== c
            ? ""
            : `<button class="rp" data-i="${i}"><img alt="" loading="lazy" decoding="async" src="${artSrc(f.id)}"><b>${f.name}</b><small>${f.tag}</small></button>`
        ).join("") +
        "</div>"
    ).join("");
  }
  $("#rangeBody").addEventListener(
    "click",
    (e) => {
      const b = (e.target as HTMLElement).closest(".rp") as HTMLElement | null;
      if (!b) return;
      const i = +(b.dataset.i || 0);
      closeSheets();
      selectFlavour(i, true);
      carGo(i);
    },
    { signal }
  );
  function openRange() {
    buildRange();
    openSheet("range");
    $("#rangeBody")
      .querySelectorAll<HTMLElement>(".rp")
      .forEach((b) => b.classList.toggle("on", +(b.dataset.i || 0) === S.sel));
  }

  $("#carCats").innerHTML = CATS.map(([c, label]) => `<button class="cat" data-c="${c}">${label}</button>`).join("");
  $("#carCats").addEventListener(
    "click",
    (e) => {
      const b = (e.target as HTMLElement).closest(".cat") as HTMLElement | null;
      if (b) carGo(FLAVOURS.findIndex((f) => f.cat === b.dataset.c));
    },
    { signal }
  );

  const DOCK: Record<string, [string, () => void][]> = {
    hero: [["Look closer", () => inspect()], ["Open the pouch", () => burstBox()], ["Make it yours", () => openCustom()], ["Start cooking ↓", () => goScene(1)]],
    rotate: [["Spin", () => { user.vy += 9; }], ["Customise", () => openCustom()], ["Next ↓", () => goScene(2)]],
    explode: [["Stir it up", () => pulseCloud()], ["Next ↓", () => goScene(3)]],
    gravy: [["Pour again", () => pourAgain()], ["Touch the surface", () => splash(kGravyMat, new THREE.Vector3(rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4)))], ["Stir", () => { ladleState.vel += 6; }], ["Next ↓", () => goScene(4)]],
    cook: [["Stir", () => { ladleState.vel += 6; }], ["Flame up", () => setHeat(Math.min(3, Math.round(S.heat) + 1))], ["Flame down", () => setHeat(Math.max(0, Math.round(S.heat) - 1))], ["Pour again", () => pourAgain()]],
    dish: [["Reveal", () => autoReveal()], ["Cover again", () => dropCloth()], ["Next ↓", () => goScene(6)]],
    specs: [["Enquire", () => openSheet("enquire")], ["See the range ↓", () => goScene(7)]],
    collection: [["Enquire", () => openSheet("enquire")], ["Back to top ↑", () => goScene(0)]],
  };

  function refreshScene(force = false) {
    const i = clamp(Math.round(S.P), 0, NS - 1);
    if (i === S.scene && !force) return;
    S.scene = i;
    const s: any = SCENES[i];
    [...ticks.children].forEach((b, j) => b.classList.toggle("on", j === i));
    $("#eyebrow").innerHTML = `<b>${s.name}</b>`;
    const alt = s.key === "dish" && S.revealed;
    $("#caption").textContent = alt ? s.capAlt : s.cap;
    $("#hint").innerHTML = s.hint.map((h: string) => `<span>${h}</span>`).join("");
    $("#dock").innerHTML = "";
    for (const [label, fn] of DOCK[s.key]) {
      const b = document.createElement("button");
      b.className = "pill";
      b.textContent = label;
      b.onclick = fn;
      $("#dock").appendChild(b);
    }
    flavoursEl.style.display = i === 0 ? "flex" : "none";
    $("#carCats").classList.toggle("show", s.key === "collection");
    document.body.classList.toggle("k-collection", s.key === "collection");
    showBig(alt ? ((isBiryani() && btEls[i].altB) || (isRice() && btEls[i].altR) || btEls[i].alt) : btEls[i].main);
    if (s.key === "specs") countUp();
  }

  function countUp() {
    root.querySelectorAll<HTMLElement>("[data-count]").forEach((el, k) => {
      const o = { v: 0 },
        to = +(el.dataset.count || 0);
      gsap.to(o, { v: to, duration: 1.4, delay: 0.15 + k * 0.1, ease: "power3.out", onUpdate: () => (el.textContent = String(Math.round(o.v))) });
    });
    gsap.fromTo("#specs .spec, #specs .cert, #specs .supply > div", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.045, ease: "power3.out", overwrite: true });
  }

  let toastT: number | undefined;
  function toast(msg: string) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearT(toastT);
    toastT = setT(() => t.classList.remove("on"), 2200);
  }

  const CALLOUTS = [
    { p: new THREE.Vector3(PW / 2 - 0.03, 0.45, 0), side: "right", k: "Sealed fresh", t: "Keeps for 18 months, no fridge needed" },
    { p: new THREE.Vector3(-PW / 2 + 0.03, -0.25, 0), side: "left", k: "Recipe on the back", t: "Three easy steps" },
    { p: new THREE.Vector3(-PW * 0.42, PH * 0.44, 0), side: "left", k: "Easy to open", t: "Just cut the corner" },
    { p: new THREE.Vector3(0, -PH / 2 + 0.1, 0.2), side: "right", k: "1 kg pouch", t: "Stands up on its own" },
  ];
  const calloutsWrap = $("#callouts");
  calloutsWrap.innerHTML = "";
  const calloutEls = CALLOUTS.map((c) => {
    const el = document.createElement("div");
    el.className = "callout " + (c.side === "left" ? "left" : "");
    el.innerHTML = `<div><em>${c.k}</em>${c.t}</div>`;
    calloutsWrap.appendChild(el);
    return el;
  });

  /* =====================================================================
     13. Flavour selection, customisation, bag, enquiry
     ===================================================================== */
  const flip = { v: 0 };
  const custPop = { v: 0 };

  function selectFlavour(i: number, animate = false) {
    i = clamp(i, 0, FLAVOURS.length - 1);
    const apply = () => {
      S.sel = i;
      const f = FLAVOURS[i];
      setHeroMats(i);
      document.documentElement.style.setProperty("--flav", f.color);
      for (const m of [gravyBlobMat, kGravyMat, dGravyMat, streamMat]) m.color.set(f.gravy);
      pasteMat.color.set(f.paste);
      moundMat.color.set(f.paste);
      for (const m of [gravyBlobMat, kGravyMat, dGravyMat]) m.userData.u.uCream.value = f.cream * (m === dGravyMat ? 0.8 : 0);
      paintClothStripe(f.color);
      if (S._dishKind !== undefined && S._dishKind !== f.dish && cloth.active && !S.revealed) resetCloth();
      S._dishKind = f.dish;
      if (f.dish === "rice") paintRice(f);
      $("#flDot").style.background = f.color;
      $("#carCats").querySelectorAll<HTMLElement>(".cat").forEach((b) => b.classList.toggle("on", b.dataset.c === f.cat));
      $("#flavName").textContent = `${f.name} · ${formatPrice(unitPrice(i))}`;
      $("#carName").textContent = f.name;
      $("#carSub").innerHTML = `${f.tag} · ${f.sub}<span class="n"> · ${i + 1} of ${FLAVOURS.length}</span>`;
      $("#carPrice").textContent = formatPrice(unitPrice(i));
      if ($("#custom").classList.contains("open")) fillCustom();
    };
    if (animate && Math.abs(S.P) < 1.5) {
      gsap
        .timeline()
        .to(flip, { v: -0.15, duration: 0.14, ease: "power2.in" })
        .to(flip, {
          v: Math.PI,
          duration: 0.5,
          ease: "power3.in",
          onComplete: () => {
            apply();
            flip.v = -Math.PI;
          },
        })
        .to(flip, { v: 0, duration: 1.1, ease: "power3.out" });
    } else apply();
    if (Math.round(car.target) !== i) car.target = i;
  }

  function fillCustom() {
    const i = S.sel,
      o = cust[i];
    $("#cuName").textContent = FLAVOURS[i].name;
    $("#cuSize").innerHTML = SIZES.map((s, k) => `<button type="button" aria-pressed="${k === o.size}" data-k="${k}">${s.label}</button>`).join("");
    $("#cuFinish").innerHTML = FINISHES.map((s, k) => `<button type="button" aria-pressed="${k === o.finish}" data-k="${k}">${s}</button>`).join("");
    $<HTMLInputElement>("#cuHeat").value = String(o.heat);
    $("#cuHeatLbl").textContent = HEATS[o.heat - 1];
    $("#qVal").textContent = String(o.qty);
    $("#cuTotal").textContent = formatPrice(unitPrice(i) * o.qty);
  }

  function changeCustom(fn: (o: (typeof cust)[number]) => void) {
    const i = S.sel;
    fn(cust[i]);
    paintProduct(i);
    fillCustom();
    selectFlavour(i, false);
    gsap.fromTo(custPop, { v: 1 }, { v: 0, duration: 0.9, ease: "power2.out" });
  }

  $("#cuSize").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button") as HTMLElement | null;
    if (b) changeCustom((o) => (o.size = +(b.dataset.k || 0)));
  }, { signal });
  $("#cuFinish").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button") as HTMLElement | null;
    if (b) changeCustom((o) => (o.finish = +(b.dataset.k || 1)));
  }, { signal });
  $<HTMLInputElement>("#cuHeat").addEventListener("input", (e) => changeCustom((o) => (o.heat = +(e.target as HTMLInputElement).value)), { signal });
  $("#qMinus").onclick = () => {
    cust[S.sel].qty = Math.max(1, cust[S.sel].qty - 1);
    fillCustom();
  };
  $("#qPlus").onclick = () => {
    cust[S.sel].qty = Math.min(99, cust[S.sel].qty + 1);
    fillCustom();
  };
  $("#cuAdd").onclick = () => {
    addToBag(S.sel);
    closeSheets();
  };
  $("#cuBulk").onclick = () => {
    $<HTMLSelectElement>("#eType").value = "Retailer or distributor";
    $<HTMLTextAreaElement>("#eMsg").value = `Bulk quote for ${FLAVOURS[S.sel].name}, ${SIZES[cust[S.sel].size].label}, ${FINISHES[cust[S.sel].finish].toLowerCase()} finish.`;
    openSheet("enquire");
  };

  function openSheet(id: string) {
    closeSheets();
    const el = root.querySelector(`#${id}`) as HTMLElement | null;
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    setT(() => (el.querySelector("button, input") as HTMLElement | null)?.focus({ preventScroll: true }), 300);
  }
  function closeSheets() {
    root.querySelectorAll(".sheet.open").forEach((s) => {
      s.classList.remove("open");
      s.setAttribute("aria-hidden", "true");
    });
  }
  root.querySelectorAll<HTMLElement>("[data-close]").forEach((b) => (b.onclick = () => closeSheets()));
  function openCustom() {
    fillCustom();
    openSheet("custom");
  }

  let bag: any[] = ((store("granmaas-bag-v2") as any[]) || []).filter((b) => FLAVOURS[b.i]);
  function saveBag() {
    store("granmaas-bag-v2", bag);
    renderBag();
  }
  function addToBag(i: number) {
    const o = cust[i],
      key = `${i}-${o.size}-${o.heat}-${o.finish}`;
    const ex = bag.find((b) => b.key === key);
    if (ex) ex.qty += o.qty;
    else bag.push({ key, i, size: o.size, heat: o.heat, finish: o.finish, qty: o.qty });
    saveBag();
    toast(`${FLAVOURS[i].name} added to your bag`);
    gsap.fromTo("#btnBag", { scale: 1.15 }, { scale: 1, duration: 0.7, ease: "power2.out" });
    gsap.fromTo(custPop, { v: 1.4 }, { v: 0, duration: 1, ease: "power2.out" });
  }
  const bagPrice = (b: any) => FLAVOURS[b.i].price * SIZES[b.size].mult * b.qty;
  function renderBag() {
    $("#bagCount").textContent = String(bag.reduce((a, b) => a + b.qty, 0));
    const el = $("#bagItems");
    if (!bag.length) {
      el.innerHTML = '<p class="empty">Your bag is empty. Hold any pack to customise it, then add it here.</p>';
      $("#bagTotal").textContent = formatPrice(0);
      return;
    }
    el.innerHTML = bag
      .map(
        (b, k) =>
          `<div class="item"><i style="background:${FLAVOURS[b.i].color}"></i><div><b>${FLAVOURS[b.i].name}</b><small>${SIZES[b.size].label} · ${HEATS[b.heat - 1]} · ${FINISHES[b.finish]} · ×${b.qty}</small><button data-rm="${k}">Remove</button></div><span class="price">${formatPrice(bagPrice(b))}</span></div>`
      )
      .join("");
    $("#bagTotal").textContent = formatPrice(bag.reduce((a, b) => a + bagPrice(b), 0));
  }
  $("#bagItems").addEventListener(
    "click",
    (e) => {
      const b = (e.target as HTMLElement).closest("[data-rm]") as HTMLElement | null;
      if (b) {
        bag.splice(+(b.dataset.rm || 0), 1);
        saveBag();
      }
    },
    { signal }
  );
  $("#btnBag").onclick = () => {
    renderBag();
    openSheet("bag");
  };
  $("#bagEnquire").onclick = () => {
    if (!bag.length) {
      toast("Add a pack first");
      return;
    }
    openSheet("enquire");
  };
  $("#carAdd").onclick = () => addToBag(S.sel);
  $("#carCustom").onclick = () => openCustom();
  $("#carPrev").onclick = () => carGo(car.target - 1);
  $("#carNext").onclick = () => carGo(car.target + 1);
  $<HTMLFormElement>("#enqForm").addEventListener(
    "submit",
    async (e) => {
      e.preventDefault();
      const name = $<HTMLInputElement>("#eName").value.trim(),
        mail = $<HTMLInputElement>("#eMail").value.trim(),
        err = $("#eErr");
      if (!name) {
        err.textContent = "Add your name so we know who to reply to.";
        $("#eName").focus();
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(mail)) {
        err.textContent = "Enter an email address like name@example.com.";
        $("#eMail").focus();
        return;
      }
      err.textContent = "";
      const payload = {
        name,
        company: $<HTMLInputElement>("#eCo").value,
        email: mail,
        type: $<HTMLSelectElement>("#eType").value,
        message: $<HTMLTextAreaElement>("#eMsg").value,
        bag,
        at: new Date().toISOString(),
      };
      if (ENQUIRY_ENDPOINT) {
        try {
          const r = await fetch(ENQUIRY_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          if (!r.ok) throw 0;
          toast("Enquiry sent. We reply within two working days.");
        } catch {
          err.textContent = "The enquiry could not be sent. Check your connection and try again.";
          return;
        }
      } else {
        const all = (store("granmaas-enquiries") as any[]) || [];
        all.push(payload);
        store("granmaas-enquiries", all);
        toast("Enquiry saved on this device. Send mail to info@granmaas.org anytime.");
      }
      (e.target as HTMLFormElement).reset();
      closeSheets();
    },
    { signal }
  );
  renderBag();

  /* =====================================================================
     14. Interactions
     ===================================================================== */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(),
    ndcTarget = new THREE.Vector2();
  const ptr: any = { x: 0, y: 0, down: false, sx: 0, sy: 0, t0: 0, moved: false, h: null, hit: null, lx: 0, ly: 0, lt: 0, vx: 0, vy: 0, lp: null, lpFired: false, lastClick: 0, lastH: null, clickT: null, axis: null, type: "mouse", inside: false };
  const user = { y: 0, vy: 0, x: 0, vx: 0, tiltX: 0, tiltY: 0, stretch: 0, sv: 0, st: 0, dragging: false };
  const insp = { z: 0, spin: 0, s: 1, busy: false };
  const burst = { v: 0 };
  const intro = { y: 0, sx: 1, sy: 1, cam: 0, sweep: 0 };

  function setNdc(cx: number, cy: number) {
    const r = canvas.getBoundingClientRect();
    ptr.x = cx - r.left;
    ptr.y = cy - r.top;
    ndcTarget.set((ptr.x / r.width) * 2 - 1, -(ptr.y / r.height) * 2 + 1);
  }
  function pick(objs: any[], recursive = false) {
    raycaster.setFromCamera(ndcTarget, camera);
    const h = raycaster.intersectObjects(objs, recursive);
    return h[0] || null;
  }
  function planeHit(normal: any, point: any) {
    raycaster.setFromCamera(ndcTarget, camera);
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, point);
    const o = new THREE.Vector3();
    return raycaster.ray.intersectPlane(pl, o) ? o : null;
  }
  const inRange = (a: number, b: number) => S.P > a && S.P < b;
  const stageW = () => stage.clientWidth;

  const H: any[] = [];
  H.push({
    name: "box",
    cursor: "grab",
    active: () => (inRange(-1, 1.45) || inRange(5.75, 6.6)) && !insp.busy,
    pick: () => pick(pickBox),
    down() { user.dragging = true; canvas.style.cursor = "grabbing"; },
    drag(dx: number, dy: number, dt: number) {
      user.y += dx * 0.011;
      user.vy = lerp(user.vy, (dx * 0.011) / dt, 0.4);
      user.x = clamp(user.x + dy * 0.006, -0.7, 0.7);
      user.st = clamp(Math.hypot(dx, dy) / dt / 2600, 0, 0.14);
    },
    up() { user.dragging = false; user.st = 0; },
    click: () => inspect(),
    dbl: () => burstBox(),
    long: () => openCustom(),
  });
  H.push({
    name: "spice",
    cursor: "pointer",
    active: () => inRange(1.6, 2.45),
    pick: () => pick(cloud.map((c) => c.mesh)),
    drag(dx: number) {
      comp.vel = lerp(comp.vel, (dx * 0.004) / (1 / 60), 0.3);
      comp.rot += dx * 0.004;
    },
    click: (h: any) => {
      const d = cloud.find((c) => c.mesh === h.object);
      if (d) {
        d.pop[h.instanceId] = 1;
      }
    },
  });
  H.push({
    name: "ladle",
    cursor: "grab",
    active: () => inRange(3.35, 4.55),
    pick: () => pick([lBowl, lHandle, lGrip]),
    down() { this.prev = null; ladleState.held = true; },
    drag(_dx: number, _dy: number, dt: number) {
      const p = planeHit(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, KY + 0.6, 0));
      if (!p) return;
      const a = Math.atan2(-p.z, p.x);
      if (this.prev != null) {
        let d = a - this.prev;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        ladleState.a += d;
        ladleState.vel = lerp(ladleState.vel, d / dt, 0.35);
      }
      this.prev = a;
    },
    up() { ladleState.held = false; },
  });
  H.push({
    name: "knob",
    cursor: "ew-resize",
    active: () => inRange(3.35, 4.55),
    pick: () => pick([knobBody, knobGrip]),
    down() { knobState.held = true; gsap.killTweensOf(knobState); },
    drag(dx: number, dy: number) {
      knobState.a = clamp(knobState.a + (dx - dy) * 0.012, -0.15, Math.PI * 1.5 + 0.15);
      S.heat = clamp((knobState.a / (Math.PI * 1.5)) * 3, 0, 3);
    },
    up() {
      knobState.held = false;
      setHeat(Math.round(clamp((knobState.a / (Math.PI * 1.5)) * 3, 0, 3)));
    },
    click: () => setHeat((Math.round(S.heat) + 1) % 4),
  });
  H.push({
    name: "kadai",
    cursor: "pointer",
    active: () => inRange(2.62, 4.55),
    pick: () => pick([kadai, kGravy]),
    hover: (h: any) => {
      if (h.object === kGravy) {
        kGravyMat.userData.u.uPoint.value.copy(kGravy.worldToLocal(h.point.clone()));
        kGravyMat.userData.u.uPulse.value = Math.max(kGravyMat.userData.u.uPulse.value, 0.3);
      }
    },
    click: (h: any) => splash(kGravyMat, kGravy.worldToLocal(h.point.clone())),
    dbl: () => pourAgain(),
  });
  H.push({
    name: "cloth",
    cursor: "grab",
    active: () => inRange(4.6, 5.5) && cloth.active && !cloth.fading,
    pick: () => pick([clothMesh]),
    down(h: any) {
      const f = h.face;
      let best = f.a,
        bd = 1e9;
      for (const k of [f.a, f.b, f.c]) {
        const d = _v.fromArray(cloth.p, k * 3).distanceTo(h.point);
        if (d < bd) {
          bd = d;
          best = k;
        }
      }
      cloth.grab = best;
      cloth.target.fromArray(cloth.p, best * 3);
      this.plane = cloth.target.clone();
      canvas.style.cursor = "grabbing";
    },
    drag() {
      const p = planeHit(camera.getWorldDirection(new THREE.Vector3()).negate(), this.plane);
      if (p) {
        p.y = Math.max(p.y, TABLE + 0.05);
        cloth.target.lerp(p, 0.6);
      }
    },
    up() { cloth.grab = -1; },
    click: () => autoReveal(),
  });
  H.push({
    name: "dish",
    cursor: "pointer",
    active: () => inRange(4.6, 5.5) && S.revealed,
    pick: () => pick([bowl, dGravy]),
    hover: (h: any) => {
      if (h.object === dGravy) {
        dGravyMat.userData.u.uPoint.value.copy(dGravy.worldToLocal(h.point.clone()));
        dGravyMat.userData.u.uPulse.value = Math.max(dGravyMat.userData.u.uPulse.value, 0.3);
      }
    },
    click: () => garnishRain(),
    dbl: () => dropCloth(),
  });
  let carHover = -1;
  H.push({
    name: "car",
    cursor: "pointer",
    active: () => S.P > 6.6,
    pick: () => pick(carItems.filter((c) => c.g.visible).map((c) => c.box)),
    hover: (h: any) => { carHover = h.object.userData.car; },
    down() { car.drag = true; },
    drag(dx: number) {
      car.cur -= dx / (stageW() * 0.26);
      car.vel = lerp(car.vel, -dx / (stageW() * 0.26) / (1 / 60), 0.3);
    },
    up() {
      car.drag = false;
      carGo(car.cur + clamp(car.vel * 0.18, -1.6, 1.6));
    },
    click: (h: any) => {
      const i = h.object.userData.car;
      if (i !== Math.round(car.target)) carGo(i);
      else {
        const it = carItems[i];
        gsap.to(it, { spin: it.spin + TAU, duration: 1.6, ease: "power2.inOut" });
      }
    },
    long: (h: any) => {
      carGo(h.object.userData.car);
      selectFlavour(h.object.userData.car);
      openCustom();
    },
  });

  const BG = {
    name: "bg",
    cursor: "",
    active: () => true,
    pick: () => ({}),
    drag(dx: number, dy: number, dt: number) {
      if (ptr.axis === "y") {
        if (ptr.type !== "mouse" && !S.showcase)
          lenis ? lenis.scrollTo(lenis.scroll - dy, { immediate: true }) : window.scrollBy(0, -dy);
        return;
      }
      if (inRange(1.6, 2.45)) {
        comp.rot += dx * 0.004;
        comp.vel = lerp(comp.vel, (dx * 0.004) / dt, 0.3);
      } else if (S.P > 6.6) {
        car.drag = true;
        car.cur -= dx / (stageW() * 0.26);
        car.vel = lerp(car.vel, -dx / (stageW() * 0.26) / dt, 0.3);
      } else if (inRange(-1, 1.45)) {
        user.y += dx * 0.006;
        user.vy = lerp(user.vy, (dx * 0.006) / dt, 0.3);
      }
    },
    up() {
      if (ptr.axis === "y" && ptr.type !== "mouse" && lenis && !S.showcase)
        lenis.scrollTo(lenis.scroll - ptr.vy * 0.35, { duration: 0.9 });
      if (car.drag) {
        car.drag = false;
        carGo(car.cur + clamp(car.vel * 0.18, -1.6, 1.6));
      }
    },
  };

  function findHandler() {
    for (const h of H) {
      if (!h.active()) continue;
      const hit = h.pick();
      if (hit) return [h, hit];
    }
    return [BG, null];
  }

  const ring = $("#ring");
  let hoverPending = false,
    hoverH: any = null;

  canvas.addEventListener(
    "pointerdown",
    (e) => {
      setNdc(e.clientX, e.clientY);
      ptr.type = e.pointerType;
      const [h, hit] = findHandler();
      Object.assign(ptr, { down: true, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), t0: performance.now(), moved: false, h, hit, lpFired: false, axis: null, vx: 0, vy: 0 });
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      h.down?.(hit, e);
      if (h.long) {
        ring.style.left = ptr.x + "px";
        ring.style.top = ptr.y + "px";
        ring.classList.remove("go");
        void ring.getBoundingClientRect();
        ring.classList.add("go");
        ptr.lp = setT(() => {
          ptr.lpFired = true;
          ring.classList.remove("go");
          if (navigator.vibrate) navigator.vibrate(12);
          h.long(hit);
          if (h.up) h.up();
        }, 540);
      }
    },
    { signal }
  );

  canvas.addEventListener(
    "pointermove",
    (e) => {
      setNdc(e.clientX, e.clientY);
      ptr.inside = true;
      if (!ptr.down) {
        hoverPending = true;
        return;
      }
      const now = performance.now(),
        dt = Math.max((now - ptr.lt) / 1000, 1 / 240),
        dx = e.clientX - ptr.lx,
        dy = e.clientY - ptr.ly;
      ptr.vx = lerp(ptr.vx, dx / dt, 0.4);
      ptr.vy = lerp(ptr.vy, dy / dt, 0.4);
      ptr.lx = e.clientX;
      ptr.ly = e.clientY;
      ptr.lt = now;
      if (!ptr.moved && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 6) {
        ptr.moved = true;
        clearT(ptr.lp);
        ring.classList.remove("go");
        ptr.axis = Math.abs(e.clientY - ptr.sy) > Math.abs(e.clientX - ptr.sx) * 1.2 ? "y" : "x";
      }
      if (ptr.moved && !ptr.lpFired) ptr.h.drag?.(dx, ptr.h === H.find((x) => x.name === "car") ? dt : dy, dt);
    },
    { signal }
  );

  function endPointer(e: PointerEvent) {
    if (!ptr.down) return;
    ptr.down = false;
    clearT(ptr.lp);
    ring.classList.remove("go");
    const h = ptr.h,
      hit = ptr.hit;
    if (ptr.lpFired) {
      canvas.style.cursor = "";
      return;
    }
    if (!ptr.moved && e.type === "pointerup") {
      h.up?.(e);
      const now = performance.now();
      if (h.dbl) {
        if (now - ptr.lastClick < 320 && ptr.lastH === h) {
          clearT(ptr.clickT);
          ptr.lastClick = 0;
          h.dbl(hit);
        } else {
          ptr.lastClick = now;
          ptr.lastH = h;
          ptr.clickT = setT(() => h.click?.(hit), 260);
        }
      } else h.click?.(hit);
    } else h.up?.(e);
    canvas.style.cursor = "";
  }
  canvas.addEventListener("pointerup", endPointer, { signal });
  canvas.addEventListener("pointercancel", endPointer, { signal });
  canvas.addEventListener("pointerleave", () => { ptr.inside = false; }, { signal });

  function doHover() {
    if (!hoverPending || ptr.down) return;
    hoverPending = false;
    carHover = -1;
    let found = null;
    for (const h of H) {
      if (!h.active()) continue;
      const hit = h.pick();
      if (hit) {
        found = h;
        h.hover?.(hit);
        break;
      }
    }
    hoverH = found;
    canvas.style.cursor = found ? found.cursor : "";
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      if (e.key === "Escape") {
        closeSheets();
      }
      if (S.P > 6.6 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        carGo(car.target + (e.key === "ArrowRight" ? 1 : -1));
        e.preventDefault();
      }
    },
    { signal }
  );

  function inspect() {
    if (insp.busy) return;
    insp.busy = true;
    gsap
      .timeline({ onComplete: () => (insp.busy = false) })
      .to(insp, { z: 1.6, spin: "+=" + TAU, duration: 2.6, ease: "power2.inOut" })
      .to(insp, { z: 0, duration: 1.6, ease: "power3.inOut" }, "+=0.4");
  }
  function burstBox() {
    gsap.killTweensOf(burst);
    gsap.timeline().to(burst, { v: 1, duration: 1.6, ease: "power3.inOut" }).to(burst, { v: 0, duration: 1.6, ease: "power3.inOut" }, "+=1.6");
  }
  function heroDrop() {
    gsap.killTweensOf(intro);
    if (reduced) {
      intro.y = 0;
      intro.cam = 0;
      intro.sweep = 0;
      return;
    }
    gsap.fromTo(intro, { cam: 0.38, y: -0.12, sweep: -1.1 }, { cam: 0, y: 0, sweep: 0, duration: 4.2, ease: "power3.out" });
  }
  function splash(mat: any, p: any) {
    mat.userData.u.uPoint.value.copy(p);
    gsap.fromTo(mat.userData.u.uPulse, { value: 1.6 }, { value: 0, duration: 1.6, ease: "power2.out" });
  }
  function pulseCloud() {
    gsap.fromTo(
      { v: 1 },
      { v: 1 },
      {
        v: 0,
        duration: 1.4,
        ease: "power2.out",
        onUpdate(this: any) {
          repelBoost = this.targets()[0].v;
        },
      }
    );
    ndcTarget.set(rnd(-0.3, 0.3), rnd(-0.2, 0.2));
    comp.vel += 1.6;
  }
  function setHeat(h: number, silent = false) {
    h = clamp(h, 0, 3);
    gsap.to(knobState, {
      a: (h / 3) * Math.PI * 1.5,
      duration: silent ? 0.3 : 1.4,
      ease: "power2.inOut",
      onUpdate: () => (S.heat = clamp((knobState.a / (Math.PI * 1.5)) * 3, 0, 3)),
    });
  }
  function hideGarnish() {
    for (const g of gData) g.t = -1;
    dishFx.cream = 0;
    creamMesh.geometry.setDrawRange(0, 0);
  }
  function garnishRain() {
    const now = S.t;
    gData.forEach((g, i) => {
      g.t = now + g.d + i * 0.01;
      const a = rnd(0, TAU),
        r = Math.sqrt(Math.random()) * 0.62;
      g.x = Math.cos(a) * r;
      g.z = Math.sin(a) * r;
      g.ry = rnd(0, TAU);
    });
  }
  function triggerReveal() {
    if (S.revealed) return;
    S.revealed = true;
    cloth.fading = true;
    cloth.grab = -1;
    gsap.to(clothMat, {
      opacity: 0,
      duration: 1.2,
      delay: 1.4,
      ease: "power2.inOut",
      onComplete: () => {
        cloth.active = false;
        clothMesh.visible = false;
      },
    });
    gsap.fromTo(dishFx, { cream: 0 }, { cream: 1, duration: 1.6, delay: 0.35, ease: "power2.inOut" });
    garnishRain();
    splash(dGravyMat, new THREE.Vector3(0, 0, 0));
    refreshScene(true);
  }
  function autoReveal() {
    if (!cloth.active) resetCloth();
    if (cloth.fading) return;
    const k = (CN - 1) * CN;
    cloth.grab = k;
    cloth.target.fromArray(cloth.p, k * 3);
    const start = cloth.target.clone(),
      end = new THREE.Vector3(DISH.x + 3.4, TABLE + 2.2, DISH.z + 2.6),
      o = { t: 0 };
    gsap.to(o, {
      t: 1,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate: () => {
        cloth.target.lerpVectors(start, end, o.t);
        cloth.target.y += Math.sin(o.t * Math.PI) * 1.1;
      },
      onComplete: () => {
        cloth.grab = -1;
      },
    });
  }

  /* =====================================================================
     15. Scroll (Lenis + ScrollTrigger)
     ===================================================================== */
  gsap.registerPlugin(ScrollTrigger);
  let lenis: any = null;
  let lenisRaf: ((t: number) => void) | null = null;
  if (!reduced && Lenis) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.8, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    lenisRaf = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);
  }
  const scrollP = { v: 0 };
  const trackEl = $("#track");
  const st = ScrollTrigger.create({
    trigger: trackEl,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (s: any) => {
      scrollP.v = s.progress * (NS - 1);
    },
  });
  const sceneY = (i: number) => (i * Math.max(trackEl.scrollHeight - window.innerHeight, 0)) / (NS - 1);
  let autoScroll = false;
  let goSceneTimer: number | undefined;
  function goScene(i: number) {
    closeSheets();
    if (S.showcase) return;
    autoScroll = true;
    clearT(goSceneTimer);
    goSceneTimer = setT(() => (autoScroll = false), 2200);
    if (lenis) {
      lenis.scrollTo(sceneY(i), {
        duration: 1.6,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        onComplete: () => {
          autoScroll = false;
        },
      });
    } else {
      window.scrollTo({ top: sceneY(i), behavior: "smooth" });
      setT(() => (autoScroll = false), 1200);
    }
  }

  /* =====================================================================
     16. Presentation stage. The player (components/Presentation.tsx) tells it
         which scene to show; timing and narration live there.
     ===================================================================== */
  const director = (() => {
    const P = { v: 0 },
      virt = { x: 0, y: 0, on: false },
      shift = { v: 0, to: 0, y: 0 };
    let cues: number[] = [];
    let star = S.sel;
    const cue = (sec: number, fn: () => void) => cues.push(setT(() => S.showcase && fn(), sec * 1000));
    const clear = () => {
      cues.forEach((c) => clearT(c));
      cues = [];
      virt.on = false;
      gsap.killTweensOf([virt, P]);
    };
    const sweep = () => {
      virt.on = true;
      gsap.fromTo(virt, { x: -0.7, y: -0.1 }, { x: 0.8, y: 0.15, duration: 2.6, ease: "sine.inOut", onComplete: () => (virt.on = false) });
      const o = { v: 0.5 };
      gsap.to(o, { v: 0, duration: 2.6, onUpdate: () => (repelBoost = o.v) });
    };
    const CUES: (() => void)[] = [
      () => cue(4.5, inspect),
      () => [1.4, 5.5, 9.5].forEach((t) => cue(t, () => (user.vy += 7))),
      () => [2.2, 6.5, 10.5].forEach((t) => cue(t, sweep)),
      () => {},
      () => {
        cue(0.9, () => setHeat(2));
        [1.8, 4.6, 7.6, 10.6].forEach((t) => cue(t, () => (ladleState.vel += 4)));
      },
      () => cue(2.8, autoReveal),
      () => {},
      () => [2, 4, 6, 8, 10].forEach((t, k) => cue(t, () => carGo((star + k + 1) % FLAVOURS.length))),
    ];
    function show(i: number, sauce = star) {
      i = clamp(i, 0, NS - 1);
      clear();
      const from = P.v,
        jump = from < 0 || i < from || i - from > 1;
      star = clamp(sauce, 0, FLAVOURS.length - 1);
      if (jump) {
        gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: "power2.out", overwrite: true });
        P.v = camS.p = i;
        resetAll();
        if (i === 0) heroDrop();
      } else if (i !== from) gsap.to(P, { v: i, duration: 2, ease: "power2.inOut" });
      if (S.sel !== star && i !== 7) selectFlavour(star);
      CUES[i]();
    }
    return {
      P,
      virt,
      shift,
      show,
      begin: () => (P.v = -1),
      stop: () => {
        clear();
        gsap.set(canvas, { opacity: 1 });
      },
    };
  })();

  function resetAll() {
    resetCook();
    resetPaste();
    pour.t = 0;
    setHeat(0, true);
    gsap.killTweensOf(clothMat);
    S.revealed = false;
    resetCloth();
    burst.v = 0;
    insp.busy = false;
    insp.s = 1;
    insp.z = 0;
    user.vy = 0;
    user.y = 0;
    comp.vel = 0;
    car.cur = car.target = S.sel;
  }

  function startShowcase() {
    if (S.showcase) return;
    closeSheets();
    S.showcase = true;
    document.body.classList.add("showcase");
    lenis?.stop();
    resize();
    director.begin();
  }
  function stopShowcase() {
    if (!S.showcase) return;
    director.stop();
    S.showcase = false;
    document.body.classList.remove("showcase");
    lenis?.start();
    resize();
    ScrollTrigger.refresh();
    const i = clamp(Math.round(S.P), 0, NS - 1),
      target = sceneY(i);
    lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : window.scrollTo(0, target);
    scrollP.v = i;
    refreshScene(true);
  }

  /* =====================================================================
     17. Resize & frame loop
     ===================================================================== */
  let W = 1,
    Hh = 1;
  function resize() {
    if (disposed) return;
    W = Math.max(stage.clientWidth, 1);
    Hh = Math.max(stage.clientHeight, 1);
    renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh;
    if (camera.view?.enabled) camera.setViewOffset(W, Hh, -W * director.shift.v, Hh * director.shift.y, W, Hh);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  const DISH_CAM = [DISH.x, DISH.z];
  const CAM: [number, number[]][] = [
    [0, [0, 0.8, 9.4, 0, 0.62, 0]],
    [0.1, [0, 0.8, 9.4, 0, 0.62, 0]],
    [1, [0, 1.3, 9.2, 0, 0.62, 0]],
    [1.15, [0, 1.3, 9.2, 0, 0.62, 0]],
    [2, [0, 1.3, 12.4, 0, 0.8, 0]],
    [2.15, [0, 1.3, 12.4, 0, 0.8, 0]],
    [2.4, [0, 0.2, 12.2, 0, -0.8, 0]],
    [2.95, [0, KY + 3.5, 10.4, 0, KY + 1.35, 0]],
    [3.35, [0, KY + 3.5, 10.4, 0, KY + 1.35, 0]],
    [3.75, [0, KY + 4.2, 9.8, 0, KY + 0.95, 0]],
    [4.15, [0, KY + 4.2, 9.8, 0, KY + 0.95, 0]],
    [4.6, [3.6, KY + 3.8, 10.4, 3.6, KY + 0.8, 0]],
    [5, [DISH_CAM[0], TABLE + 3.3, DISH_CAM[1] + 7.2, DISH_CAM[0], TABLE + 1.0, DISH_CAM[1]]],
    [5.15, [DISH_CAM[0], TABLE + 3.3, DISH_CAM[1] + 7.2, DISH_CAM[0], TABLE + 1.0, DISH_CAM[1]]],
    [5.4, [DISH_CAM[0], TABLE + 4.0, DISH_CAM[1] + 7.4, DISH_CAM[0], TABLE + 1.0, DISH_CAM[1]]],
    [5.72, [3.4, -1.2, 11.8, 3.0, -0.8, 0]],
    [6, [0, 0.7, 10.4, 0, 0.6, 0]],
    [6.15, [0, 0.7, 10.4, 0, 0.6, 0]],
    [7, [0, 0.75, 12.4, 0, 0.16, 0]],
  ];
  const GAPS = [0.55, 0.55, 0.5];
  const look = new THREE.Vector3(),
    camPos = new THREE.Vector3();
  const clock = new THREE.Clock();
  const camS = { p: 0 };
  const dipEl = $("#dip");
  const _kp = new THREE.Vector3();
  const FOVK: [number, number][] = [
    [0, 26], [1.15, 24], [2.15, 28], [2.6, 27], [2.95, 22], [3.35, 20], [3.65, 23], [4.15, 22], [4.6, 21], [5.15, 19], [5.4, 22], [5.72, 26], [6.15, 25], [7, 27],
  ];
  const lensEl = $("#lens"),
    leakEl = $("#leak");
  const KEYC = new THREE.Color(0xfff4e8),
    KEYW = new THREE.Color(0xffe0bd),
    RISC = new THREE.Color(0xdfe8ff),
    RIMW = new THREE.Color(0xffa866);
  const bokehTex = (() => {
    const c = makeCanvas(128, 128),
      x = c.getContext("2d")!,
      g = x.createRadialGradient(64, 64, 0, 64, 64, 62);
    g.addColorStop(0, "rgba(255,255,255,.45)");
    g.addColorStop(0.78, "rgba(255,255,255,.6)");
    g.addColorStop(0.9, "rgba(255,255,255,.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.beginPath();
    x.arc(64, 64, 62, 0, TAU);
    x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  scene.add(camera);
  const bokeh = Array.from({ length: 0 }, () => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: bokehTex,
        color: new THREE.Color().setHSL(rnd(0.06, 0.11), 0.85, rnd(0.6, 0.75)),
        transparent: true,
        depthWrite: false,
        depthTest: false,
        opacity: 0,
        toneMapped: false,
      })
    );
    s.renderOrder = 20;
    camera.add(s);
    const sx = Math.random() < 0.5 ? -1 : 1,
      edge = Math.random() < 0.85;
    return {
      s,
      x: edge ? sx * rnd(0.55, 1.05) : rnd(-1, 1),
      y: edge ? rnd(-1, 1) : (Math.random() < 0.5 ? -1 : 1) * rnd(0.6, 1.05),
      z: rnd(2.2, 3.8),
      r: rnd(0.07, 0.2),
      ph: rnd(0, TAU),
      sp: rnd(0.015, 0.05),
      a: rnd(0.5, 1),
    };
  });

  let loaded = false,
    warmed = false;
  function warmShaders(): Promise<unknown> | undefined {
    if (warmed || disposed) return;
    warmed = true;
    return renderer.compileAsync?.(scene, camera).catch(() => {});
  }
  function warmPacks() {
    const order = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((d) => START + d).filter((i) => i >= 0 && i < FLAVOURS.length);
    const step = () => {
      const i = order.shift();
      if (i === undefined || disposed) return;
      ensureCar(i);
      const p = productMats[i];
      if (p) for (const t of [...Object.values(p.tex), p.fxTex]) renderer.initTexture(t);
      setT(step, 180);
    };
    step();
  }
  function afterFirstFrame() {
    const idle = (window as any).requestIdleCallback || ((f: () => void) => setT(f, 200));
    setT(warmPacks, 1500);
    setT(() => idle(() => { if (!disposed) resetCloth(); }, { timeout: 2500 }), 900);
    setT(loadRapier, 1200);
  }

  function frame() {
    if (disposed) return;
    const raw = clock.getDelta(),
      dt = Math.min(raw, 1 / 30);
    S.t += dt;
    tuneQuality(raw);
    const t = S.t;
    const target = S.showcase ? Math.max(director.P.v, 0) : scrollP.v;
    camS.p += (target - camS.p) * (1 - Math.exp(-Math.min(raw, 0.1) * (S.showcase ? 9 : 5.5)));
    if (Math.abs(target - camS.p) < 1e-4) camS.p = target;
    S.P = camS.p;
    const P = clamp(S.P, 0, NS - 1);
    const portrait = W / Hh < 1;
    const aspectK = W / Hh >= 1.25 ? 1 : lerp(1, 1.5, clamp((1.25 - W / Hh) / 0.7, 0, 1));
    refreshScene();

    const kitchenOn = P > 2.2 && P < 5.85;
    const setK = P > 2.55 && P < 4.75;
    const sceneI = Math.round(P);
    bigtype.classList.toggle("top", sceneI <= 5);
    dipEl.style.opacity = "0";

    if (director.virt.on) ndcTarget.set(director.virt.x, director.virt.y);
    ndc.lerp(ndcTarget, 0.06);
    doHover();

    const c = track(CAM, P);
    look.set(c[3], c[4], c[5]);
    /* leaves room for the words beside the picture on wide screens */
    director.shift.to = S.showcase && W / Hh > 1.15 ? lerp(0.17, 0.27, sstep(6.3, 7, P)) : 0;
    const rise = S.showcase && W / Hh <= 1.15 ? 0.07 : 0;
    if (Math.abs(director.shift.to - director.shift.v) > 1e-4 || Math.abs(rise - director.shift.y) > 1e-4) {
      director.shift.y = rise;
      director.shift.v += (director.shift.to - director.shift.v) * (1 - Math.exp(-dt * 4));
      if (Math.abs(director.shift.to - director.shift.v) <= 1e-3) director.shift.v = director.shift.to;
      if (director.shift.v || rise) camera.setViewOffset(W, Hh, -W * director.shift.v, Hh * rise, W, Hh);
      else camera.clearViewOffset();
    }
    const portK = portrait ? sstep(2.6, 3.0, P) * (1 - sstep(4.55, 4.95, P)) : 0;
    look.y += 0.22 * portK;
    const fov = track(FOVK, P),
      dz = Math.tan((13 * Math.PI) / 180) / Math.tan(((fov / 2) * Math.PI) / 180);
    if (Math.abs(camera.fov - fov) > 1e-3) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camPos
      .set(c[0], c[1], c[2])
      .sub(look)
      .multiplyScalar(aspectK * (1 + intro.cam) * dz * (1 + 0.1 * portK))
      .add(look);
    camPos.x += ndc.x * 0.12 + Math.sin(t * 0.31) * 0.03 + Math.sin(t * 0.77) * 0.008;
    camPos.y += ndc.y * 0.08 + Math.sin(t * 0.23 + 1) * 0.022;
    camera.position.copy(camPos);
    camera.lookAt(look);
    if (!reduced) camera.rotateZ(clamp((target - camS.p) * -0.05, -0.035, 0.035));
    raycaster.setFromCamera(ndc, camera);
    ptrRay.copy(raycaster.ray);
    if (!ptr.inside && !director.virt.on && !isTouch) ptrRay.origin.set(0, 50, 0);
    scene.environmentRotation.y = Math.sin(t * 0.11) * 0.55 + intro.sweep;

    ground.position.y = lerp(-1.32, -1.0, sstep(6.6, 7, P));
    groundK.position.y = TABLE;
    groundK.visible = kitchenOn;
    const kd = sstep(2.3, 2.95, P) * (1 - sstep(5.3, 5.85, P)),
      kx = sstep(4.15, 4.9, P) * (1 - sstep(5.3, 5.85, P));
    key.target.position.set(kx * DISH.x * 0.6, kd * (TABLE + 0.8), 0);
    key.position.copy(key.target.position).add(_kp.set(3.5, 7, 4.5));
    key.target.updateMatrixWorld();

    const warm = sstep(2.35, 3.0, P) * (1 - sstep(5.35, 5.9, P));
    key.color.copy(KEYC).lerp(KEYW, warm);
    key.intensity = 1.9 + 0.2 * warm;
    rim.color.copy(RISC).lerp(RIMW, warm);
    rim.intensity = 1.1 + 1.1 * warm;
    scene.environmentIntensity = 1.15 - 0.22 * warm;
    lensEl.style.opacity = (0.5 + 0.5 * warm).toFixed(3);
    leakEl.style.opacity = (warm * 0.85).toFixed(3);
    {
      const hh = Math.tan(((camera.fov / 2) * Math.PI) / 180),
        bk = warm * (S.showcase ? 0.8 : 1);
      for (const b of bokeh) {
        b.y += b.sp * dt;
        if (b.y > 1.1) b.y = -1.1;
        const z = b.z,
          sx = b.x + Math.sin(t * 0.2 + b.ph) * 0.03 + ndc.x * -0.04 * (4 - z);
        b.s.position.set(sx * hh * z * camera.aspect, b.y * hh * z, -z);
        b.s.scale.setScalar(b.r * z * 0.5);
        b.s.material.opacity = bk * b.a * (0.11 + 0.05 * Math.sin(t * 0.6 + b.ph));
        b.s.visible = bk > 0.01;
      }
    }

    const e = clamp(Math.max(sstep(1.25, 1.95, P) * (1 - sstep(2.02, 2.42, P)), burst.v), 0, 1);
    const spread = 0;
    const specsPos = S.showcase ? [0, 0.05, 0, 0.92] : portrait ? [0, 3.1, 0, 0.42] : [1.95, 0.05, 0, 0.82];
    const bp = track(
      [
        [0, [0, 0, 0, 1]],
        [2.2, [0, 0, 0, 1]],
        [5.4, specsPos],
        [6.2, specsPos],
        [6.95, [0, 0, 0, 1]],
      ],
      P
    );
    const sizeK = SIZES[cust[S.sel].size].scale;
    if (!user.dragging) {
      user.y += user.vy * dt;
      user.vy *= Math.exp(-1.6 * dt);
    }
    if (P > 6.3 && !user.dragging) {
      const tgt = Math.round(user.y / TAU) * TAU;
      user.y = lerp(user.y, tgt, 1 - Math.exp(-2 * dt));
      user.vy *= Math.exp(-4 * dt);
    }
    if (!user.dragging) {
      user.vx += (-28 * user.x - 10.6 * user.vx) * dt;
      user.x += user.vx * dt;
    }
    const hoverK = hoverH && hoverH.name === "box" ? 1.4 : 1;
    user.tiltY = lerp(user.tiltY, ndc.x * 0.12 * hoverK, 0.05);
    user.tiltX = lerp(user.tiltX, -ndc.y * 0.07 * hoverK, 0.05);
    const scrollRot = track(
      [
        [0, -0.36],
        [0.1, -0.36],
        [1, Math.PI - 0.42],
        [1.15, Math.PI - 0.42],
        [2, TAU - 0.62],
        [2.6, TAU - 0.45],
        [5.56, TAU * 2 - 0.55],
        [6.2, TAU * 2 - 0.55],
        [6.95, TAU * 2],
      ],
      P
    );
    const floatY = Math.sin(t * 0.9) * 0.03 * (1 - sstep(6.6, 6.95, P));
    boxRig.position.set(bp[0], bp[1] + intro.y + floatY, bp[2] + insp.z);
    const handK = sstep(6.6, 6.95, P);
    boxRig.rotation.set((user.x + user.tiltX) * (1 - handK), 0, 0);
    boxSpin.rotation.set(
      0,
      scrollRot +
        user.y +
        insp.spin +
        user.tiltY * (1 - handK) +
        flip.v +
        (P > 5.6 && P < 6.6 ? Math.sin(t * 0.4) * 0.16 : 0) +
        Math.sin(t * 0.4) * 0.1 * handK,
      0
    );
    const sB = bp[3] * sizeK * insp.s;
    boxRig.scale.setScalar(sB);

    const pourK = sstep(2.22, 2.92, P);
    if (P >= 2.9 && P < 4.75) pour.t += dt * (1 + 5 * sstep(3.45, 3.85, P));
    else if (P < 2.88) pour.t = 0;
    if (P > 3.5 && (pour.t > 4.7 || P > 3.85)) paste.landed = Math.min(paste.total, paste.landed + dt * 160);
    if (P < 2.3) resetPaste();
    const pouring = P > 2.22 && P < 4.3 && pour.t < 6.4;
    let flow = 0;
    if (pouring) {
      const pt = pour.t,
        outP = sstep(3.85, 4.3, P),
        out = Math.max(sm(clamp((pt - 5.0) / 1.2, 0, 1)), outP);
      const tilt = lerp(-0.4, -2.62, sm(clamp((pt - 0.2) / 1.3, 0, 1))) + 2.0 * Math.max(sm(clamp((pt - 4.6) / 1.1, 0, 1)), sstep(3.75, 4.1, P));
      flow = sstep(1.2, 1.8, pt) * (1 - sstep(4.1, 4.7, pt)) * (1 - sstep(3.72, 3.85, P));
      const hp = boxRig.position.clone(),
        hs = boxRig.scale.x;
      let spin = boxSpin.rotation.y % TAU;
      if (spin > Math.PI) spin -= TAU;
      if (spin < -Math.PI) spin += TAU;
      boxRig.position.set(lerp(hp.x, -1.45 - out * 3.6, pourK), lerp(hp.y, KY + 1.55 + out * 0.35, pourK), lerp(hp.z, -0.1 + out * 0.6, pourK));
      boxRig.rotation.set(lerp(boxRig.rotation.x, 0, pourK), 0, lerp(0, tilt, pourK) + Math.sin(t * 5) * 0.01 * flow);
      boxSpin.rotation.set(0, spin * (1 - pourK), 0);
      boxRig.scale.setScalar(lerp(hs, 0.6 * sizeK, pourK));
      boxRig.updateMatrixWorld(true);
      pour.spout.set(-PW * 0.43, PH * 0.445, 0);
      boxSpin.localToWorld(pour.spout);
      pour.dir.set(-PW * 0.43, PH * 0.445, 0).normalize().applyQuaternion(boxRig.quaternion);
      if (pourK < 1) flow = 0;
    }
    const heroVisible = (P < 2.25 || P > 5.3) && P < 6.95;
    boxRig.visible = heroVisible || pouring;
    PANELS.forEach((p, i) => {
      p.mesh.position.copy(p.rest).addScaledVector(p.n, GAPS[i] * (sm(e) + spread * 0.7) + Math.sin(t * 0.5 + p.ph) * 0.012 * e);
      p.mesh.quaternion.identity();
      p.mesh.scale.setScalar(1);
      if (pouring) p.mesh.position.copy(p.rest);
    });
    boxShadow.position.set(bp[0], ground.position.y + 0.002, bp[2]);
    const hgt = boxRig.position.y - ground.position.y - (PH / 2) * sB;
    boxShadow.material.opacity = heroVisible || pouring ? clamp(1 - hgt * 0.45, 0.15, 0.9) * (1 - e * 0.5) * (1 - sstep(2.2, 2.45, P)) : 0;
    boxShadow.scale.set(2.1 * sB * (1 + hgt * 0.2), 1, 1.1 * sB * (1 + hgt * 0.2));

    const pasteK = clamp(paste.landed / paste.total, 0, 1),
      level = 0.17 + 0.2 * pasteK;
    const vis = P < 2.5 ? Math.max(sstep(1.25, 1.7, P), clamp(burst.v * 1.5, 0, 1)) * (1 - sstep(2.3, 2.46, P)) : 0;
    if (!(ptr.down && ptr.h && (ptr.h.name === "spice" || ptr.h === BG))) {
      comp.rot += comp.vel * dt;
      comp.vel *= Math.exp(-1.2 * dt);
    }
    updateCloud(dt, Math.max(sstep(1.25, 1.95, P) * (1 - sstep(1.98, 2.36, P)), burst.v), 0, vis, t, 0, level);
    gravyBlob.visible = false;
    blobShadow.visible = false;
    shock.visible = false;
    stream.visible = false;

    const fk0 = S.heat / 3;
    kitchen.visible = kitchenOn;
    kadaiRig.position.set(0, KY, 0);
    kadaiRig.rotation.set(0, 0, 0);
    kadaiRig.scale.setScalar(1);
    burner.scale.setScalar(1);
    knob.rotation.y = -knobState.a;
    kitchenShadow.position.set(0, TABLE + 0.002, 0);
    kitchenShadow.material.opacity = 0.8;
    kitchenShadow.visible = kitchenOn;
    // Stir for a while, then lift a ladleful and let it fall back, the way a cook checks the gravy.
    const scooping = setK && P > 3.6 && !ladleState.held && ladleState.k > 0.95 && Math.abs(ladleState.vel) < 1.5;
    scoop.t = scooping ? (scoop.t + dt) % 9 : 0;
    const su = clamp((scoop.t - 4.6) / 4.2, 0, 1),
      sEase = 1 - Math.exp(-dt * 7);
    scoop.lift += (sstep(0.02, 0.32, su) * (1 - sstep(0.78, 1, su)) - scoop.lift) * sEase;
    scoop.tilt += (sstep(0.36, 0.54, su) * (1 - sstep(0.7, 0.82, su)) - scoop.tilt) * sEase;
    const autoStir = setK && !ladleState.held ? 1.7 * ladleState.k * (1 - scoop.lift) : 0;
    if (!ladleState.held) {
      ladleState.a += (ladleState.vel + autoStir) * dt;
      ladleState.vel *= Math.exp(-1.2 * dt);
    }
    pour.stirW = ladleState.vel + autoStir;
    const ladleIn = P > 3.3 || pour.t > 5.4 ? 1 : 0;
    ladleState.k += (ladleIn - ladleState.k) * (1 - Math.exp(-dt * 2.6));
    const lr = LADLE_R * (1 - 0.6 * scoop.lift),
      lx = Math.cos(ladleState.a) * lr,
      lz = -Math.sin(ladleState.a) * lr,
      lift = (1 - sm(clamp(ladleState.k, 0, 1))) * 2.6;
    // The bowl stays level in the gravy and the stem leans gently with the stroke.
    ladle.position.set(lx, level - 0.015 + lift + scoop.lift * 0.42, lz);
    ladle.rotation.set(-lz * 0.14 + scoop.tilt * 0.95, 0.3 + 0.14 * Math.sin(ladleState.a), 0.05 - lx * 0.16);
    ladle.visible = kitchenOn && ladleState.k > 0.02;
    lFill.position.y = 0.05 - 0.07 * scoop.tilt;
    lFill.scale.setScalar(1 - 0.32 * scoop.tilt);
    lFill.rotation.x = -scoop.tilt * 0.75;
    lFill.visible = ladleState.k > 0.9;
    const pourBack = !isRice() && ladle.visible ? sstep(0.45, 0.75, scoop.tilt) * (1 - sstep(0.66, 0.78, su)) : 0;
    scoopStream.visible = pourBack > 0.02;
    if (scoopStream.visible) {
      _v.set(lx, ladle.position.y + 0.07 * Math.cos(scoop.tilt) - 0.2 * Math.sin(scoop.tilt), lz + 0.2 * Math.cos(scoop.tilt) + 0.05);
      scoopStream.position.copy(_v);
      const w = 0.03 * pourBack * (1 + 0.12 * Math.sin(t * 17));
      scoopStream.scale.set(w, Math.max(0.05, _v.y - level), w * 1.5);
    }
    ladleState.swirl += pour.stirW * dt * 1.4;
    const ku = kGravyMat.userData.u;
    ku.uSwirl.value = ladleState.swirl + t * 0.15;
    ku.uSwirlAmt.value = lerp(ku.uSwirlAmt.value, clamp(Math.abs(pour.stirW) * 0.35, 0.12, 1.2), 0.05);
    ku.uBoil.value = S.heat / 3;
    if (scoopStream.visible) {
      ku.uPoint.value.set(scoopStream.position.x / kGravy.scale.x, 0, scoopStream.position.z / kGravy.scale.x);
      ku.uPulse.value = 0.7;
    } else if (setK && ladleState.k > 0.9 && scoop.lift < 0.1 && ku.uPulse.value < 0.2) {
      ku.uPoint.value.set(lx / kGravy.scale.x, 0, lz / kGravy.scale.x);
      ku.uPulse.value = 0.2;
    }
    phys.ladle(_v2.set(0, -50, 0));
    kGravy.position.y = level;
    const kr = kRadiusAt(level) * 0.99;
    kGravy.scale.set(kr, 1, kr);
    kGravy.visible = true;
    if (setK && pasteK > 0.3) paste.mix = Math.max(paste.mix, sstep(3.8, 4.5, P));
    if (setK) paste.mix = Math.min(1, paste.mix + dt * (pasteK > 0.05 ? 0.05 + 0.09 * Math.abs(pour.stirW) : 0) * (flow > 0.5 ? 0.4 : 1));
    const gk = clamp(pasteK * 0.45 + paste.mix * 0.75, 0, 1);
    kGravyMat.color.set("#9A6A2E").lerp(_c1.set(FLAVOURS[S.sel].gravy).multiplyScalar(0.74), gk);
    kGravyMat.roughness = lerp(0.06, 0.34, gk);
    kGravyMat.clearcoat = lerp(0.9, 0.4, gk);
    lFillMat.color.copy(kGravyMat.color);
    // pieces of food
    {
      const f = FLAVOURS[S.sel],
        rc = isRice(),
        show = kitchenOn && f.cat !== "rice" && P > 3.3 && P < 4.8 && paste.mix > 0.12;
      wokChunks.visible = show;
      dishChunks.visible = f.cat !== "rice" && (!rc || S.revealed);
      if (show || dishChunks.visible) chunkMat.color.set(rc ? "#A8602C" : "#C98A4C").lerp(_c1.set(f.gravy), rc ? 0.25 : 0.62);
      if (show)
        for (let i = 0; i < CH; i++) {
          const d = chunkD[i];
          d.k = Math.min(1, d.k + dt * (0.9 + (i % 4) * 0.25));
          d.a += pour.stirW * dt * (0.34 - 0.2 * d.r);
          let x = Math.cos(d.a) * d.r * kr * 0.92,
            z = -Math.sin(d.a) * d.r * kr * 0.92;
          const dx = x - lx, dz = z - lz, q = Math.hypot(dx, dz) + 1e-4, push = Math.max(0, 0.33 - q) * (1 - scoop.lift);
          x += (dx / q) * push;
          z += (dz / q) * push;
          const e = 1 - Math.pow(1 - d.k, 3);
          _v.set(x, level + d.h + (rc ? wrHeight(d.r) * 0.85 : 0) + Math.sin(t * 2.1 + i * 1.9) * 0.008 * (1 + fk0 * 1.5) + (1 - d.k) * (1 - d.k) * 0.8, z);
          _q.setFromEuler(_e.set(Math.sin(t * 1.3 + i) * 0.1, d.y + d.a * 0.8, Math.cos(t * 1.1 + i * 2) * 0.1));
          wokChunks.setMatrixAt(i, _m4.compose(_v, _q, _s.setScalar(d.s * e + 1e-3)));
        }
      else if (P < 3.2) for (const d of chunkD) d.k = 0;
      if (show) wokChunks.instanceMatrix.needsUpdate = true;
      if (dishChunks.visible && dishChunks.userData.rc !== rc) {
        dishChunks.userData.rc = rc;
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4 + 0.4, rr = 0.62 * Math.sqrt((i + 0.4) / 9);
          _v.set(Math.cos(a) * rr, rc ? riceH(rr) + 0.012 : 0.402, Math.sin(a) * rr);
          _q.setFromEuler(_e.set(0.12 * Math.sin(i * 3), i * 1.7, 0.12 * Math.cos(i * 5)));
          dishChunks.setMatrixAt(i, _m4.compose(_v, _q, _s.setScalar(0.09 + 0.018 * Math.sin(i * 7))));
        }
        dishChunks.instanceMatrix.needsUpdate = true;
      }
    }
    // rice falls in, then the ladle turns it through the masala until every grain is coloured
    {
      const rc = isRice();
      if (wrState.sel !== S.sel || P < 3.3) {
        wrState.sel = S.sel;
        wrState.t = wrState.mix = 0;
        wrState.painted = -1;
      }
      if (rc && P > 3.55 && pasteK > 0.4) wrState.t += dt;
      const on = rc && kitchenOn && wrState.t > 0 && P < 4.8;
      wokRice.visible = on;
      const settle = sstep(0.9, 2.3, wrState.t);
      wokBed.visible = on && settle > 0.02;
      if (on) {
        if (settle > 0.9) wrState.mix = Math.min(1, wrState.mix + dt * (0.03 + 0.08 * Math.abs(pour.stirW)));
        const R = kr * 0.95;
        if (wrState.mix - wrState.painted > 0.03 || wrState.painted < 0 || (wrState.mix === 1 && wrState.painted < 1)) {
          wrState.painted = wrState.mix;
          const pal = ricePalette(FLAVOURS[S.sel]);
          for (let i = 0; i < WR; i++) wokRice.setColorAt(i, _c1.set(0xf6f0e2).lerp(pal[wrD[i].k], clamp(wrState.mix * 2 - wrD[i].m, 0, 1)));
          wokRice.instanceColor.needsUpdate = true;
          wokBed.material.color.set(0xd9cdb2).lerp(_c1.copy(pal[2]).multiplyScalar(0.62), wrState.mix);
        }
        wokBed.position.y = level - 0.03;
        wokBed.scale.set(R * 0.97, 0.135 * settle + 1e-3, R * 0.97);
        for (let i = 0; i < WR; i++) {
          const d = wrD[i],
            fall = clamp((wrState.t - d.d) / 0.75, 0, 1);
          d.a += pour.stirW * dt * (0.3 - 0.22 * d.r);
          let x = Math.cos(d.a) * d.r * R,
            z = -Math.sin(d.a) * d.r * R,
            y = level + wrHeight(d.r) + d.h;
          const dx = x - lx, dz = z - lz, q = Math.hypot(dx, dz) + 1e-4;
          let turn = 0;
          if (q < 0.42) {
            // the ladle ploughs a furrow and heaps grains round it
            const w = (1 - q / 0.42) * (1 - scoop.lift);
            turn = w * 1.4;
            x += (dx / q) * w * 0.16;
            z += (dz / q) * w * 0.16;
            y += w * (1 - w) * 0.17;
          }
          y += (1 - fall) * (1 - fall) * 1.5;
          if (i < 130 && scoop.lift > 0.01) {
            // a heaped ladleful is lifted and tipped back
            const drop = clamp((scoop.tilt - 0.3 - d.m * 0.45) * 5, 0, 1) || (su > 0.7 ? 1 : 0),
              up = scoop.lift * (1 - drop),
              rr = d.r * 0.17;
            x = lerp(x, ladle.position.x + Math.cos(d.ry) * rr, Math.min(1, up * 1.6));
            z = lerp(z, ladle.position.z + Math.sin(d.ry) * rr, Math.min(1, up * 1.6));
            y = lerp(y, ladle.position.y + 0.06 + 0.07 * (1 - d.r * d.r) + d.h, up);
          }
          _v.set(x, y, z);
          const still = turn < 0.02 && fall === 1;
          if (!still) _q.setFromEuler(_e.set(d.rx + turn, d.ry, d.rz + (1 - fall) * 3));
          wokRice.setMatrixAt(i, _m4.compose(_v, still ? d.q : _q, _s.setScalar(fall > 0 ? 1 : 1e-3)));
        }
        wokRice.instanceMatrix.needsUpdate = true;
      }
    }
    stepPaste(dt, setK ? flow : 0, KY + level);
    paste.ang += pour.stirW * 0.35 * dt;
    const ml = Math.sqrt(pasteK),
      mv = kitchenOn && pasteK > 0.01 && paste.mix < 0.98;
    mound.visible = mv;
    if (mv) {
      const ca = Math.cos(paste.ang),
        sa = Math.sin(paste.ang),
        mx0 = paste.land.x * ca - paste.land.z * sa,
        mz0 = paste.land.x * sa + paste.land.z * ca;
      const mr = Math.min((0.1 + 0.4 * ml) * (1 + paste.mix * 0.7), kr * 0.84),
        off = Math.min(1, Math.max(0, kr * 0.88 - mr) / Math.max(Math.hypot(mx0, mz0), 1e-4)) * (1 - paste.mix);
      mound.position.set(mx0 * off, level - 0.012, mz0 * off);
      mound.scale.set(mr / 3, ((0.05 + 0.2 * ml) * Math.pow(1 - paste.mix, 1.5)) / 3, mr / 3);
    }
    if (P > 2.7 && P < 4.7 && !S.heatAuto) {
      S.heatAuto = true;
      if (S.heat < 1) setHeat(2);
    }
    if ((P < 2.5 || P > 4.9) && S.heatAuto) {
      S.heatAuto = false;
      setHeat(0);
    }
    const fk = S.heat / 3;
    const flick = 0.85 + 0.1 * Math.sin(t * 23) + 0.05 * Math.sin(t * 41 + 1);
    fireLight.intensity = kitchenOn ? fk * 1.6 * flick : 0;
    fireBlue.intensity = kitchenOn ? fk * 3 * flick : 0;
    for (let i = 0; i < FL; i++) {
      const a = (i / FL) * TAU,
        fl = (0.82 + 0.18 * Math.sin(t * 19 + i * 2.7) * Math.sin(t * 7 + i)) * fk;
      _v.set(Math.cos(a) * 0.56, 0.17 + 0.1 * fl, Math.sin(a) * 0.56);
      _q.setFromAxisAngle(_v2.set(Math.sin(a), 0, -Math.cos(a)), -0.35);
      _s.set(fl > 0.01 ? 1 : 1e-3, Math.max(fl * 0.75, 1e-3), fl > 0.01 ? 1 : 1e-3);
      flameCore.setMatrixAt(i, _m4.compose(_v, _q, _s));
    }
    flameCore.instanceMatrix.needsUpdate = true;
    flameCoreMat.uniforms.uTime.value = t;
    for (let i = 0; i < FL; i++) {
      const a = (i / FL) * TAU,
        fl = (0.8 + 0.2 * Math.sin(t * 13 + i * 1.7)) * fk;
      _v.set(Math.cos(a) * 0.56, 0.19 + 0.13 * fl, Math.sin(a) * 0.56);
      _q.setFromAxisAngle(_v2.set(Math.sin(a), 0, -Math.cos(a)), -0.3);
      _s.set(fl > 0.01 ? 1.15 : 1e-3, Math.max(fl * 1.35, 1e-3), fl > 0.01 ? 1.15 : 1e-3);
      flames.setMatrixAt(i, _m4.compose(_v, _q, _s));
    }
    flames.instanceMatrix.needsUpdate = true;
    flameMat.uniforms.uTime.value = t;

    for (const cs of cookSpices) {
      phys.getPos(cs.h, cs.mesh.position);
      phys.getQuat(cs.h, cs.mesh.quaternion);
      const sc = cs.def.scale * cs.vis;
      cs.mesh.scale.setScalar(Math.max(sc, 1e-3));
      cs.mesh.visible = false;
    }
    if (P < 3.1 && (S.flavourAdded || cookSpices.some((c) => c.state !== "table"))) resetCook();

    dish.visible = kitchenOn;
    dish.position.copy(DISH);
    dish.scale.setScalar(1);
    const bir = isRice();
    rice.visible = bir;
    rice.userData.onion.visible = S.revealed && isBiryani();
    dGravy.position.y = 0.4;
    const dr = bRadiusAt(0.4) * 0.995;
    dGravy.scale.set(dr, 1, dr);
    dGravy.visible = !bir;
    dishShadow.visible = kitchenOn;
    dishShadow.position.set(DISH.x, TABLE + 0.002, DISH.z);
    dishShadow.material.opacity = 0.9;
    dishShadow.scale.set(2.6, 1, 2.6);
    const gu = dGravyMat.userData.u;
    gu.uSwirl.value = t * 0.12;
    gu.uSwirlAmt.value = 0.18;
    for (let i = 0; i < GN; i++) {
      const g = gData[i];
      let s = 1e-3,
        y = 0.42,
        rx = g.rx,
        ry = g.ry;
      if (S.revealed && g.t >= 0 && S.t > g.t) {
        const k = clamp((S.t - g.t) / 1.7, 0, 1),
          ko = 1 - Math.pow(1 - k, 3);
        y = (bir ? riceH(Math.hypot(g.x, g.z)) + 0.012 : 0.405) + (1 - ko) * 1.1;
        s = 1;
        ry += (1 - ko) * 2.4;
        rx += (1 - ko) * 1.1;
      }
      _v.set(g.x, y, g.z);
      _q.setFromEuler(_e.set(rx, ry, 0));
      _s.setScalar(s);
      garnish.setMatrixAt(i, _m4.compose(_v, _q, _s));
    }
    garnish.instanceMatrix.needsUpdate = true;
    garnish.visible = S.revealed;
    creamMesh.position.y = 0.405;
    creamMesh.visible = !bir && S.revealed && FLAVOURS[S.sel].cream > 0.2;
    creamMesh.geometry.setDrawRange(0, Math.floor((creamCount * dishFx.cream) / 6) * 6);

    if (P < 4.3 && S.revealed && !S.showcase) resetCloth();
    if (P > 5.25 && P < 5.6 && cloth.active && !cloth.fading && !S.revealed && !S.showcase) autoReveal();
    if (cloth.active && kitchenOn && P > 4.2) {
      stepCloth(dt * 0.5);
      stepCloth(dt * 0.5);
      syncClothMesh();
      if (!S.revealed && cloth.dropped && clothCovered() < 8) triggerReveal();
    }
    clothMesh.visible = cloth.active && kitchenOn;

    const steamKadai = kitchenOn ? clamp(0.25 + fk, 0, 1) * (P < 4.9 ? 1 : 0) : 0,
      steamBowl = kitchenOn && S.revealed ? 0.5 : 0;
    steam.forEach((sp, si) => {
      const kad = si % 2 === 0,
        steamK = kad ? steamKadai : steamBowl,
        src = kad ? _v2.set(0, KY + level + 0.02, 0) : _v2.set(DISH.x, TABLE + 0.42, DISH.z);
      sp.life += dt * sp.sp * (0.55 + fk * 0.35);
      if (sp.life > 1) {
        sp.life = 0;
        const a = rnd(0, TAU),
          r = Math.sqrt(Math.random()) * 0.75;
        sp.x = Math.cos(a) * r;
        sp.z = Math.sin(a) * r;
      }
      const L = sp.life,
        curl = Math.sin(t * 0.5 + sp.z * 7) * 0.35 * L * L;
      sp.s.position.set(src.x + sp.x * (1 + L * 0.6) + curl, src.y + 0.1 + L * 1.9, src.z + sp.z * (1 + L * 0.4) + Math.cos(t * 0.4 + sp.x * 5) * 0.2 * L);
      const sc = (0.45 + L * 1.2) * sp.w;
      sp.s.scale.set(sc, sc * 1.35, 1);
      sp.s.material.opacity = Math.pow(Math.sin(L * Math.PI), 2) * (1 - L * 0.5) * 0.4 * steamK;
      sp.s.material.rotation = (L - 0.5) * 0.5 * (sp.x > 0 ? 1 : -1);
      sp.s.visible = steamK > 0.01;
    });
    for (const m of [kGravyMat, dGravyMat, pasteMat, moundMat]) {
      const u = m.userData.u;
      u.uTime.value = t * 0.7;
      u.uPulse.value *= Math.exp(-dt * 1.1);
    }

    const cIn = sstep(6.6, 7, P);
    carousel.visible = cIn > 0.001;
    if (!car.drag) {
      car.vel += ((car.target - car.cur) * 36 - car.vel * 12) * dt;
      car.cur += car.vel * dt;
    }
    car.cur = clamp(car.cur, -0.6, FLAVOURS.length - 0.4);
    const nearest = clamp(Math.round(car.cur), 0, FLAVOURS.length - 1);
    if (cIn > 0.5 && nearest !== S.sel) selectFlavour(nearest);
    const spc = portrait ? 1.25 : 1.85;
    let ensureBudget = 2;
    carItems.forEach((it, i) => {
      const o = i - car.cur,
        ao = Math.abs(o),
        sg = Math.sign(o);
      if (ao > 3.7 || cIn < 0.001) {
        it.g.visible = false;
        return;
      }
      const enter = i === nearest ? (heroVisible ? 0 : 1) : sstep(0.12 * ao, 0.12 * ao + 0.88, cIn);
      let x = ao <= 1 ? o * spc : sg * (spc + (ao - 1) * spc * 0.55);
      x += sg * (1 - enter) * 3.5;
      const sc = (1 - Math.min(ao, 2.5) * 0.1) * SIZES[cust[i].size].scale;
      it.hv = lerp(it.hv, carHover === i ? 1 : 0, 0.06);
      it.g.position.set(x, -1 + (PH / 2) * sc, -Math.min(ao, 2.5) * 1.2);
      it.g.rotation.y = -clamp(o, -1, 1) * 0.8;
      it.g.scale.setScalar(sc);
      it.lift.position.y = it.hv * 0.07 + (i === nearest ? Math.sin(t * 0.9) * 0.02 : 0);
      it.lift.rotation.set(it.hv * -0.04, it.spin + (i === nearest ? Math.sin(t * 0.4) * 0.1 : 0), 0);
      if (!it.ready && enter > 0.01 && ensureBudget-- > 0) ensureCar(i);
      if (it.ready) for (const m of it.refl.material) m.uniforms.uOp.value = enter * (1 - sstep(2.6, 3.6, ao));
      it.refl.rotation.copy(it.lift.rotation);
      it.refl.position.y = -PH - it.lift.position.y;
      it.sh.material.opacity = 0.75 * enter * (1 - it.hv * 0.3);
      it.g.visible = enter > 0.01 && it.ready;
    });

    const r = stage.getBoundingClientRect();
    const cK = 1 - Math.min(Math.abs(P - 1) / 0.4, 1);
    CALLOUTS.forEach((co, i) => {
      _v.copy(co.p);
      boxSpin.localToWorld(_v);
      const facing = _v2
        .copy(co.p)
        .normalize()
        .applyQuaternion(boxSpin.getWorldQuaternion(_q))
        .dot(camera.position.clone().sub(_v).normalize());
      _v.project(camera);
      const x = (_v.x * 0.5 + 0.5) * r.width,
        y = (-_v.y * 0.5 + 0.5) * r.height;
      const el = calloutEls[i];
      const op = cK * clamp(facing * 3 + 0.2, 0, 1) * (portrait ? 0 : 1);
      const left = x < r.width / 2;
      el.classList.toggle("left", left);
      el.style.opacity = String(op);
      el.style.transform = `translate(${left ? x - el.offsetWidth - 12 : x + 12}px, ${y - 10}px)`;
    });
    const specK = 1 - Math.min(Math.abs(P - 6) / 0.3, 1);
    const specs = $("#specs");
    specs.style.opacity = String(sm(specK));
    specs.style.visibility = specK > 0.01 ? "visible" : "hidden";
    const ci = $("#carInfo"),
      carK = sstep(6.6, 6.95, P);
    ci.style.opacity = String(carK);
    ci.style.visibility = carK > 0.01 ? "visible" : "hidden";
    if (btCurrent) btCurrent.style.transform = `translate3d(${-ndc.x * 6}px, ${(P - Math.round(P)) * -36 + ndc.y * 4}px, 0)`;

    if (loaded && !warmed && S.P > 0.4) warmShaders();
    renderer.shadowMap.needsUpdate = perf.frame++ % 2 === 0;
    renderer.render(scene, camera);
    if (!loaded) {
      loaded = true;
      afterFirstFrame();
      $("#loader").classList.add("done");
      S.ready = true;
      heroDrop();
      window.dispatchEvent(new Event("granmaas:ready"));
    }
  }

  /* =====================================================================
     18. Boot & Cleanup
     ===================================================================== */
  function makeGrain() {
    const c = makeCanvas(180, 180),
      x = c.getContext("2d")!,
      img = x.createImageData(180, 180),
      r = mulberry(99);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (r() - 0.5) * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    $("#grain").style.backgroundImage = `url(${c.toDataURL()})`;
  }

  makeGrain();
  const bar = root.querySelector<HTMLElement>("#loader");
  const setLoad = (v: number) => {
    bar?.style.setProperty("--p", String(v));
    const n = bar?.querySelector(".ld-pct");
    if (n) n.textContent = `${Math.round(v * 100)}%`;
  };
  setLoad(0.3);
  try {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  } catch {}
  if (disposed) return () => {};
  setLoad(0.6);
  FLAVOURS.forEach((_, i) => paintProduct(i));
  $<HTMLImageElement>("#logo").src = LOGO_ART;
  selectFlavour(START);
  paintClothStripe(FLAVOURS[START].color);
  dropCloth();
  stream.visible = false;
  refreshScene(true);
  setLoad(0.82);
  await Promise.race([warmShaders(), new Promise((r) => setTimeout(r, 6000))]);
  setLoad(1);
  if (disposed) return () => {};
  // Draw the kitchen once behind the loader so its first real appearance has nothing left to prepare.
  {
    const seen: [any, boolean][] = [];
    scene.traverse((o: any) => { seen.push([o, o.visible]); if (!o.isLight) o.visible = true; });
    renderer.shadowMap.needsUpdate = true;
    camera.position.set(0, KY + 3.5, 14);
    camera.lookAt(1, KY + 1, 0);
    renderer.render(scene, camera);
    seen.forEach(([o, v]) => (o.visible = v));
  }
  gsap.ticker.add(frame);
  const onFontLoad = () => {
    if (!disposed) FLAVOURS.forEach((_, i) => paintProduct(i));
  };
  document.fonts?.addEventListener?.("loadingdone", onFontLoad, { signal });

  window.__lab = { cs: () => cookSpices, S, director, cloth, phys: () => phys, car, startShowcase, stopShowcase, goScene, pick: (i: number) => selectFlavour(i), renderer, scene };

  return () => {
    disposed = true;
    ac.abort();
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    director.stop();
    gsap.ticker.remove(frame);
    if (lenisRaf) gsap.ticker.remove(lenisRaf);
    st.kill();
    lenis?.destroy?.();
    ro.disconnect();
    document.body.classList.remove("showcase", "k-collection");
    gsap.killTweensOf([intro, insp, burst, flip, custPop, knobState, dishFx, clothMat]);
    for (let i = 0; i < productMats.length; i++) releaseMats(i);
    for (const T of Object.values(SPICE_TYPES)) {
      T.geo?.dispose?.();
      T.mat?.dispose?.();
    }
    POUCH.front.dispose();
    POUCH.back.dispose();
    POUCH.base.dispose();
    POUCH.merged.dispose();
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    delete window.__lab;
  };
}
