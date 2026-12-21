import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "vite";
import postcss from "postcss";

// Keep the reset, theme and shared rules. Drop selectors exclusive to other
// screens, including admin/editor rules. Include states absent from initial HTML.
async function catalogCss(styles, category) {
  const components = ["public-header", "language-switcher", "brand-mark", "public-footer",
    "site-card", "resource-logo", "health-indicator", "category-icon"];
  if (!category) components.push("home-client", "bottom-nav");
  const files = components.map(name => "src/components/" + name + ".tsx");
  if (category) files.push("edge/category-page.tsx");
  const source = (await Promise.all(files.map(file => readFile(file, "utf8")))).join(" ");
  const tokens = new Set(source.match(/[\w-]+/g));
  const root = postcss.parse(styles);
  root.walkRules(rule => {
    if (rule.parent.type === "rule") return;
    // Functional selectors can include alternatives from different screens.
    const keep = rule.selectors.filter(selector => selector.includes("(") ||
      Array.from(selector.matchAll(/\.([a-zA-Z_-][\w-]*)/g)).every(([, name]) => tokens.has(name)));
    if (!keep.length) rule.remove();
    else rule.selectors = keep;
  });
  root.walkAtRules(rule => { if (rule.nodes?.length === 0) rule.remove(); });
  const css = root.toString();
  if (/<\/style/i.test(css) || !css.includes(".site-card{") || !css.includes(".brand-copy strong")) throw new Error("Invalid catalog styles");
  return css;
}

export async function catalogAssets(bundle) {
  const styles = (await Promise.all(bundle.css.map(file => readFile(".edge-static/" + file, "utf8")))).join("\n");
  const { output } = await build({
    configFile: false, logLevel: "error",
    resolve: { alias: { "@": resolve("src") } },
    build: { write: false, rollupOptions: { input: "edge/category-browser.ts" } },
  });
  if (output.length !== 1 || !output[0].code || /<\/script/i.test(output[0].code)) throw new Error("Invalid category bundle");
  const manifest = JSON.parse(await readFile(".edge-static/.vite/manifest.json", "utf8"));
  const preload = [];
  function visit(entry) {
    for (const key of entry.imports ?? []) {
      const dependency = manifest[key];
      if (preload.includes(dependency.file)) continue;
      preload.push(dependency.file);
      visit(dependency);
    }
  }
  visit(bundle);
  return { preload, home: await catalogCss(styles, false), category: await catalogCss(styles, true), script: output[0].code };
}
