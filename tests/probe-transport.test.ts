import { EventEmitter } from "node:events";
import { afterEach, describe, expect, it, vi } from "vitest";
import { probeWebsite } from "@/lib/availability";

const network = vi.hoisted(() => ({ lookup: vi.fn(), request: vi.fn() }));
vi.mock("node:dns/promises", () => ({ lookup: network.lookup }));
vi.mock("node:https", () => ({ request: network.request }));

afterEach(() => { vi.restoreAllMocks(); network.lookup.mockReset(); network.request.mockReset(); });

function mockResponse(statusCode: number, location?: string) {
  const response = { statusCode, headers: { location }, destroy: vi.fn() };
  network.request.mockImplementationOnce((_url, _options, respond) => {
    const request = new EventEmitter();
    return Object.assign(request, { end: () => respond(response) });
  });
}

describe("探测网络边界", () => {
  it("拒绝连接私有重定向目标并保留已收到的响应", async () => {
    network.lookup.mockResolvedValueOnce([{ address: "93.184.216.34", family: 4 }]);
    network.lookup.mockResolvedValueOnce([{ address: "192.168.1.20", family: 4 }]);
    mockResponse(302, "https://redirect.example/");
    expect(await probeWebsite("https://origin.example/")).toMatchObject({ httpStatus: 302, finalUrl: "https://origin.example/", errorMessage: null });
    expect(network.request).toHaveBeenCalledTimes(1);
  });

  it("HEAD 被拒绝时用受限 GET", async () => {
    network.lookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);
    mockResponse(405);
    mockResponse(206);
    expect(await probeWebsite("https://origin.example/")).toMatchObject({ httpStatus: 206, errorMessage: null });
    expect(network.request.mock.calls[0][1]).toMatchObject({ method: "HEAD" });
    expect(network.request.mock.calls[1][1]).toMatchObject({ method: "GET", headers: { Range: "bytes=0-2047" } });
  });

  it("GET 回退失败时保留 HEAD 的人机验证响应", async () => {
    network.lookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);
    mockResponse(403);
    network.request.mockImplementationOnce(() => {
      const request = new EventEmitter();
      return Object.assign(request, { end: () => request.emit("error", new Error("connection closed")) });
    });
    expect(await probeWebsite("https://origin.example/")).toMatchObject({ httpStatus: 403, errorMessage: null });
    expect(network.request).toHaveBeenCalledTimes(2);
  });

  it("DNS 超时也返回失败结果", async () => {
    const timeout = new DOMException("test timeout", "TimeoutError");
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort(timeout));
    network.lookup.mockImplementation(() => new Promise(() => {}));
    expect(await probeWebsite("https://origin.example/")).toMatchObject({ httpStatus: null, errorMessage: "网络探测超时" });
    expect(network.request).not.toHaveBeenCalled();
  });
});
