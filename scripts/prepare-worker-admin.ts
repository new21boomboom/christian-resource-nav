import { closeSync, openSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { backup, DatabaseSync } from "node:sqlite";
import { Writable } from "node:stream";
import { hashPassword, verifyPassword } from "../src/lib/admin-password";

async function readPassword() {
  if (!process.stdin.isTTY) throw new Error("请在交互式终端中运行，密码输入不会显示。");
  const hidden = new Writable({ write(_chunk, _encoding, complete) { complete(); } });
  const prompt = createInterface({ input: process.stdin, output: hidden, terminal: true });
  const controller = new AbortController();
  prompt.on("SIGINT", () => controller.abort());
  process.stderr.write("请输入现有管理员密码：");
  try {
    return await prompt.question("", { signal: controller.signal });
  } finally {
    prompt.close();
    process.stderr.write("\n");
  }
}

async function prepareSnapshot() {
  const [sourceArgument, targetArgument, extra] = process.argv.slice(2);
  const pepper = process.env.ADMIN_PASSWORD_PEPPER;
  if (!sourceArgument || !targetArgument || extra) {
    throw new Error("用法：npm run db:prepare-worker-admin -- <源数据库> <新的迁移副本>");
  }
  if (!pepper) throw new Error("请先配置与测试 Worker 一致的 ADMIN_PASSWORD_PEPPER。");
  const sourcePath = resolve(sourceArgument);
  const targetPath = resolve(targetArgument);
  const source = new DatabaseSync(sourcePath, { readOnly: true });
  try {
    const admins = source.prepare("SELECT id, password_hash FROM admins LIMIT 2").all() as Array<{
      id: number;
      password_hash: string;
    }>;
    if (admins.length !== 1) throw new Error("源数据库必须恰好有一个管理员。");
    const [admin] = admins;
    const password = await readPassword();
    if (!(await verifyPassword(password, admin.password_hash, pepper))) throw new Error("管理员密码不正确。");
    const replacement = await hashPassword(password, pepper);
    closeSync(openSync(targetPath, "wx", 0o600));
    try {
      await backup(source, targetPath);
      const target = new DatabaseSync(targetPath);
      try {
        const result = target.prepare(`
          UPDATE admins SET password_hash = ? WHERE id = ? AND password_hash = ?
          AND (SELECT COUNT(*) FROM admins) = 1
        `).run(replacement, admin.id, admin.password_hash);
        if (result.changes !== 1) throw new Error("备份时管理员数据有变化，请重新运行。");
      } finally {
        target.close();
      }
    } catch (error) {
      unlinkSync(targetPath);
      throw error;
    }
    console.log(`已创建 Workers 迁移副本 ${targetPath}`);
  } finally {
    source.close();
  }
}

prepareSnapshot().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "创建迁移副本失败。");
  process.exitCode = 1;
});
