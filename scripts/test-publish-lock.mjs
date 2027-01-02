import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withPublishLock } from "../vps/publish-lock.mjs";

if (process.send) {
  await withPublishLock(process.argv[2], async () => {
    process.send("locked");
    await once(process, "message");
  });
  process.disconnect();
} else {
  const dir = await mkdtemp(join(tmpdir(), "gm-lock-"));
  const children = [];
  function start() {
    const child = fork(new URL(import.meta.url), [dir]);
    children.push(child);
    return { child, locked: once(child, "message", { signal: AbortSignal.timeout(10000) }), exit: once(child, "exit") };
  }
  try {
    for (const crash of [false, true]) {
      const first = start();
      await first.locked;
      const second = start();
      const early = await Promise.race([second.locked, new Promise(resolve => setTimeout(resolve, 400))]);
      assert.equal(early, undefined);
      if (crash) first.child.kill("SIGKILL");
      else first.child.send("release");
      await first.exit;
      assert.equal((await second.locked)[0], "locked");
      second.child.send("release");
      assert.equal((await second.exit)[0], 0);
    }
    console.log("Publish serialization and crash recovery OK");
  } finally {
    for (const child of children) if (child.exitCode === null && !child.signalCode) child.kill();
    await rm(dir, { recursive: true, force: true });
  }
}
