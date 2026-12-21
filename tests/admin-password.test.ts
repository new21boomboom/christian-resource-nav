import { scryptSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/admin-password";

const password = "aifamily-test-password";
const pepper = Buffer.alloc(32, 1).toString("base64url");
const differentPepper = Buffer.alloc(32, 2).toString("base64url");

async function verifyExistingPassword() {
  const salt = Buffer.alloc(16, 3);
  const hash = scryptSync(password, salt, 64).toString("base64url");
  const stored = `scrypt$${salt.toString("base64url")}$${hash}`;
  expect(await verifyPassword(password, stored, pepper)).toBe(true);
  expect(await verifyPassword("incorrect password", stored, pepper)).toBe(false);
}

describe("administrator password hashes", () => {
  it("keeps existing scrypt credentials valid", verifyExistingPassword);

  it("keeps scrypt as the default when no password secret is configured", async () => {
    const stored = await hashPassword(password);
    expect(stored).toMatch(/^scrypt\$/);
    expect(await verifyPassword(password, stored)).toBe(true);
  });

  it("verifies the Workers hash only with its password and independent secret", async () => {
    const stored = await hashPassword(password, pepper);
    expect(stored).toMatch(/^pbkdf2-sha256-peppered-v1\$/);
    expect(await hashPassword(password, pepper)).not.toBe(stored);
    expect(await verifyPassword(password, stored, pepper)).toBe(true);
    expect(await verifyPassword("incorrect password", stored, pepper)).toBe(false);
    expect(await verifyPassword(password, stored, differentPepper)).toBe(false);
    await expect(verifyPassword(password, stored)).rejects.toThrow("ADMIN_PASSWORD_PEPPER");
  });

  it("rejects invalid encodings and unavailable secrets", async () => {
    await expect(hashPassword(password, "too short")).rejects.toThrow("ADMIN_PASSWORD_PEPPER");
    expect(await verifyPassword(password, "scrypt$$abc")).toBe(false);
    const stored = await hashPassword(password, pepper);
    expect(await verifyPassword(password, `${stored}$`, pepper)).toBe(false);
  });
});
