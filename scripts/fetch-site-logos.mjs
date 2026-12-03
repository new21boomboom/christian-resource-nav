import { DatabaseSync } from "node:sqlite";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const projectRoot = process.cwd();
const databasePath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(projectRoot, "data", "navigation.db");
const outputDir = path.join(projectRoot, "public", "site-logos");
const db = new DatabaseSync(databasePath);
const sites = db.prepare(`
  SELECT id, slug, url
  FROM sites
  WHERE deleted_at IS NULL
  ORDER BY id
`).all();

await mkdir(outputDir, { recursive: true });

for (const site of sites) {
  const source = `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(site.url)}&sz=128`;
  const response = await fetch(source, {
    headers: { "User-Agent": "ChristianResourceNav/1.0" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    console.warn(`Skipped ${site.slug}: HTTP ${response.status}`);
    continue;
  }

  const input = Buffer.from(await response.arrayBuffer());
  const output = await sharp(input)
    .resize(128, 128, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
  const filename = `${site.slug}.png`;
  await writeFile(path.join(outputDir, filename), output);
  db.prepare("UPDATE sites SET logo_path = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(`/site-logos/${filename}`, site.id);
  console.log(`Saved ${filename}`);
}

db.close();
