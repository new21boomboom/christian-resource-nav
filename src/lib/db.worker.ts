// The Workers build resolves the local SQLite module to this file. Any missed
// SQLite dependency fails visibly instead of creating a transient database.
import type { DatabaseSync } from "node:sqlite";

export function getDb(): DatabaseSync {
  throw new Error("Local SQLite is unavailable in the Workers build");
}

export function transaction<T>(_operation: () => T): T {
  throw new Error("Use a D1 batch for atomic Workers writes");
}
