/** Used only at build time by scripts/prerender.mjs, which turns every page into ready-made HTML. */
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppShell } from "./App";
import { DISH_ART, FLAVOURS, CATS } from "@/data/products";
import { SITE, ogImage } from "@/data/schema";
import { familyPath, saucePath, sauceSlug } from "@/data/sauces";

export { SITE };

export function render(path: string) {
  const helmetContext: Record<string, any> = {}; // eslint-disable-line @typescript-eslint/no-explicit-any
  const html = renderToString(
    <AppShell helmetContext={helmetContext}>
      {(app) => <StaticRouter location={path}>{app}</StaticRouter>}
    </AppShell>
  );
  const h = helmetContext.helmet;
  return { html, head: [h.title, h.meta, h.link, h.script].map(String).join("\n    ") };
}

export const pages: { path: string; images: string[] }[] = [
  { path: "/", images: [ogImage("home")] },
  { path: "/products", images: [] },
  ...CATS.map(([c]) => ({ path: familyPath(c), images: [] })),
  ...FLAVOURS.map((f) => ({ path: saucePath(f), images: [ogImage(sauceSlug(f)), SITE + DISH_ART[f.id]] })),
  ...["/concept", "/about", "/export", "/brochure", "/contact"].map((path) => ({ path, images: [] })),
];
