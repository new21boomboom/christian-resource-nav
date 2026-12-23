import { readFile, readdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { translationRows, translationsSql } from "../src/lib/i18n/translation-data.mjs";

const root = new URL("../", import.meta.url);
const knownStatuses = { ACCESSIBLE: "DIRECT", PARTIAL: "PARTIAL", INACCESSIBLE: "BLOCKED", UNTESTED: "UNTESTED" };

function literal(value) {
  if (value === null) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (Number.isSafeInteger(value)) return String(value);
  if (typeof value === "string" && !value.includes("\0")) return `'${value.replaceAll("'", "''")}'`;
  throw new Error(`Invalid catalog value of type ${typeof value}`);
}

function upsert(table, row, key = "id", extraUpdates = [], preserveIfSameUrl = []) {
  const columns = Object.keys(row);
  const update = columns.filter((column) => column !== key && column !== "id" && column !== "created_at")
    .map((column) => preserveIfSameUrl.includes(column)
      ? `${column} = CASE WHEN ${table}.url = excluded.url THEN ${table}.${column} ELSE excluded.${column} END`
      : `${column} = excluded.${column}`);
  return `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${Object.values(row).map(literal).join(", ")})
ON CONFLICT (${key}) DO UPDATE SET ${[...update, ...extraUpdates].join(", ")};`;
}

function checkId(value) {
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`Invalid catalog ID: ${value}`);
  return value;
}

function publicUrl(value) {
  if (value === null) return null;
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw new Error("Catalog links must be HTTP or HTTPS URLs without credentials");
  return value;
}

function assetPath(value) {
  if (value === null) return null;
  if (value.startsWith("/")) {
    const path = value.split(/[?#]/, 1)[0];
    if (!/^\/(?!\/)[\w./-]+$/.test(path) || path.split("/").includes("..")) throw new Error(`Invalid image path: ${value}`);
    return value;
  }
  return publicUrl(value);
}

async function readCatalog(name) {
  return JSON.parse(await readFile(new URL(`catalog/${name}.json`, root), "utf8"));
}

export async function buildTranslationsSql() {
  const [sites, data] = await Promise.all([readCatalog("sites"), readCatalog("site-translations")]);
  const slugs = new Set(sites.map(({ slug }) => slug));
  const links = (text) => [...text.matchAll(/\[[^\]\r\n]+\]\((https?:\/\/[^\s)]+)\)/g)].map((match) => match[1]).sort();
  for (const site of sites) {
    if (site.published && !Object.hasOwn(data, site.slug)) throw new Error(`Missing translations for ${site.slug}`);
    for (const [locale, translation] of Object.entries(data[site.slug] ?? {})) {
      if (JSON.stringify(links(translation.description)) !== JSON.stringify(links(site.description))) {
        throw new Error(`Description links differ for ${site.slug}: ${locale}`);
      }
    }
  }
  for (const slug of Object.keys(data)) if (!slugs.has(slug)) throw new Error(`Unknown translated resource ${slug}`);
  return translationsSql(translationRows(data));
}

export async function catalogSql() {
  const [settings, categories, groups, sites] = await Promise.all(["settings", "categories", "tag-groups", "sites"].map(readCatalog));
  if (!categories.length || !groups.length || !sites.length) throw new Error("Catalog data is empty");
  const categoryIds = new Set(categories.map(({ id }) => checkId(id)));
  const tagIds = new Set(groups.flatMap(({ tags }) => tags.map(({ id }) => checkId(id))));
  if (categoryIds.size !== categories.length || tagIds.size !== groups.reduce((count, group) => count + group.tags.length, 0) ||
      new Set(groups.map(({ id }) => checkId(id))).size !== groups.length ||
      new Set(sites.map(({ id }) => checkId(id))).size !== sites.length ||
      new Set(sites.map(({ slug }) => slug)).size !== sites.length) {
    throw new Error("Catalog contains duplicate IDs or slugs");
  }
  const statements = [
    upsert("site_settings", {
      id: 1, site_name: settings.siteName, subtitle: settings.subtitle, logo_path: assetPath(settings.logoPath),
      hero_text: settings.heroText, primary_color: settings.primaryColor, about_text: settings.aboutText, updated_at: settings.updatedAt,
    }),
    `UPDATE categories SET enabled = 0 WHERE enabled = 1 AND id NOT IN (${[...categoryIds].join(", ")});`,
    `UPDATE tag_groups SET enabled = 0 WHERE enabled = 1 AND id NOT IN (${groups.map(({ id }) => id).join(", ")});`,
    `UPDATE tags SET enabled = 0 WHERE enabled = 1 AND id NOT IN (${[...tagIds].join(", ")});`,
    `UPDATE sites SET published = 0 WHERE published = 1 AND slug NOT IN (${sites.map(({ slug }) => literal(slug)).join(", ")});`,
  ];
  for (const category of categories) {
    statements.push(upsert("categories", {
      id: category.id, name: category.name, icon: category.icon, color: category.color,
      description: category.description, enabled: category.enabled, position: category.position,
    }));
  }
  for (const group of groups) {
    statements.push(upsert("tag_groups", {
      id: group.id, name: group.name, selection_mode: group.selectionMode, enabled: group.enabled, position: group.position,
    }));
    for (const tag of group.tags) {
      statements.push(upsert("tags", {
        id: tag.id, group_id: group.id, name: tag.name, color: tag.color, enabled: tag.enabled, position: tag.position,
      }));
    }
  }
  for (const site of sites) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(site.slug)) throw new Error(`Invalid public slug: ${site.slug}`);
    const extra = [...new Set(site.extraCategoryIds)].filter((id) => id !== site.categoryId);
    const tags = [...new Set(site.tagIds)];
    if (![site.categoryId, ...extra].every((id) => categoryIds.has(id)) || !tags.every((id) => tagIds.has(id))) {
      throw new Error(`Unknown category or tag in ${site.slug}`);
    }
    const chineseImages = site.imagePaths?.length ? site.imagePaths : site.imagePath ? [site.imagePath] : [];
    statements.push(upsert("sites", {
      id: site.id, slug: site.slug, name_zh: site.nameZh, name_original: site.nameOriginal,
      url: publicUrl(site.url), short_description: site.shortDescription, description: site.description,
      logo_path: assetPath(site.logoPath), image_path: assetPath(site.imagePath),
      image_paths: JSON.stringify(chineseImages.map(assetPath)),
      image_paths_en: JSON.stringify((site.imagePathsEn ?? []).map(assetPath)),
      url_en: publicUrl(site.urlEn ?? null),
      category_id: site.categoryId,
      google_play_url: publicUrl(site.googlePlayUrl), app_store_url: publicUrl(site.appStoreUrl),
      availability_status: knownStatuses[site.mainlandAccessStatus], mainland_access_status: site.mainlandAccessStatus,
      availability_checked_at: site.mainlandAccessCheckedAt, availability_note: site.mainlandAccessNote,
      featured: site.featured, published: site.published, position: site.position,
      created_at: site.createdAt, updated_at: site.updatedAt,
    }, "slug", [
      "deleted_at = NULL",
      ...Object.entries({ health_status: "'UNKNOWN'", health_checked_at: "NULL", health_last_success_at: "NULL", health_consecutive_failures: "0", health_last_auto_round: "0" })
        .map(([column, initial]) => `${column} = CASE WHEN sites.url = excluded.url THEN sites.${column} ELSE ${initial} END`),
    ], ["mainland_access_status", "availability_status", "availability_checked_at", "availability_note", "featured"]));
    const siteId = `(SELECT id FROM sites WHERE slug = ${literal(site.slug)})`;
    statements.push(`DELETE FROM site_extra_categories WHERE site_id = ${siteId};`);
    statements.push(`DELETE FROM site_tags WHERE site_id = ${siteId};`);
    if (extra.length) statements.push(`INSERT INTO site_extra_categories (site_id, category_id) VALUES ${extra.map((id) => `(${siteId}, ${id})`).join(", ")};`);
    if (tags.length) statements.push(`INSERT INTO site_tags (site_id, tag_id) VALUES ${tags.map((id) => `(${siteId}, ${id})`).join(", ")};`);
  }
  return statements.join("\n") + "\n" + await buildTranslationsSql();
}

export async function buildCatalogDatabase(sql = catalogSql()) {
  const db = new DatabaseSync(":memory:");
  const migrations = new URL("db/migrations/", root);
  try {
    for (const migration of (await readdir(migrations)).filter((file) => file.endsWith(".sql")).sort()) {
      db.exec(await readFile(new URL(migration, migrations), "utf8"));
    }
    db.exec(await sql);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const destination = process.argv[2];
  if (!destination) throw new Error("Usage: node scripts/static-catalog.mjs <output.sql> [--translations-only]");
  const translationsOnly = process.argv[3] === "--translations-only";
  const sql = translationsOnly ? await buildTranslationsSql() : await catalogSql();
  if (!translationsOnly) (await buildCatalogDatabase(sql)).close();
  await writeFile(destination, sql);
}
