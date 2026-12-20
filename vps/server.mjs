import { createServer } from "node:http";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { openDb, jobQueue } from "./sqlite.mjs";
import worker from "../edge/worker";
import { publishCatalog, catalogPages } from "../edge/hourly-catalog";
import { probeWebsite } from "../src/lib/availability";

process.env.AIFAMILY_RUNTIME = "workers";
const dir = process.env.DATA_DIR || "/var/lib/gracemap";
const origin = process.env.PUBLIC_ORIGIN || "https://hk.gracemap.link";
const file = resolve(dir, "live.sqlite");
if (!existsSync(file)) throw Error("Database not provisioned");
const { db, DB } = openDb(file);
const pages = new Map(catalogPages.map(page => [page.key, page]));
const queue = jobQueue(db);
const env = {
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
    async put(key,html) {
      const page = pages.get(key);
      if(!page || !html.startsWith("<!doctype html>")) throw Error("Invalid snapshot");
      const dest = dir+"/pages"+(page.path==="/" ? "/index":page.path)+".html";
      await mkdir(dirname(dest),{recursive:true});
      const tmp=dest+"."+randomUUID()+".tmp";
      await writeFile(tmp,html,{mode:0o640});
      await rename(tmp,dest);
    },
  },
};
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
  if(command==="publish") {
    // Generate all locales at once using the same validated hourly templates.
    for(const page of catalogPages) {
      const tick=new Date();
      tick.setUTCMinutes(page.minute,0,0);
      await publishCatalog({scheduledTime:tick.getTime()}, {...env,VERSION:{id:"hk"}}, true);
    }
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
  createServer(async (req,res)=>{
    try {
      const url=new URL(req.url,origin);
      if(url.origin!==origin || !req.headers["cf-connecting-ip"]) {res.writeHead(400).end();return;}
      const write=!["GET","HEAD"].includes(req.method);
      if(write && req.headers.origin && req.headers.origin!==origin) {res.writeHead(403).end();return;}
      const headers=new Headers();
      for(const name of ["cf-connecting-ip","cookie","content-type","content-length","origin","accept","user-agent"]) {
        if(req.headers[name]) headers.set(name,req.headers[name]);
      }
      const request=new Request(url,{headers,method:req.method,...(write?{body:req,duplex:"half"}:{})});
      const result=await worker.fetch(request,env,{waitUntil:p=>p.catch(console.error)});
      result.headers.forEach((v,k)=>{if(k!=="set-cookie") res.setHeader(k,v);});
      const cookies=result.headers.getSetCookie();
      if(cookies.length) res.setHeader("set-cookie",cookies);
      res.writeHead(result.status);
      res.end(req.method==="HEAD"?undefined:Buffer.from(await result.arrayBuffer()));
    } catch(e) {
      console.error(e.name,e.code);
      if(!res.headersSent) res.writeHead(500);
      res.end();
    }
  }).listen(Number(process.env.PORT||3091),"127.0.0.1");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
