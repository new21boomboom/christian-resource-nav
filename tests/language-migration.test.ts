import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";

const migration = (name: string) => readFileSync(new URL(`../db/migrations/${name}.sql`, import.meta.url), "utf8");

it("replaces bilingual tags with both languages and adds English only to verified sites", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(migration("0001_initial"));
    db.exec(`
      INSERT INTO categories (id, name, icon, color) VALUES (1, '资源', 'book', '#001');
      INSERT INTO tag_groups (id, name) VALUES (10, '语言'), (20, '其他');
      INSERT INTO tags (id, group_id, name, position) VALUES
        (21, 10, '中文', 0), (23, 10, '英文', 1), (24, 10, '中英双语', 2),
        (25, 10, '多语言', 3), (30, 20, '网站', 0);
      INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id) VALUES
        (6, 'stream-of-praise', '已核实', 'https://sop.org/', '', '', 1),
        (7, 'bilingual', '旧标签', 'https://example.org/', '', '', 1),
        (8, 'chinese-only', '只标中文', 'https://example.com/', '', '', 1);
      INSERT INTO site_tags (site_id, tag_id) VALUES (6, 21), (7, 24), (7, 30), (8, 21);
    `);
    db.exec(migration("0013_split_bilingual_language_tag"));
    expect(db.prepare("SELECT tag_id FROM site_tags WHERE site_id = ? ORDER BY tag_id").all(6)).toEqual([{ tag_id: 21 }, { tag_id: 23 }]);
    expect(db.prepare("SELECT tag_id FROM site_tags WHERE site_id = ? ORDER BY tag_id").all(7)).toEqual([{ tag_id: 21 }, { tag_id: 23 }, { tag_id: 30 }]);
    expect(db.prepare("SELECT tag_id FROM site_tags WHERE site_id = ? ORDER BY tag_id").all(8)).toEqual([{ tag_id: 21 }]);
    expect(db.prepare("SELECT name, position FROM tags WHERE group_id = 10 ORDER BY position").all()).toEqual([
      { name: "中文", position: 0 }, { name: "英文", position: 1 }, { name: "多语言", position: 2 },
    ]);
    expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
  } finally {
    db.close();
  }
});
