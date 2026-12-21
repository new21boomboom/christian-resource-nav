import { createHmac, randomBytes, scrypt, timingSafeEqual, webcrypto } from "node:crypto";
import { promisify } from "node:util";

const deriveScrypt = promisify(scrypt);
const edgeFormat = "pbkdf2-sha256-peppered-v1";
const edgeIterations = 10_000;
const saltBytes = 16;
const scryptBytes = 64;
const edgeBytes = 32;

function decode(value: string, size: number) {
  const bytes = Buffer.from(value, "base64url");
  return bytes.length === size && bytes.toString("base64url") === value ? bytes : null;
}

async function deriveEdgePassword(password: string, salt: Buffer, secret: string | undefined) {
  const pepper = secret && decode(secret, 32);
  if (!pepper) throw new Error("ADMIN_PASSWORD_PEPPER must be a 32-byte base64url secret");

  const input = createHmac("sha256", pepper).update(password, "utf8").digest();
  const material = await webcrypto.subtle.importKey("raw", new Uint8Array(input), "PBKDF2", false, ["deriveBits"]);
  const result = await webcrypto.subtle.deriveBits({
    name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(salt), iterations: edgeIterations,
  }, material, edgeBytes * 8);
  return Buffer.from(result);
}

export async function hashPassword(password: string, pepper?: string) {
  const salt = randomBytes(saltBytes);
  const algorithm = pepper === undefined ? "scrypt" : edgeFormat;
  const hash = pepper === undefined
    ? await deriveScrypt(password, salt, scryptBytes) as Buffer
    : await deriveEdgePassword(password, salt, pepper);
  return `${algorithm}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string, pepper?: string) {
  const [algorithm, saltValue, hashValue, extra] = stored.split("$");
  if (!saltValue || !hashValue || extra !== undefined || (algorithm !== "scrypt" && algorithm !== edgeFormat)) return false;
  const salt = decode(saltValue, saltBytes);
  const expected = decode(hashValue, algorithm === "scrypt" ? scryptBytes : edgeBytes);
  if (!salt || !expected) return false;

  const actual = algorithm === "scrypt"
    ? await deriveScrypt(password, salt, scryptBytes) as Buffer
    : await deriveEdgePassword(password, salt, pepper);
  return timingSafeEqual(expected, actual);
}
