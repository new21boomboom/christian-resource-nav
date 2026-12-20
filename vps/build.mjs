import { mkdir } from "node:fs/promises";
import { build } from "esbuild";
import { resolve } from "node:path";

await mkdir("data/hk", { recursive: true });
await build({
  entryPoints: ["vps/server.mjs"], bundle: true, platform: "node", target: "node24",
  outfile: "data/hk/server.cjs", format: "cjs", alias: {
    "@/lib/db": resolve("src/lib/db.worker.ts"),
    "server-only": resolve("edge/server-only.ts"),
    ...Object.fromEntries(["next/server","next/navigation","next/headers","@opennextjs/cloudflare"].map(k=>[k,resolve("edge/runtime.ts")])),
    "@": resolve("src"),
  },
});
