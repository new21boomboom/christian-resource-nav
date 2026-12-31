import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { mainlandReport, readHistory } from "../vps/mainland-report.mjs";

test("report deduplicates sites and separates HTTP success, sample age and median speed", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("CREATE TABLE sites (id INTEGER PRIMARY KEY, url TEXT); INSERT INTO sites(id) VALUES (1),(2),(3),(4),(5)");
    db.exec(readFileSync("db/migrations/0191_mainland_history.sql", "utf8"));
    const day = 86400000, now = Date.now();
    const add = (id: number, days: number, ms: number | null, code = 200) =>
      db.prepare("INSERT INTO mainland_history VALUES (?,?,200,206,?,?,?,?)").run(id, now-days*day, code, ms, ms, ms);
    add(1,0,100); add(1,1,300); add(1,2,5000); add(1,4,50,403);
    add(1,8,1); add(1,31,5); add(2,0,2,302); add(3,3,101); add(4,1,null); add(5,1,10);
    const categories = [{ id: 1 }, { id: 2 }];
    const sites = new Map([1,2,3,4].map(id => [String(id), { id, slug: String(id), nameZh: "读经", categories, mainlandAccessStatus: "ACCESSIBLE" }]));
    const history = readHistory(db, now);
    expect(db.prepare("SELECT count(*) n FROM mainland_history").get()?.n).toBe(9);
    const { report } = mainlandReport(sites, categories, history, "zh-Hans", now);
    expect(report).toMatchObject({ totals: { total: 4, direct: 4 }, rounds: 8, successes: [8,8,6] });
    for (const group of report.groups) {
      expect(group.fastest).toMatchObject([{ slug: "1", median: 300, latest: 100, size: 3, rounds: 5, success: 4 }]);
    }
    expect(mainlandReport(sites, categories, new Map(), "en", now).report.since).toBeNull();
  } finally { db.close(); }
});
