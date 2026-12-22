import { createHmac, randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import ipaddr from "ipaddr.js";
import { categoryPagePath } from "../src/lib/category-pages";
import { visibleMembership } from "../src/lib/repositories/catalog";

export const hour = 3_600_000;
export const day = 24 * hour;
export const offset = 8 * hour;
const minute = 60_000;
const journeyAge = 30 * minute;
const locales = new Set(["zh-Hans", "zh-Hant", "en"]);
const categoryPaths = new Map([1, 2, 3, 4, 5, 6, 7].map(id => [categoryPagePath(id), "category-" + id]));
const publicPages = new Map([["/", "home"], ["/about", "about"], ["/faith-statement", "faith-statement"], ["/submit", "submit"]]);
const linkKinds = new Set(["official", "description", "google-play", "app-store"]);
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const automation = /bot\b|crawler|spider|slurp|facebookexternalhit|headless|preview|uptime|monitor|globalping|christianresourcenav|aifamily\/|wget|curl|httpclient|python-requests/i;

export const dayOf = at => Math.floor((at + offset) / day);
export const hourOf = at => Math.floor(at / hour);

function route(path) {
  if (typeof path !== "string" || path.length > 240) return null;
  const loc = /^\/(zh-hant|en)(?=\/|$)/.exec(path)?.[1];
  const lang = loc === "en" ? "en" : loc === "zh-hant" ? "zh-Hant" : "zh-Hans";
  const canonical = path.slice(loc ? loc.length + 1 : 0).replace(/\/$/, "") || "/";
  const category = categoryPaths.get(canonical);
  if (category) return { lang, kind: "category", category };
  const kind = publicPages.get(canonical);
  if (kind) return { lang, kind };
  const slug = /^\/sites\/([a-z0-9][a-z0-9._-]{0,149})$/i.exec(canonical)?.[1];
  return slug ? { lang, kind: "detail", slug } : null;
}

export function cleanSearch(value) {
  if (typeof value !== "string" || value.length > 80 || /[\p{Cc}\p{Cf}]/u.test(value)) return "";
  const word = value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
  if (!word || word.length > 48 || /@|https?:|www\.|(?:[\p{L}\d-]+\.)+(?:com|org|net|cn|io|edu|tw|hk|info|gov|me|co|app|link|[a-z]{2,12})(?:\b|\/)|(?:\d[\s().+-]*){6,}|(?:身份证|身分證|手机号码|手機號碼|住址|微信号|微信號|电子邮件|電子郵件)|\b(?:phone|e-?mail|address|whatsapp|pass(?:word|code))\b/iu.test(word)) return "";
  return word;
}

export function clientPlatform(ua) {
  const os = /iPad|iPhone|iPod/i.test(ua) ? "iOS" : /Android/i.test(ua) ? "Android" : /Windows/i.test(ua) ? "Windows" : /Macintosh|Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "其他";
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? "平板" : /Mobile|iPhone|iPod|Android/i.test(ua) ? "手机" : os !== "其他" ? "电脑" : "其他";
  const browser = /MicroMessenger/i.test(ua) ? "微信" : /Edg(?:e|A|iOS)?\//i.test(ua) ? "Edge" : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /Chrome|CriOS/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "其他";
  return { os, device, browser };
}

export function classifySource(value) {
  const host = typeof value === "string" && value.length <= 120 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}\.?$/i.test(value)
    ? value.toLowerCase().replace(/\.$/, "").replace(/^www\./, "") : "";
  const matches = base => host === base || host.endsWith("." + base);
  if (!host || matches("gracemap.link")) return ["直接访问或未知", ""];
  if (matches("gemini.google.com")) return ["AI 推荐", host];
  if (/(^|\.)google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/.test(host)) return ["Google", host];
  if (matches("bing.com")) return ["Bing", host];
  if (matches("baidu.com")) return ["百度", host];
  if (["yahoo.com", "duckduckgo.com", "yandex.com", "yandex.ru", "sogou.com", "so.com", "ecosia.org"].some(matches)) return ["其他搜索引擎", host];
  if (matches("github.com") || matches("github.io")) return ["GitHub", host];
  if (["chatgpt.com", "openai.com", "perplexity.ai", "claude.ai", "copilot.microsoft.com", "deepseek.com"].some(matches)) return ["AI 推荐", host];
  if (["facebook.com", "instagram.com", "weixin.qq.com", "wechat.com", "x.com", "twitter.com", "reddit.com", "t.co", "youtube.com"].some(matches)) return ["社交媒体", host];
  return ["其他网站", host];
}

export function normalizeIp(raw) {
  if (typeof raw !== "string" || raw.length > 64 || raw.includes("%")) return "";
  try { return ipaddr.process(raw).toString(); } catch { return ""; }
}

export function openAnalytics(dir, live, options = {}) {
  const file = resolve(dir, "analytics.sqlite");
  if (!existsSync(file)) writeFileSync(file, "", { mode: 0o600, flag: "wx" });
  const keyFile = resolve(dir, "analytics.key");
  if (!existsSync(keyFile)) writeFileSync(keyFile, randomBytes(32), { mode: 0o600, flag: "wx" });
  const seed = readFileSync(keyFile);
  const clock = options.clock ?? Date.now;
  const digest = (purpose, value) => createHmac("sha256", seed).update(purpose + "\0" + value).digest("hex").slice(0, 32);
  const db = new DatabaseSync(file, { enableDoubleQuotedStringLiterals: false });
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=300; PRAGMA synchronous=NORMAL;");
  db.exec(
    "CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value INTEGER NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS metrics (unit TEXT, bucket INTEGER, scope TEXT, label TEXT, metric TEXT, value INTEGER NOT NULL, PRIMARY KEY(unit,bucket,scope,label,metric)) WITHOUT ROWID;" +
    "CREATE TABLE IF NOT EXISTS resources (id INTEGER PRIMARY KEY, name TEXT NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS exclusions (ip TEXT PRIMARY KEY, expires INTEGER NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, at INTEGER NOT NULL);" +
    "CREATE INDEX IF NOT EXISTS events_age ON events(at);" +
    "CREATE TABLE IF NOT EXISTS unique_counts (unit TEXT, bucket INTEGER, scope TEXT, label TEXT, visitor TEXT, expires INTEGER NOT NULL, PRIMARY KEY(unit,bucket,scope,label,visitor)) WITHOUT ROWID;" +
    "CREATE INDEX IF NOT EXISTS unique_age ON unique_counts(expires);" +
    "CREATE TABLE IF NOT EXISTS active (bucket INTEGER, visitor TEXT, PRIMARY KEY(bucket,visitor)) WITHOUT ROWID;" +
    "CREATE TABLE IF NOT EXISTS views (id TEXT PRIMARY KEY, at INTEGER, visitor TEXT, kind TEXT, source TEXT, resource INTEGER, prior TEXT, detail INTEGER DEFAULT 0, clicked INTEGER DEFAULT 0, stage INTEGER DEFAULT 0);" +
    "CREATE INDEX IF NOT EXISTS views_age ON views(at);" +
    "CREATE TABLE IF NOT EXISTS searches (id TEXT PRIMARY KEY, at INTEGER, view TEXT, visitor TEXT, result INTEGER DEFAULT 0);" +
    "CREATE INDEX IF NOT EXISTS searches_age ON searches(at);" +
    "CREATE TABLE IF NOT EXISTS pending_terms (day INTEGER, word TEXT, visitor TEXT, hour INTEGER, empty INTEGER, hits INTEGER DEFAULT 1, PRIMARY KEY(day,word,visitor,hour,empty)) WITHOUT ROWID;" +
    "CREATE TABLE IF NOT EXISTS terms (day INTEGER, word TEXT, label TEXT, PRIMARY KEY(day,word)) WITHOUT ROWID;" +
    "CREATE TABLE IF NOT EXISTS domains (day INTEGER, host TEXT, PRIMARY KEY(day,host)) WITHOUT ROWID;"
  );
  const prepare = sql => db.prepare(sql);
  const atStart = clock();
  prepare("INSERT OR IGNORE INTO meta VALUES('started',?)").run(atStart);
  const started = prepare("SELECT value FROM meta WHERE key='started'").get().value;
  const metric = prepare("INSERT INTO metrics VALUES(?,?,?,?,?,?) ON CONFLICT DO UPDATE SET value=value+excluded.value");
  const event = prepare("INSERT OR IGNORE INTO events VALUES(?,?)");
  const unique = prepare("INSERT OR IGNORE INTO unique_counts VALUES(?,?,?,?,?,?)");
  const addActive = prepare("INSERT OR IGNORE INTO active VALUES(?,?)");
  const exclusion = prepare("SELECT expires FROM exclusions WHERE ip=? AND expires>?");
  const exclude = prepare("INSERT INTO exclusions VALUES(?,?) ON CONFLICT(ip) DO UPDATE SET expires=excluded.expires");
  const viewById = prepare("SELECT * FROM views WHERE id=? AND visitor=? AND at>=?");
  const insertView = prepare("INSERT INTO views(id,at,visitor,kind,source,resource,prior) VALUES(?,?,?,?,?,?,?)");
  const setDetail = prepare("UPDATE views SET detail=1 WHERE id=? AND detail=0");
  const setClicked = prepare("UPDATE views SET clicked=1 WHERE id=? AND clicked=0");
  const setStage = prepare("UPDATE views SET stage=1 WHERE id=? AND stage=0");
  const rememberResource = prepare("INSERT INTO resources VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name WHERE name<>excluded.name");
  const recordSearch = prepare("INSERT INTO searches(id,at,view,visitor) VALUES(?,?,?,?)");
  const relatedSearch = prepare("SELECT id FROM searches WHERE id=? AND view=? AND visitor=? AND at>=?");
  const linkSearch = prepare("UPDATE searches SET result=1 WHERE id=? AND view=? AND visitor=? AND result=0 AND at>=?");
  const knownTerm = prepare("SELECT label FROM terms WHERE day=? AND word=?");
  const pendingTerm = prepare("INSERT INTO pending_terms(day,word,visitor,hour,empty) VALUES(?,?,?,?,?) ON CONFLICT DO UPDATE SET hits=hits+1");
  const pendingCount = prepare("SELECT count(DISTINCT visitor) AS count FROM pending_terms WHERE day=? AND word=?");
  const pendingTotals = prepare("SELECT hour,empty,sum(hits) AS hits FROM pending_terms WHERE day=? AND word=? GROUP BY hour,empty");
  const reveal = prepare("INSERT INTO terms VALUES(?,?,?)");
  const deleteTerm = prepare("DELETE FROM pending_terms WHERE day=? AND word=?");
  const domainCount = prepare("SELECT count(*) AS count FROM domains WHERE day=?");
  const hasDomain = prepare("SELECT 1 FROM domains WHERE day=? AND host=?");
  const rememberDomain = prepare("INSERT OR IGNORE INTO domains VALUES(?,?)");
  const liveSlug = live.prepare("SELECT s.id,s.name_zh FROM sites s JOIN categories c ON c.id=s.category_id WHERE slug=? AND s.published=1 AND s.deleted_at IS NULL AND " + visibleMembership);
  const liveId = live.prepare("SELECT s.slug,s.name_zh,s.logo_path,s.published,s.deleted_at FROM sites s WHERE id=?");
  const resourceCache = new Map();
  let referralCatalog = new Set();
  let refreshReferralsAt = 0;
  const geoCache = new Map();
  const rate = new Map();
  let rateMinute = -1;
  let queue = [];
  let draining = false;
  let lastFlush = 0;
  let lastPrune = 0;
  let lastError = 0;
  const geofile = resolve(dir, "geoip", "city.mmdb");
  const geoprog = options.geoProgram ?? "analytics-geo.py";
  const log = error => {
    if (clock() - lastError < minute) return;
    lastError = clock();
    console.error("GraceMap analytics:", error.code ?? error.name);
  };

  function getSite(slug, now) {
    const hit = resourceCache.get(slug);
    if (hit?.expires > now) return hit.site;
    const site = liveSlug.get(slug);
    if (resourceCache.size >= 512) resourceCache.delete(resourceCache.keys().next().value);
    resourceCache.set(slug, { site, expires: now + minute });
    return site;
  }
  function referralSource(host, at) {
    if (at >= refreshReferralsAt) {
      refreshReferralsAt = at + hour;
      referralCatalog = new Set();
      for (const { url } of live.prepare("SELECT s.url FROM sites s JOIN categories c ON c.id=s.category_id WHERE s.published=1 AND s.deleted_at IS NULL AND " + visibleMembership).iterate()) {
        try { referralCatalog.add(new URL(url).hostname.replace(/^www\./, "")); }
        catch { /* Unavailable catalog address. */ }
      }
    }
    return referralCatalog.has(host) ? "基督教网站推荐" : "其他网站";
  }
  function geolocate(batch) {
    const missing = new Map();
    const geokey = item => digest("geo:" + dayOf(item.at), item.ip);
    const now = clock();
    for (const item of batch) {
      const key = geokey(item);
      const cached = geoCache.get(key);
      if (cached?.expires > now) item.geo = cached.geo;
      else if (missing.size < 128 || missing.has(key)) {
        if (!missing.has(key)) missing.set(key, []);
        missing.get(key).push(item);
      }
    }
    if (!missing.size || (!options.lookup && !existsSync(geofile))) return Promise.resolve();
    const items = [...missing.values()];
    const ips = items.map(list => list[0].ip);
    const lookup = options.lookup ?? (values => new Promise(resolveResult => {
      const child = execFile("/usr/bin/python3", [geoprog, geofile], { timeout: 2000, maxBuffer: 16_384 }, (error, stdout) => {
        if (error) { log(error); resolveResult([]); return; }
        try { resolveResult(JSON.parse(stdout)); } catch { resolveResult([]); }
      });
      child.stdin.on("error", () => {});
      child.stdin.end(values.join("\n") + "\n");
    }));
    return lookup(ips).then(results => {
      [...missing.entries()].forEach(([key, list], index) => {
        const raw = results[index];
        if (!Array.isArray(raw)) return;
        const geo = [/^[A-Z]{2}$/.test(raw[0]) ? raw[0] : "", /^[A-Z0-9-]{1,8}$/.test(raw[1]) ? raw[1] : ""];
        if (geoCache.size >= 4096) geoCache.delete(geoCache.keys().next().value);
        geoCache.set(key, { geo, expires: now + hour });
        for (const item of list) item.geo = geo;
      });
    });
  }
  function counts(at, scope, label, name, amount = 1) {
    metric.run("h", hourOf(at), scope, label, name, amount);
    metric.run("d", dayOf(at), scope, label, name, amount);
    if (scope === "all") metric.run("m", Math.floor(at / minute), scope, label, name, amount);
  }
  function uniqueVisitor(at, visitor, scope, label) {
    const expires = at + 2 * day;
    if (unique.run("d", dayOf(at), scope, label, visitor, expires).changes) {
      metric.run("d", dayOf(at), scope, label, "uv", 1);
      if (scope === "all") metric.run("m", Math.floor(at / minute), scope, label, "uv", 1);
    }
    if (scope === "all" && unique.run("h", hourOf(at), scope, label, visitor, expires).changes) {
      metric.run("h", hourOf(at), scope, label, "uv", 1);
    }
  }
  function countTerm(at, visitor, word, empty) {
    if (!word) return;
    const d = dayOf(at), h = hourOf(at), key = digest("search:" + d, word);
    const stored = knownTerm.get(d, key);
    if (stored) {
      counts(at, "term", stored.label, empty ? "empty" : "found");
      return;
    }
    pendingTerm.run(d, key, visitor, h, Number(empty));
    if (pendingCount.get(d, key).count < 3) return;
    reveal.run(d, key, word);
    for (const item of pendingTotals.all(d, key)) {
      counts(item.hour * hour, "term", word, item.empty ? "empty" : "found", item.hits);
    }
    deleteTerm.run(d, key);
  }
  const previousView = (id, visitor, at) => idPattern.test(id ?? "") ? viewById.get(id, visitor, at - journeyAge) : undefined;

  function apply({ at, ip, agent, rows, geo = [] }) {
    const ipKey = digest("excluded-ip", ip);
    if (exclusion.get(ipKey, clock())) return;
    const platform = clientPlatform(agent);
    const visitor = digest("visitor:" + dayOf(at), [ip, platform.browser, platform.os, platform.device].join("|"));

    for (const row of rows) {
      if (!row || !idPattern.test(row.id ?? "") || !["view", "search", "out"].includes(row.kind)) continue;
      if (row.kind === "view") {
        const page = route(row.path);
        if (!page || page.kind !== row.page || !locales.has(row.lang) || page.lang !== row.lang) continue;
        const resource = page.slug ? getSite(page.slug, at) : null;
        if (page.kind === "detail" && !resource) continue;
        if (!event.run(row.id, at).changes) continue;
        addActive.run(Math.floor(at / minute), visitor);
        counts(at, "all", "", "pv");
        uniqueVisitor(at, visitor, "all", "");
        for (const [scope, label] of Object.entries({ ...platform, language: page.lang, page: page.kind })) {
          counts(at, scope, label, "pv");
        }
        const country = geo[0] || "未知";
        counts(at, "country", country, "pv");
        uniqueVisitor(at, visitor, "country", country);
        if (country === "CN") {
          const province = geo[1] || "未知";
          counts(at, "province", province, "pv");
          uniqueVisitor(at, visitor, "province", province);
        }
        const originPage = route(row.from);
        if (!originPage) {
          const [group, host] = classifySource(row.host);
          counts(at, "source", group === "其他网站" ? referralSource(host, at) : group, "entrance");
          if (host) {
            const d = dayOf(at);
            const key = hasDomain.get(d, host) || domainCount.get(d).count < 256 ? host : "其他域名";
            rememberDomain.run(d, key);
            counts(at, "domain", key, "entrance");
          }
        }
        const sourceList = resource ? previousView(row.prior, visitor, at) : null;
        const validList = sourceList && ["home", "category"].includes(sourceList.kind) ? sourceList : null;
        const searched = validList && idPattern.test(row.search ?? "") &&
          relatedSearch.get(row.search, validList.id, visitor, at - journeyAge);
        if (searched && linkSearch.run(searched.id, validList.id, visitor, at - journeyAge).changes) counts(at, "all", "", "searchDetail");
        const source = page.category ?? (resource
          ? (searched ? "search" : validList?.source || originPage?.category || (originPage?.kind === "home" ? "home" : "direct"))
          : page.kind);
        insertView.run(row.id, at, visitor, page.kind, source, resource?.id ?? null, validList?.id ?? null);
        if (page.kind === "home" || page.kind === "category") counts(at, "funnel", "", "list");
        if (page.kind === "category") counts(at, "category", source, "pv");
        if (resource) {
          rememberResource.run(resource.id, resource.name_zh);
          counts(at, "all", "", "detail");
          counts(at, "resource", String(resource.id), "pv");
          counts(at, "category", source, "detail");
          if (validList && setDetail.run(validList.id).changes) counts(validList.at, "funnel", "", "detail");
        }
      } else {
        const view = previousView(row.view, visitor, at);
        if (!view) continue;
        if (row.kind === "search" && view.kind === "home" && typeof row.empty === "boolean") {
          if (!event.run(row.id, at).changes) continue;
          recordSearch.run(row.id, at, view.id, visitor);
          addActive.run(Math.floor(at / minute), visitor);
          counts(at, "all", "", "search");
          if (row.empty) counts(at, "all", "", "empty");
          countTerm(at, visitor, cleanSearch(row.term), row.empty);
        }
        if (row.kind === "out" && view.kind === "detail" && linkKinds.has(row.link)) {
          if (!event.run(row.id, at).changes) continue;
          addActive.run(Math.floor(at / minute), visitor);
          counts(at, "resource", String(view.resource), row.link);
          if (row.link !== "official") continue;
          counts(at, "all", "", "official");
          counts(at, "category", view.source, "official");
          if (setClicked.run(view.id).changes) {
            counts(view.at, "all", "", "clicked");
            counts(view.at, "resource", String(view.resource), "clicked");
          }
          const list = previousView(view.prior, visitor, at);
          if (list && setStage.run(list.id).changes) counts(list.at, "funnel", "", "official");
        }
      }
    }
  }

  function prune() {
    const now = clock();
    if (now - lastPrune < hour) return;
    lastPrune = now;
    prepare("DELETE FROM exclusions WHERE expires <= ?").run(now);
    prepare("DELETE FROM events WHERE at < ?").run(now - 7 * day);
    prepare("DELETE FROM unique_counts WHERE expires <= ?").run(now);
    prepare("DELETE FROM active WHERE bucket < ?").run(Math.floor((now - 20 * minute) / minute));
    for (const table of ["views", "searches"]) prepare("DELETE FROM " + table + " WHERE at < ?").run(now - journeyAge);
    for (const table of ["pending_terms", "terms", "domains"]) prepare("DELETE FROM " + table + " WHERE day < ?").run(dayOf(now) - 1);
    prepare("DELETE FROM metrics WHERE unit='h' AND bucket < ?").run(hourOf(now - 90 * day));
    prepare("DELETE FROM metrics WHERE unit='m' AND bucket < ?").run(Math.floor((now - 3 * day) / minute));
    const months = new Date(now + offset);
    months.setUTCMonth(months.getUTCMonth() - 24);
    const cutoff = Math.floor(months.getTime() / day);
    prepare("DELETE FROM metrics WHERE unit='d' AND bucket < ?").run(cutoff);
    prepare("DELETE FROM metrics WHERE unit='d' AND bucket < ? AND scope='term'").run(dayOf(now) - 89);
  }
  async function flush() {
    if (draining) return;
    draining = true;
    const batch = queue.splice(0, 128);
    try {
      if (batch.length) {
        const accepted = batch.filter(item => !exclusion.get(digest("excluded-ip", item.ip), clock()));
        await geolocate(accepted);
        db.exec("BEGIN IMMEDIATE");
        try {
          for (const item of accepted) apply(item);
          db.exec("COMMIT");
        } catch (error) { db.exec("ROLLBACK"); throw error; }
        lastFlush = clock();
      }
      prune();
    } catch (error) { log(error); }
    finally { draining = false; }
  }
  const timer = options.timer === false ? null : setInterval(() => void flush(), 1000);
  timer?.unref();

  return {
    db, started, clock, lastFlush: () => lastFlush, liveId, flush,
    close() { if (timer) clearInterval(timer); db.close(); },
    exclude(ip) {
      if (ip) exclude.run(digest("excluded-ip", ip), clock() + day);
    },
    exclusionUntil(ip) { return ip ? exclusion.get(digest("excluded-ip", ip), clock())?.expires ?? null : null; },
    accept(ip, agent, rows) {
      if (!ip || !agent || agent.length > 768 || automation.test(agent) || !Array.isArray(rows) || !rows.length || rows.length > 8 || queue.length >= 768) return false;
      const now = clock();
      const bucket = Math.floor(now / minute);
      if (bucket !== rateMinute) { rate.clear(); rateMinute = bucket; }
      const ipKey = digest("rate:" + bucket, ip);
      const used = rate.get(ipKey) ?? 0;
      if (used + rows.length > 180 || (!used && rate.size >= 8192) || exclusion.get(digest("excluded-ip", ip), now)) return false;
      rate.set(ipKey, used + rows.length);
      queue.push({ at: now, ip, agent, rows });
      return true;
    },
  };
}
