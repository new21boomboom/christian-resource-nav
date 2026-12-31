import { createServer } from "node:http";
import { mainlandReport, readHistory } from "./mainland-report.mjs";
import { editorial, topicPaths } from "./editorial.mjs";
import { stat, readFile, rename, mkdir, open, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { publishHtml } from "./compress.mjs";
import { openDb, jobQueue } from "./sqlite.mjs";
import worker from "../edge/worker";
import { catalogPages } from "../edge/hourly-catalog";
import { probeWebsite } from "../src/lib/availability";
import { getCategories, getPublicSiteJson, getSettings, getTagGroups, listSiteCards } from "../src/lib/repositories/catalog";
import { defaultLocale, locales } from "../src/lib/i18n/locales";
import { categoryPagePath, categoryPageTitle } from "../src/lib/category-pages";
import { homeSiteListParams } from "../src/lib/site-list-params";
import { renderCard, renderPage } from "../edge/render";
import { snapshotHtml } from "../edge/catalog-snapshot";
import { catalogTemplate } from "../scripts/catalog-template.mjs";
import { inRequest } from "../edge/runtime";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { adminRoute } from "../src/lib/admin-route";
import { archiveRequest } from "./backup-archive.mjs";
import { ApiError, ok, readSmallJson } from "../src/lib/api";
import { exportData, importData, validateBackupPayload } from "../src/lib/backup";
import { getSession } from "../src/lib/auth";
import { sessionCookieName } from "../src/lib/constants";
import { classifySource, normalizeIp, openAnalytics } from "./analytics.mjs";
import { analyticsReport } from "./analytics-report.mjs";
import { readIndexState, notifyIndexNow } from "./indexnow.mjs";

process.env.AIFAMILY_RUNTIME = "workers";
const dir = process.env.DATA_DIR || "/var/lib/gracemap";
const origin = process.env.PUBLIC_ORIGIN || "https://hk.gracemap.link";
const file = resolve(dir, "live.sqlite");
if (!existsSync(file)) throw Error("Database not provisioned");
const { db, DB } = openDb(file);
const pages = new Map(catalogPages.map(page => [page.key, page]));
const queue = jobQueue(db);
const detailAssets = new Map();
const env = {
  topicPaths,
  renderDetail,
  async sitemapDates() {
    try { return (await readIndexState(dir))?.dates ?? {}; }
    catch (error) { console.error("Sitemap dates unavailable", error.name); return {}; }
  },
  AIFAMILY_READ_ONLY: process.env.AIFAMILY_READ_ONLY,
  DB, PROBES:queue, onlineProbe:probeWebsite, PROBE_BLOCKED_HOSTS:"hk.gracemap.link",
  GLOBALPING_TOKEN: process.env.GLOBALPING_TOKEN,
  ASSETS: { async fetch(input) {
    const path = new URL(input).pathname;
    if (!/^\/_detail\/(?:en\/|zh-hant\/)?(?:catalog-\d\.json|site-[\w.-]+|fallback)$/.test(path)) return new Response(null,{status:404});
    try {
      const json = path.endsWith(".json");
      return new Response(await readFile("web"+path+(json?"":".html")), {headers:{"Content-Type":json?"application/json":"text/html; charset=utf-8"}});
    } catch(e) { if(e.code==="ENOENT") return new Response(null,{status:404}); throw e; }
  }},
  UPLOADS: {
    async get(name) {
      if(!/^[\w-]+\.[a-z0-9]+$/i.test(name)) return null;
      try { return {body: await readFile(resolve(dir,"uploads",name))}; }
      catch(e) { if(e.code==="ENOENT") return null; throw e; }
    },
    async put(name, body) {
      if (/^[\w-]+\.(?:png|jpg|webp|ico)$/.test(name) && body instanceof ArrayBuffer) {
        const uploads = resolve(dir, "uploads");
        await mkdir(uploads, {recursive:true, mode:0o700});
        await writeFile(resolve(uploads, name), Buffer.from(body), {flag:"wx", mode:0o600});
        return;
      }
      if (typeof body !== "string") throw Error("Invalid upload");
      const page = pages.get(name);
      if(!page || !body.startsWith("<!doctype html>")) throw Error("Invalid snapshot");
      const dest = dir+"/pages"+(page.path==="/" ? "/index":page.path)+".html";
      await mkdir(dirname(dest),{recursive:true});
      await publishHtml(dest, body);
    },
  },
};
const publishLock = resolve(dir, "publish.lock");
let publishTimer;

async function withPublishLock(action) {
  let handle;
  try {
    handle = await open(publishLock, "wx", 0o640);
  } catch (error) {
    if (error.code === "EEXIST") return false;
    throw error;
  }
  try {
    await action();
    return true;
  } finally {
    await handle.close();
    await rm(publishLock, { force: true });
  }
}

function pageData(html) {
  const match = html.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/);
  if (!match) throw Error("Missing page data");
  return JSON.parse(match[1]);
}

function pageAssets(html) {
  const styles = [...html.matchAll(/<link rel="stylesheet" href="\/([^\"]+)"/g)].map((match) => match[1]);
  const script = html.match(/<script type="module" src="\/([^\"]+)"/);
  const inlineScript = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1] ?? "";
  const style = html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
  const preload = [...html.matchAll(/<link rel="modulepreload" href="\/([^\"]+)"/g)].map((match) => match[1]);
  return { styles, script: script?.[1] ?? "", inlineScript, style, preload };
}

async function writePublished(path, html) {
  await mkdir(dirname(path), { recursive: true });
  await publishHtml(path, html);
}

const relatedCache = new Map();
const relatedFile = locale => resolve(dir, "related-" + locale + ".json");

async function getRelated(locale, slug) {
  try {
    const file = relatedFile(locale);
    const { mtimeMs } = await stat(file);
    let cached = relatedCache.get(locale);
    if (cached?.mtimeMs !== mtimeMs) {
      cached = { mtimeMs, rows: JSON.parse(await readFile(file, "utf8")) };
      relatedCache.set(locale, cached);
    }
    return cached.rows[slug];
  } catch (error) {
    if (error.code !== "ENOENT") console.error("Related resources unavailable", error.name);
  }
}

async function renderDetail(slug, locale, head) {
  const translated = locale === defaultLocale ? undefined : locale;
  const json = await getPublicSiteJson(slug, translated);
  if (!json) return null;
  if (head) return "";

  // Cache only the release's asset references. Never read a resource snapshot.
  let assets = detailAssets.get(locale);
  if (!assets) {
    const template = resolve("web", "_detail", translated?.toLowerCase() ?? "", "fallback.html");
    assets = pageAssets(await readFile(template, "utf8"));
    if (!assets.script || !assets.styles.length) throw Error("Missing detail assets");
    detailAssets.set(locale, assets);
  }
  const [settings, categories, related] = await Promise.all([getSettings(), getCategories(), getRelated(locale, slug)]);
  const snapshot = { settings, categories, tagGroups: [], results: { requestKey: "", sites: [], total: 0, page: 1, error: "" } };
  return renderPage({ locale, snapshot, analytics: true, page: { kind: "detail", live: true, related, site: JSON.parse(json) } },
    assets.script, assets.styles, { preload: assets.preload, home: "", category: "", script: "" });
}

async function publishAll(catalogOnly) {
  return withPublishLock(async () => {
    await inRequest(new Request(origin), env, async () => {
      const [settings, categories, tagGroups] = await Promise.all([getSettings(), getCategories(), getTagGroups()]);
      const now = Date.now();
      const history = readHistory(db, now);
      const guide = ["# GraceMap · 恩典导航", "",
        "> A curated directory of Bible study tools, Christian apps, music, courses, media, churches and seminaries.",
        "", "Mainland access labels describe network availability at the time of testing, not endorsements or guarantees."];
      const outputRoot = resolve(dir, "pages");

      for (const locale of locales) {
        const sites = new Map();
        const translated = locale === defaultLocale ? undefined : locale;
        const segment = translated?.toLowerCase() ?? "";
        const base = segment ? `${segment}/` : "";
        guide.push("", "## " + locale, "", "- [GraceMap](" + origin + "/" + segment + ")");
        const homeSource = await readFile(resolve("web", segment ? `${segment}.html` : "index.html"), "utf8");
        const assets = pageAssets(homeSource);
        const list = { sort: "curated", pageSize: 24, locale: translated };
        const first = await listSiteCards(list);
        const requestKey = homeSiteListParams(new URLSearchParams(), locale).toString();
        const snapshot = { settings, categories, tagGroups, results: { requestKey, sites: first.items, total: first.total, page: 1, error: "" } };
        const catalog = { preload: assets.preload, home: assets.style, category: assets.style, script: assets.inlineScript };
        const homeHtml = renderPage({ locale, snapshot, analytics: true, page: { kind: "home" } }, assets.script, assets.styles, catalog);
        const homeTemplate = catalogTemplate(homeHtml, { locale, snapshot, page: { kind: "home" } }, first.items, renderCard);
        const homePublished = snapshotHtml(homeTemplate, first.items);
        await writePublished(resolve(outputRoot, segment ? `${segment}.html` : "index.html"), homePublished);

        for (const category of categories) {
          const path = categoryPagePath(category.id, locale);
          if (!path) continue;
          guide.push("- [" + categoryPageTitle(category.id, locale) + "](" + origin + path + ")");
          const categoryList = await listSiteCards({ ...list, categoryId: category.id, categorySnapshot: true, pageSize: 100 });
          const categorySites = [...categoryList.items];
          for (let page = 2; page <= categoryList.totalPages; page++) {
            categorySites.push(...(await listSiteCards({ ...list, categoryId: category.id, categorySnapshot: true, pageSize: 100, page })).items);
          }
          for (const site of categorySites) sites.set(site.slug, site);
          const categoryHtmlSource = await readFile(resolve("web", path.slice(1) + ".html"), "utf8");
          const categoryAssets = pageAssets(categoryHtmlSource);
          const categorySource = { settings, categories, tagGroups, results: { requestKey: "", sites: categorySites, total: categorySites.length, page: 1, error: "" } };
          const categoryHtml = renderPage({ locale, snapshot: categorySource, analytics: true, page: { kind: "category", category, sites: categorySites } }, categoryAssets.script, categoryAssets.styles, { preload: categoryAssets.preload, home: categoryAssets.style, category: categoryAssets.style, script: categoryAssets.inlineScript });
          const categoryTemplate = catalogTemplate(categoryHtml, { locale, snapshot: categorySource, page: { kind: "category", category, sites: categorySites } }, categorySites, renderCard);
          const categoryPublished = snapshotHtml(categoryTemplate, categorySites);
          await writePublished(resolve(outputRoot, path.slice(1) + ".html"), categoryPublished);
        }

        const { index, topics, related } = editorial(sites, locale);
        const report = mainlandReport(sites, categories, history, locale, now);
        const detail = pageAssets(await readFile(resolve("web", "_detail", segment, "fallback.html"), "utf8"));
        if (!detail.script || !detail.styles.length) throw Error("Missing guide assets");
        const guideSnapshot = { settings, categories, tagGroups: [], results: { ...snapshot.results, sites: [], total: 0 } };
        for (const topic of [index, ...topics, report]) {
          const path = base + topic.path.slice(1);
          guide.push("- [" + topic.title + "](" + origin + "/" + path + ")");
          const html = renderPage({ locale, snapshot: guideSnapshot, analytics: true, page: { kind: "topic", guide: topic } },
            detail.script, detail.styles, { preload: detail.preload, home: "", category: "", script: "" });
          await writePublished(resolve(outputRoot, path + ".html"), html);
        }
        const relatedPath = relatedFile(locale);
        await writeFile(relatedPath + ".tmp", JSON.stringify(related), { mode: 0o640 });
        await rename(relatedPath + ".tmp", relatedPath);

        // Children of the API service can write pages but not the web release.
        if (catalogOnly) continue;

        for (const [pageName, pageKind] of [["about", "about"], ["faith-statement", "faith-statement"], ["submit", "submit"]]) {
          const sourcePath = resolve("web", base, `${pageName}.html`);
          const source = await readFile(sourcePath, "utf8");
          const pageAssetsData = pageAssets(source);
          const initial = pageData(source);
          const pageHtml = renderPage({ ...initial, locale, snapshot: { ...initial.snapshot, settings, categories, tagGroups }, page: { kind: pageKind } }, pageAssetsData.script, pageAssetsData.styles, { preload: pageAssetsData.preload, home: pageAssetsData.style, category: pageAssetsData.style, script: pageAssetsData.inlineScript });
          await writePublished(resolve("web", base, `${pageName}.html`), pageHtml);
        }
      }
      guide.push("", "## More", "", "- [About](" + origin + "/about)", "- [Sitemap](" + origin + "/sitemap.xml)", "");
      await writeFile(resolve(outputRoot, "llms.tmp"), guide.join("\n"));
      await rename(resolve(outputRoot, "llms.tmp"), resolve(outputRoot, "llms.txt"));
      return new Response(null);
    });
  });
}

function schedulePublish() {
  clearTimeout(publishTimer);
  publishTimer = setTimeout(() => {
    const child = spawn(process.execPath, [process.argv[1], "publish-catalog"], { stdio: ["ignore", "ignore", "inherit"] });
    child.on("error", error => console.error("Catalog publish failed", error));
    child.on("exit", (code, signal) => {
      if (code !== 0) console.error("Catalog publish failed", code, signal);
    });
  }, 1500);
}
const store = new Map();
globalThis.caches = {default:{
  async match(key) {
    const entry=store.get(key.url);
    if(entry?.expires > Date.now()) return new Response(entry.bytes,{headers:entry.headers});
    store.delete(key.url);
  },
  async put(key,r) {
    const ttl=Number(r.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1]);
    const bytes=await r.arrayBuffer();
    if(!ttl || bytes.byteLength>131072 || key.url.length>1024) return;
    if(store.size>=64) store.delete(store.keys().next().value);
    store.set(key.url,{expires:Date.now()+ttl*1000,bytes,headers:r.headers});
  }
}};
const command=process.argv[2];
async function main() {
  if (command === "indexnow") {
    if (origin !== "https://gracemap.link" || env.AIFAMILY_READ_ONLY === "1") throw Error("IndexNow requires the live origin");
    await notifyIndexNow(db, dir);
    return;
  }
  if(command==="publish" || command==="publish-catalog") {
    if (!await publishAll(command==="publish-catalog")) console.warn("Publish skipped: another publish holds the lock");
    return;
  }
  if(command==="probe-check") {
    // A one-off integration check against a disposable copy. No dispatch or third-party sites.
    if (!dir.startsWith("/tmp/gm-check-") || origin !== "https://hk.gracemap.link") throw Error("Isolated check only");
    const round=Math.floor(Date.now()/300000)*300000;
    const row=db.prepare("SELECT id FROM sites WHERE deleted_at IS NULL AND published=1 LIMIT 1").get();
    db.exec("DELETE FROM hk_jobs; DELETE FROM site_check_leases;");
    db.prepare("UPDATE sites SET url=?, health_last_auto_round=0 WHERE id=?").run(origin+"/robots.txt",row.id);
    const job={body:{kind:"online",siteId:row.id,round}};
    await queue.sendBatch([job,job]);
    if(db.prepare("SELECT count(*) AS n FROM hk_jobs").get().n!==1) throw Error("Duplicate job");
    const testEnv={...env,PROBE_BLOCKED_HOSTS:""};
    await queue.drain(worker,testEnv);
    const check=db.prepare("SELECT health_auto_http_status AS status,health_last_auto_round AS round FROM sites WHERE id=?").get(row.id);
    if(check.status!==200 || check.round!==round || db.prepare("SELECT count(*) AS n FROM hk_jobs").get().n) throw Error("Queue failed");
    console.log("Probe and deduplication OK");
    return;
  }
  if(command==="probe") {
    if(process.env.ENABLE_PROBES!=="yes" || !env.GLOBALPING_TOKEN) throw Error("Production probes disabled or missing API key");
    await worker.scheduled({scheduledTime:Date.now(),cron:"*/5 * * * *"},env);
    await queue.drain(worker,env);
    return;
  }
  if(command!=="serve" || !process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD_PEPPER) throw Error("Missing service configuration");
  let analytics;
  let analyticsRetryAt = 0;
  function getAnalytics() {
    if (!analytics && Date.now() >= analyticsRetryAt) {
      analyticsRetryAt = Date.now() + 60_000;
      try { analytics = openAnalytics(dir, db); }
      catch (error) { console.error("Could not open GraceMap analytics", error.code ?? error.name); }
    }
    return analytics;
  }
  function excludeAdmin(ip) {
    try { getAnalytics()?.exclude(ip); }
    catch (error) { console.error("Could not exclude admin from GraceMap analytics", error.code ?? error.name); }
  }
  async function collectAnalytics(request) {
    const headers = { "Cache-Control": "no-store" };
    const empty = status => new Response(null, { status, headers });
    if (request.method !== "POST") return empty(405);
    if (request.headers.get("origin") !== origin ||
        (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin")) return empty(403);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return empty(415);
    if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return empty(204);
    const store = getAnalytics();
    if (!store) return empty(204);
    const ip = normalizeIp(request.headers.get("cf-connecting-ip"));
    try {
      if (store.exclusionUntil(ip)) return empty(204);
      const cookie = request.headers.get("cookie") ?? "";
      if (cookie.split(";").some(value => value.trimStart().startsWith(sessionCookieName + "="))) {
        const verified = await inRequest(request, env, async () => empty(await getSession() ? 204 : 401));
        if (verified.ok) { excludeAdmin(ip); return empty(204); }
      }
      store.accept(ip, request.headers.get("user-agent") ?? "", await readSmallJson(request, 8192));
    } catch (error) {
      return empty(error instanceof ApiError ? error.status : 204);
    }
    return empty(204);
  }
  createServer(async (req,res)=>{
    try {
      const url=new URL(req.url,origin);
      if(url.origin!==origin || !req.headers["cf-connecting-ip"]) {res.writeHead(400).end();return;}
      const write=!["GET","HEAD"].includes(req.method);
      if(write && req.headers.origin && req.headers.origin!==origin) {res.writeHead(403).end();return;}
      const headers=new Headers();
      for(const name of ["cf-connecting-ip","cookie","content-type","content-length","origin","accept","user-agent","sec-fetch-site","sec-gpc","dnt"]) {
        if(req.headers[name]) headers.set(name,req.headers[name]);
      }
      const request=new Request(url,{headers,method:req.method,...(write?{body:req,duplex:"half"}:{})});
      const path = url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname;
      const collect = path === "/api/analytics/collect";
      const crawlerRead = path === "/api/admin/analytics/crawlers";
      const analyticsRead = crawlerRead || path === "/api/admin/analytics" || path === "/api/admin/analytics/resources";
      const archive = (req.method === "GET" && (path === "/api/admin/backup" || path === "/api/admin/export")) ||
        (req.method === "POST" && path === "/api/admin/import" && env.AIFAMILY_READ_ONLY !== "1");
      const result = collect ? await collectAnalytics(request)
        : analyticsRead ? await inRequest(request, env, () => adminRoute(request, async () => {
          if (request.method !== "GET") throw new ApiError(405, "METHOD_NOT_ALLOWED", "不支持此操作");
          const store = getAnalytics();
          if (!store) throw new ApiError(503, "ANALYTICS_UNAVAILABLE", "暂时无法读取访问统计");
          const ip = normalizeIp(request.headers.get("cf-connecting-ip"));
          excludeAdmin(ip);
          if (crawlerRead) {
            const report = JSON.parse(await readFile(resolve(dir, "crawlers/report.json"), "utf8"));
            const domains = store.db.prepare("SELECT label, sum(value) AS count FROM metrics WHERE unit='d' AND scope='domain' AND metric='entrance' AND bucket BETWEEN ? AND ? GROUP BY label ORDER BY count DESC")
              .all(report.start, report.start + 6);
            const referrals = [], searchReferrals = [];
            for (const row of domains) {
              const [source] = classifySource(row.label);
              if (source === "AI 推荐") referrals.push(row);
              else if (["百度", "360 搜索", "搜狗", "神马", "头条搜索", "Google", "Bing", "其他搜索引擎"].includes(source))
                searchReferrals.push({ ...row, source });
            }
            return ok({ ...report, referrals, searchReferrals });
          }
          const data = analyticsReport(store, url.searchParams, ip, path.endsWith("/resources"));
          if (!data) throw new ApiError(400, "INVALID_RANGE", "请选择 90 天以内的有效日期范围");
          return ok(data);
        }))
        : archive
        ? await inRequest(request, env, () => adminRoute(request, () => archiveRequest(request, dir, db,
          { ApiError, ok, readSmallJson, exportData, importData, validateBackupPayload }), { mutate: write }))
        : await worker.fetch(request,env,{waitUntil:p=>p.catch(console.error)});
      if (archive || analyticsRead) result.headers.set("Cache-Control", "private, no-store");
      if (result.ok && ((req.method === "POST" && (path === "/api/admin/auth/login" || path === "/api/admin/auth/setup")) ||
          (req.method === "GET" && path === "/api/admin/dashboard"))) {
        excludeAdmin(normalizeIp(request.headers.get("cf-connecting-ip")));
      }
      if(write && url.pathname.startsWith("/api/admin/") && result.ok) schedulePublish();
      result.headers.forEach((v,k)=>{if(k!=="set-cookie") res.setHeader(k,v);});
      const cookies=result.headers.getSetCookie();
      if(cookies.length) res.setHeader("set-cookie",cookies);
      res.writeHead(result.status);
      if (archive && result.body && result.headers.get("Content-Type") === "application/zip") {
        await pipeline(Readable.fromWeb(result.body), res);
      } else res.end(req.method==="HEAD"?undefined:Buffer.from(await result.arrayBuffer()));
    } catch(e) {
      console.error(e.name,e.code);
      if(!res.headersSent) res.writeHead(500);
      res.end();
    }
  }).listen(Number(process.env.PORT||3091),"127.0.0.1");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
