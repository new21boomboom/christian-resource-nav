import { spawnSync } from "node:child_process";
import { existsSync, realpathSync, rmSync } from "node:fs";
import path from "node:path";

const result = spawnSync(process.execPath, ["node_modules/@opennextjs/cloudflare/dist/cli/index.js", "build", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, AIFAMILY_RUNTIME: "workers" },
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

// Next's file tracing may follow local filesystem calls. Keep machine data and
// env files outside the deployable artifact, even if a runtime shim is missed.
const workspace = realpathSync(process.cwd());
for (const directory of [".open-next/server-functions/default", ".next/standalone"]) {
  const output = path.resolve(workspace, directory);
  if (!existsSync(output)) continue;
  for (const name of ["data", "backups", "db", ".env", ".env.production"]) {
    const candidate = path.join(output, name);
    if (!existsSync(candidate)) continue;
    const relative = path.relative(workspace, realpathSync(candidate));
    if (relative.startsWith("..") || path.isAbsolute(relative) || !relative.startsWith(`${path.normalize(directory)}${path.sep}`)) {
      throw new Error(`Unexpected path in Workers output: ${candidate}`);
    }
    rmSync(candidate, { recursive: true });
  }
}
