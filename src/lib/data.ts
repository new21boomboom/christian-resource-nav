import { usesRequestBindings } from "@/lib/runtime-mode";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb, transaction } from "@/lib/db";

export type SqlValue = string | number | null;
export type SqlRow = Record<string, unknown>;
export type Statement = { sql: string; values: SqlValue[] };

interface D1Statement {
  bind(...values: SqlValue[]): D1Statement;
  all<T>(): Promise<{ results: T[] }>;
}

interface D1Result {
  results: SqlRow[];
  meta: { changes: number; last_row_id: number };
}

export interface CatalogD1 {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<D1Result[]>;
}

export function workerEnv() {
  if (!usesRequestBindings()) return null;
  return getCloudflareContext().env as CloudflareEnv & { DB: CatalogD1 };
}

export function sql(text: string, ...values: SqlValue[]): Statement {
  return { sql: text, values };
}

export async function all<T = SqlRow>(query: Statement): Promise<T[]> {
  const env = workerEnv();
  if (env) return (await env.DB.prepare(query.sql).bind(...query.values).all<T>()).results;
  return getDb().prepare(query.sql).all(...query.values) as T[];
}

export async function one<T = SqlRow>(query: Statement): Promise<T | undefined> {
  return (await all<T>(query))[0];
}

export async function batch(queries: Statement[]): Promise<D1Result[]> {
  if (!queries.length) return [];
  const env = workerEnv();
  if (env) return env.DB.batch(queries.map((query) => env.DB.prepare(query.sql).bind(...query.values)));
  return transaction(() => queries.map((query) => {
    const statement = getDb().prepare(query.sql);
    if (statement.columns().length) {
      return { results: statement.all(...query.values), meta: { changes: 0, last_row_id: 0 } };
    }
    const result = statement.run(...query.values);
    return { results: [], meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) } };
  }));
}
