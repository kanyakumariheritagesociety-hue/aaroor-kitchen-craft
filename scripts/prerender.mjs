/* Runs after the normal build: writes ready-made HTML for every page, plus sitemap.xml and 404.html,
   so search engines and visitors get the words straight away. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const OUT = process.env.OUT_DIR || "dist";
const { render, pages, SITE } = await import(pathToFileURL(path.resolve("node_modules/.ssr/entry-server.js")).href);
const template = fs.readFileSync(`${OUT}/index.html`, "utf8");
const engine = fs.readdirSync(`${OUT}/assets`).find((f) => /^flavourLabEngine-.*\.js$/.test(f));

const build = (url) => {
  const { html, head } = render(url);
  if (!html || !/<title[^>]*>[^<]+</.test(head)) throw new Error(`Nothing rendered for ${url}`);
  let page = template
    .replace(/<!--page-->[\s\S]*?<!--\/page-->/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root" data-path="${url}">${html}</div>`);
  // The 3D files are only worth fetching early on the homepage.
  page = url === "/" ? page.replace("<!--home-->", `<!--home--><link rel="modulepreload" href="/assets/${engine}" crossorigin />`) : page.replace(/<!--home-->[\s\S]*?<!--\/home-->/, "");
  return page;
};
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

const done = pages.map(({ path: url }) => [url, build(url)]);
for (const [url, page] of done) write(`${OUT}${url === "/" ? "/index" : url}.html`, page);
write(`${OUT}/404.html`, build("/404"));

const xml = (s) => s.replace(/&/g, "&amp;");
write(
  `${OUT}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    pages.map((p) => `  <url><loc>${xml(SITE + p.path)}</loc>${p.images.map((i) => `<image:image><image:loc>${xml(i)}</image:loc></image:image>`).join("")}</url>\n`).join("") +
    "</urlset>\n"
);
console.log(`${done.length} pages, 404.html and sitemap.xml written to ${OUT}`);
