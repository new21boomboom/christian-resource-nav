import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import siteTranslations from "../../catalog/site-translations.json";
import { translationRows, translationsSql } from "@/lib/i18n/translation-data.mjs";

type GlobalDatabase = typeof globalThis & {
  __christianNavDb?: DatabaseSync;
};

function applyMigrations(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const migrationsDir = path.join(process.cwd(), "db", "migrations");
  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const hasMigration = db.prepare(
    "SELECT 1 FROM schema_migrations WHERE name = ?",
  );
  const recordMigration = db.prepare(
    "INSERT INTO schema_migrations (name) VALUES (?)",
  );

  for (const file of files) {
    if (hasMigration.get(file)) continue;
    const sql = readFileSync(path.join(migrationsDir, file), "utf8");
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(sql);
      recordMigration.run(file);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

export function getDb(): DatabaseSync {
  const globalDatabase = globalThis as GlobalDatabase;
  if (globalDatabase.__christianNavDb) return globalDatabase.__christianNavDb;

  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(process.cwd(), "data");
  mkdirSync(path.join(dataDir, "uploads"), { recursive: true });
  const databasePath = process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : path.join(dataDir, "navigation.db");

  const db = new DatabaseSync(databasePath);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA busy_timeout = 5000");
  applyMigrations(db);
  // Seed missing translations without overwriting edits or restored backups.
  const translationVersion = createHash("sha256").update(JSON.stringify(siteTranslations)).digest("hex");
  const marker = `catalog-translations:${translationVersion}`;
  if (!db.prepare("SELECT 1 FROM schema_migrations WHERE name = ?").get(marker)) {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(translationsSql(translationRows(siteTranslations), { seed: true }));
      db.exec("DELETE FROM schema_migrations WHERE name LIKE 'catalog-translations:%'");
      db.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(marker);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      db.close();
      throw error;
    }
  }
  globalDatabase.__christianNavDb = db;
  return db;
}

export function transaction<T>(operation: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
