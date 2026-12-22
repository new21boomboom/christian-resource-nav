import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { compress } from "./compress.mjs";

// Run on the clean local Vite output only. _detail is served through Node.
const root = resolve(".edge-static");
const files = await readdir(root, { recursive: true });
let count = 0;
for (const name of files) {
  const path = name.replaceAll("\\", "/");
  if (!/^(?:analytics-v1\.js|assets\/[^/]+\.(?:css|js)|brand\/[^/]+\.svg|(?!(?:_detail|admin)\b).+\.html)$/.test(path)) continue;
  const file = join(root, name);
  const content = await readFile(file);
  if (content.length < 512) continue;
  const variants = compress(content, 11);
  for (const [suffix, data] of Object.entries(variants)) await writeFile(file + suffix, data);
  count++;
  if (path.startsWith("assets/") || path === "index.html") console.log(path, content.length, variants[".gz"].length, variants[".br"].length);
}
console.log("Precompressed files:", count);
