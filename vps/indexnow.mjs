import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { accessReport, guideIndex, guidePages } from "../src/lib/guide-pages";
import { guides } from "./editorial.mjs";
import { categoryPagePath } from "../src/lib/category-pages";
import { localePath, locales } from "../src/lib/i18n/locales";
import { catalogDescription, catalogTitle } from "../src/lib/i18n/messages";
import { faithStatements } from "../src/lib/i18n/faith-statement";
import { publicHostname, publicOrigin } from "../src/lib/public-origin";
import { visibleMembership } from "../src/lib/repositories/catalog";

export async function readIndexState(dir) {
  try { return JSON.parse(await readFile(join(dir, "indexnow.json"), "utf8")); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
}

// Compare editorial content only. Health checks, timestamps and automatic sorting change frequently.
function snapshot(db, previous) {
  const today = new Date().toISOString().slice(0, 10);
  const hashes = {}, dates = {};
  const pending = new Set(previous?.pending ?? []);
  function record(path, content, initialDate) {
    const hash = createHash("sha256").update(JSON.stringify(content)).digest("hex");
    hashes[path] = hash;
    if (!previous) {
      if (initialDate) dates[path] = initialDate.slice(0, 10);
      if (path === "/") pending.add(path);
    } else if (hash === previous.hashes[path]) {
      if (previous.dates[path]) dates[path] = previous.dates[path];
    } else {
      dates[path] = today;
      pending.add(path);
    }
  }
  const settings = db.prepare("SELECT site_name, about_text, updated_at FROM site_settings WHERE id=1").get();
  const categories = db.prepare("SELECT id, name, description FROM categories WHERE enabled=1 ORDER BY id").all();
  const sites = db.prepare(`SELECT s.slug, s.name_zh, s.name_original, s.url, s.url_en, s.short_description,
    s.description, s.logo_path, s.image_path, s.image_paths, s.image_paths_en, s.google_play_url, s.app_store_url,
    s.category_id, s.featured, s.updated_at,
    (SELECT json_group_array(category_id ORDER BY category_id) FROM site_extra_categories WHERE site_id=s.id) AS extra,
    (SELECT json_group_array(tag_id ORDER BY tag_id) FROM site_tags WHERE site_id=s.id) AS tags,
    (SELECT json_group_array(json_array(locale,display_name,short_description,description) ORDER BY locale)
      FROM site_translations WHERE slug=s.slug) AS translations
    FROM sites s JOIN categories c ON c.id=s.category_id
    WHERE s.published=1 AND s.deleted_at IS NULL AND ${visibleMembership} ORDER BY s.slug`).all();
  const cards = [];
  for (const { updated_at, ...site } of sites) {
    record("/sites/" + encodeURIComponent(site.slug), site, updated_at);
    cards.push([site.slug, site.name_zh, site.name_original, site.short_description, site.logo_path,
      site.featured, site.tags, [site.category_id, ...JSON.parse(site.extra)]]);
  }
  for (const guide of guides) record(guide.path, [guide, cards.filter(([slug]) => Object.hasOwn(guide.picks, slug))], today);
  record(guideIndex.path, [guideIndex, guides.map(g => [g.title, g.intro]), accessReport], today);
  record(accessReport.path, [accessReport, categories, cards.map(([slug]) => slug)], today);
  record("/", [settings.site_name, catalogTitle, catalogDescription, categories, cards, guidePages, accessReport], today);
  record("/about", settings.about_text, settings.updated_at);
  record("/faith-statement", faithStatements);
  for (const category of categories) {
    const path = categoryPagePath(category.id);
    if (path) record(path, [category, cards.filter(card => card.at(-1).includes(category.id))], today);
  }
  for (const path of Object.keys(previous?.hashes ?? {})) if (!hashes[path]) pending.add(path);
  return { hashes, dates, pending: [...pending] };
}

export async function notifyIndexNow(db, dir, send = fetch) {
  const previous = await readIndexState(dir);
  const file = join(dir, "indexnow.json");
  db.exec("BEGIN");
  let state;
  try { state = snapshot(db, previous); }
  finally { db.exec("ROLLBACK"); }
  async function save() {
    await writeFile(file + ".tmp", JSON.stringify(state), { mode: 0o600 });
    await rename(file + ".tmp", file);
  }
  if (!state.pending.length) return;
  // Persist removals as well as edits before sending, so a failed request can be retried.
  await save();
  const key = (await readFile(join(dir, "indexnow.txt"), "utf8")).trim();
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw Error("Invalid IndexNow key");
  const urlList = state.pending.flatMap(path => locales.map(locale => publicOrigin + localePath(path, locale)));
  const response = await send("https://api.indexnow.org/indexnow", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: publicHostname, key, keyLocation: publicOrigin + "/indexnow.txt", urlList }),
  });
  if (![200, 202].includes(response.status)) throw Error("IndexNow HTTP " + response.status);
  state.pending = [];
  await save();
  console.log("IndexNow HTTP", response.status, "URLs:", urlList.length);
}
