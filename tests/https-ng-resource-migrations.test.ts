import { existsSync, readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const json = <T>(name: string) => JSON.parse(readFileSync(new URL(`catalog/${name}.json`, root), "utf8")) as T;

it("adds the two https.ng batches with translations, categories, tags and local images", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const migrations = new URL("db/migrations/", root);
    for (const file of readdirSync(migrations).filter((name) => name.endsWith(".sql") && Number(name.slice(0, 4)) < 177).sort()) {
      db.exec(readFileSync(new URL(file, migrations), "utf8"));
    }
    const categories = json<Array<{ id: number; name: string; icon: string; color: string }>>("categories");
    const groups = json<Array<{ id: number; name: string; tags: Array<{ id: number; name: string; color: string }> }>>("tag-groups");
    for (const category of categories) db.prepare("INSERT INTO categories (id, name, icon, color) VALUES (?, ?, ?, ?)").run(category.id, category.name, category.icon, category.color);
    for (const group of groups) {
      db.prepare("INSERT INTO tag_groups (id, name) VALUES (?, ?)").run(group.id, group.name);
      for (const tag of group.tags) db.prepare("INSERT INTO tags (id, group_id, name, color) VALUES (?, ?, ?, ?)").run(tag.id, group.id, tag.name, tag.color ?? "#777777");
    }
    for (const name of ["0177_add_https_ng_batch_1", "0178_add_https_ng_batch_2"]) {
      const sql = readFileSync(new URL(`db/migrations/${name}.sql`, root), "utf8");
      db.exec(sql);
      const count = db.prepare("SELECT COUNT(*) AS count FROM sites").get() as { count: number };
      expect(count.count).toBe(name.startsWith("0177") ? 8 : 15);
      db.exec(sql);
    }
    expect((db.prepare("SELECT COUNT(*) AS count FROM site_translations WHERE slug IN (SELECT slug FROM sites)").get() as { count: number }).count).toBe(30);
    expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
    const sites = db.prepare("SELECT slug, image_paths, image_paths_en, logo_path FROM sites").all() as Array<{ slug: string; image_paths: string; image_paths_en: string; logo_path: string | null }>;
    for (const site of sites) {
      for (const path of [...JSON.parse(site.image_paths), ...JSON.parse(site.image_paths_en), ...(site.logo_path ? [site.logo_path] : [])]) {
        expect(existsSync(new URL(`public${path}`, root)), `${site.slug}: ${path}`).toBe(true);
      }
    }
  } finally {
    db.close();
  }
});
