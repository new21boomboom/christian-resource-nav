import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";

// Publishing runs in dedicated CLI processes. Wait here, never on live.sqlite
// or the HTTP event loop. The OS releases the file lock even after SIGKILL.
export async function withPublishLock(dir, action) {
  const lock = new DatabaseSync(resolve(dir, "publish-lock.sqlite"));
  try {
    lock.exec("PRAGMA busy_timeout=120000; BEGIN EXCLUSIVE");
    return await action();
  } finally {
    lock.close();
  }
}
