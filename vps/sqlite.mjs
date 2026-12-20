import { DatabaseSync } from "node:sqlite";

export function openDb(file) {
  const db = new DatabaseSync(file, { readOnly: false, enableDoubleQuotedStringLiterals: false });
  db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
  db.prepare("SELECT id FROM sites LIMIT 1").get();
  function batch(items) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const out = items.map(({text, args}) => {
        const stmt = db.prepare(text);
        if (!stmt.columns().length) {
          const meta = stmt.run(...args);
          return { results: [], meta: { changes: meta.changes, last_row_id: meta.lastInsertRowid } };
        }
        const results = stmt.all(...args);
        return { results, meta: { changes: /^\s*(insert|update|delete)/i.test(text) ? results.length : 0, last_row_id: 0 } };
      });
      db.exec("COMMIT");
      return out;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  function prepare(text,args=[]) {
    return { text, args, bind: (...values) => prepare(text,values),
      all: async () => ({results: db.prepare(text).all(...args)}) };
  }
  return { db, DB: { prepare, batch: async items => batch(items) } };
}

export function jobQueue(db) {
  db.exec("CREATE TABLE IF NOT EXISTS hk_jobs (id TEXT PRIMARY KEY, payload TEXT NOT NULL, due INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0)");
  return {
    async sendBatch(messages) {
      const add = db.prepare("INSERT OR IGNORE INTO hk_jobs(id,payload,due) VALUES (?,?,?)");
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const {body} of messages) add.run([body.kind,body.siteId,body.round].join(":"), JSON.stringify(body), Date.now());
        db.exec("COMMIT");
      } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
    async drain(worker, env) {
      for (let i=0; i<10; i++) {
        const now = Date.now();
        const row = db.prepare("UPDATE hk_jobs SET attempts=attempts+1,due=? WHERE id=(SELECT id FROM hk_jobs WHERE due<=? ORDER BY due LIMIT 1) RETURNING *").get(now+120000,now);
        if (!row) break;
        const ack = () => db.prepare("DELETE FROM hk_jobs WHERE id=?").run(row.id);
        const retry = ({delaySeconds}) => row.attempts >= 3 ? ack() :
          db.prepare("UPDATE hk_jobs SET due=? WHERE id=?").run(Date.now()+delaySeconds*1000,row.id);
        await worker.queue({messages:[{body:JSON.parse(row.payload),ack,retry}]},env);
      }
    },
  };
}
