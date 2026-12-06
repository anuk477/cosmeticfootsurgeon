import { build } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

process.env.VITE_STATIC_PREVIEW = "true";
const base = `/${process.env.GITHUB_REPOSITORY?.split("/")[1] || "cosmeticfootsurgeon"}/`;
await build({ base });
const output = path.resolve("dist/public");
const data = JSON.parse(await readFile("client/src/data/public-preview.json", "utf8"));
let html = await readFile(path.join(output, "index.html"), "utf8");
html = html.replace("<!--seo-head-->", '<title>Cosmetic Foot Surgery | Website Preview</title><meta name="robots" content="noindex,nofollow" />');
await writeFile(path.join(output, "index.html"), html);
await writeFile(path.join(output, "404.html"), html);
await writeFile(path.join(output, ".nojekyll"), "");
await writeFile(path.join(output, "robots.txt"), "User-agent: *\nDisallow: /\n");
const fontsPath = path.join(output, "fonts/brand-fonts.css");
const fonts = await readFile(fontsPath, "utf8");
await writeFile(fontsPath, fonts.replaceAll("url(/fonts/", `url(${base}fonts/`));
const routes = ["about", "videos", "contact", ...data.pages.map(p => p.id), ...data.treatments.map(t => `treatment/${t.id}`)];
for (const route of routes) {
  if (!/^[a-z0-9/-]+$/.test(route) || route.includes("..")) throw new Error("Invalid preview route");
  const folder = path.join(output, route);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, "index.html"), html);
}
console.log(`Prepared ${routes.length + 1} preview pages at ${base}`);
