import { describe, expect, it } from "vitest";
import { assertSafeExternalUrl } from "@/lib/availability";

describe("访问检测地址保护", () => {
  it("拒绝私有 IPv4 地址", async () => {
    await expect(assertSafeExternalUrl("http://127.0.0.1:3000")).rejects.toMatchObject({ code: "PRIVATE_ADDRESS" });
    await expect(assertSafeExternalUrl("http://192.168.1.20")).rejects.toMatchObject({ code: "PRIVATE_ADDRESS" });
  });

  it("拒绝不支持的协议", async () => {
    await expect(assertSafeExternalUrl("file:///etc/passwd")).rejects.toMatchObject({ code: "UNSUPPORTED_PROTOCOL" });
  });
});
