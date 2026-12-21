import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import { randomUUID } from "node:crypto";
import { chmod, writeFile, rename, rm } from "node:fs/promises";

export function compress(content, quality) {
  return {
    ".gz": gzipSync(content, { level: 9 }),
    ".br": brotliCompressSync(content, { params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
      [constants.BROTLI_PARAM_QUALITY]: quality,
    } }),
  };
}

// Single writer: systemd serializes gracemap-publish.service. Never serve an
// older encoding after the identity file changes, even after an interrupted job.
export async function publishHtml(dest, html) {
  const temp = dest + "." + randomUUID() + ".tmp";
  const variants = { "": html, ...compress(html, 8) };
  const suffixes = Object.keys(variants);
  try {
    for (const suffix of suffixes) {
      // systemd's UMask=0027 strips nginx's read bit at creation. Set it
      // explicitly on each completed public variant before atomic rename.
      await writeFile(temp + suffix, variants[suffix], { flag: "wx", mode: 0o600 });
      await chmod(temp + suffix, 0o644);
    }
    for (const suffix of suffixes.slice(1)) await rm(dest + suffix, { force: true });
    for (const suffix of suffixes) await rename(temp + suffix, dest + suffix);
  } finally {
    for (const suffix of suffixes) await rm(temp + suffix, { force: true });
  }
}
