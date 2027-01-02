import { mkdir } from "node:fs/promises";
import { build } from "esbuild";
import { resolve } from "node:path";

await mkdir("data/hk", { recursive: true });
const result = await build({
  metafile: true,
  entryPoints: ["vps/server.mjs"], bundle: true, platform: "node", target: "node24",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "data/hk/server.cjs", format: "cjs", alias: {
    "@/lib/probe-transport": resolve("src/lib/availability.ts"),
    "@/lib/db": resolve("src/lib/db.worker.ts"),
    "server-only": resolve("edge/server-only.ts"),
    "next/link": resolve("edge/link.tsx"),
    "next/image": resolve("edge/image.tsx"),
    "next/dynamic": resolve("edge/dynamic.tsx"),
    ...Object.fromEntries(["next/server","next/navigation","next/headers","@opennextjs/cloudflare"].map(k=>[k,resolve("edge/runtime.ts")])),
    "@": resolve("src"),
  },
});

for (const input of Object.keys(result.metafile.inputs)) {
  if (/^(edge\/(worker|hourly-catalog)|src\/lib\/probe-transport)\.ts$|node_modules\/@(cloudflare|opennextjs)\//.test(input)) {
    throw Error("Unexpected edge dependency in VPS bundle: " + input);
  }
}
