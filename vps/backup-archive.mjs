import { execFile } from 'node:child_process';
import { createReadStream, createWriteStream } from 'node:fs';
import { chmod, copyFile, link, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { backup } from 'node:sqlite';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';

const limit = 128 * 1024 * 1024;
const jsonLimit = 4 * 1024 * 1024;
const run = promisify(execFile);
let busy = false;

const imageName = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,199}\.(?:png|jpe?g|webp|ico)$/i;
const staticFolders = ['site-images', 'site-logos'];

async function installFile(source, dest, mode) {
  const temp = dest + '.restore-' + process.pid + '.tmp';
  try {
    await copyFile(source, temp);
    await chmod(temp, mode);
    await rename(temp, dest);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    throw error;
  }
}

export async function archiveRequest(request, dir, db, { ApiError, ok, readSmallJson, exportData, importData, validateBackupPayload }) {
  const tooLarge = () => new ApiError(413, 'BACKUP_TOO_LARGE', '备份文件不能超过 128 MiB');
  if (busy) throw new ApiError(409, 'BACKUP_BUSY', '已有备份任务正在运行，请稍后再试');
  busy = true;
  let stage;
  let streaming = false;
  try {
    stage = await mkdtemp(resolve(dir, '.backup-stage-'));
    const zip = resolve(stage, 'backup.zip');
    const json = resolve(stage, 'backup.json');
    const uploads = resolve(dir, 'uploads');
    const web = resolve('web');
    const zipTool = (...args) => run('python3', [resolve('backup-archive.py'), ...args], { timeout: 30_000 });
    if (request.method === 'GET') {
      await writeFile(json, JSON.stringify(await exportData()), { mode: 0o600 });
      try { await zipTool('pack', zip, json, uploads, web); } catch (error) {
        if (error.stderr?.includes('ValueError:')) throw new ApiError(422, 'BACKUP_EXPORT_LIMIT', '数据或图片超出备份格式限制');
        throw error;
      }
      const size = (await stat(zip)).size;
      const stream = createReadStream(zip);
      stream.once('close', () => { busy = false; void rm(stage, { recursive: true, force: true }).catch(console.error); });
      streaming = true;
      return new Response(Readable.toWeb(stream), { headers: {
        'Content-Type': 'application/zip', 'Content-Length': String(size), 'Cache-Control': 'no-store',
        'Content-Disposition': 'attachment; filename="gracemap-backup-' + new Date().toISOString().slice(0, 10) + '.zip"',
      } });
    }

    const legacy = request.headers.get('Content-Type')?.split(';')[0] === 'application/json';
    let input;
    if (legacy) {
      input = await readSmallJson(request, jsonLimit);
    } else {
      if (!request.body) throw new ApiError(400, 'INVALID_BACKUP', '请选择 ZIP 备份文件');
      if (Number(request.headers.get('Content-Length')) > limit) throw tooLarge();
      let size = 0;
      await pipeline(Readable.fromWeb(request.body), new Transform({ transform(chunk, _, done) {
        size += chunk.length;
        done(size > limit ? tooLarge() : null, chunk);
      } }), createWriteStream(zip, { flags: 'wx', mode: 0o600 }));
      try {
        await zipTool('unpack', zip, stage);
        input = JSON.parse(await readFile(json, 'utf8'));
      } catch { throw new ApiError(400, 'INVALID_BACKUP', '备份包损坏、内容不符合要求或解压后超过 128 MiB'); }
    }
    const checked = validateBackupPayload(input);
    if (!checked.success || !checked.data.tables.categories.length) {
      throw new ApiError(400, 'INVALID_BACKUP', '备份数据格式不正确或缺少分类');
    }
    const snapshot = resolve(stage, 'rollback.sqlite');
    await backup(db, snapshot);
    await chmod(snapshot, 0o600);
    await rename(snapshot, resolve(dir, 'admin-restore-rollback.sqlite'));
    const added = [];
    const replaced = [];
    try {
      if (!legacy) {
        await mkdir(uploads, { recursive: true, mode: 0o700 });
        for (const name of await readdir(resolve(stage, 'uploads'))) {
          const source = resolve(stage, 'uploads', name);
          const dest = resolve(uploads, name);
          try { await link(source, dest); added.push(dest); } catch (error) {
            if (error.code !== 'EEXIST') throw error;
            if (!(await readFile(source)).equals(await readFile(dest))) {
              throw new ApiError(409, 'BACKUP_IMAGE_CONFLICT', '备份中的图片与现有同名图片不同：' + name);
            }
          }
        }
        for (const folder of staticFolders) {
          const sourceDir = resolve(stage, folder);
          const names = await readdir(sourceDir).catch(error => { if (error.code === 'ENOENT') return []; throw error; });
          if (!names.length) continue;
          const destDir = resolve(web, folder);
          await mkdir(destDir, { recursive: true, mode: 0o755 });
          const rollbackDir = resolve(stage, '.rollback', folder);
          await mkdir(rollbackDir, { recursive: true, mode: 0o700 });
          for (const name of names) {
            if (!imageName.test(name)) throw new ApiError(400, 'INVALID_BACKUP', '备份中的图片文件名不正确');
            const source = resolve(sourceDir, name);
            const dest = resolve(destDir, name);
            const previous = resolve(rollbackDir, name);
            let existed = false;
            let mode = 0o644;
            try {
              const info = await lstat(dest);
              if (!info.isFile()) throw new ApiError(409, 'BACKUP_IMAGE_CONFLICT', '备份中的图片与现有文件冲突：' + name);
              mode = info.mode & 0o777;
              await copyFile(dest, previous);
              existed = true;
            } catch (error) {
              if (error.code !== 'ENOENT') throw error;
            }
            await installFile(source, dest, mode);
            replaced.push({ dest, previous, existed, mode });
          }
        }
      }
      return ok(await importData(input));
    } catch (error) {
      await Promise.all(added.map(path => rm(path, { force: true }))).catch(console.error);
      for (const item of replaced.reverse()) {
        try {
          if (item.existed) await installFile(item.previous, item.dest, item.mode);
          else await rm(item.dest, { force: true });
        } catch (rollbackError) {
          console.error('BACKUP_IMAGE_ROLLBACK', rollbackError);
        }
      }
      throw error;
    }
  } finally {
    if (!streaming) {
      busy = false;
      if (stage) await rm(stage, { recursive: true, force: true }).catch(console.error);
    }
  }
}
