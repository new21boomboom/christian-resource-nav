import { createServer } from "node:http";
import { parseArgs } from "node:util";
import ipaddr from "ipaddr.js";

const { values } = parseArgs({
  options: {
    dev: { type: "boolean", default: false },
    hostname: { type: "string", short: "H", default: "127.0.0.1" },
    port: { type: "string", short: "p", default: process.env.PORT ?? "3000" },
    "cloudflare-hostname": { type: "string" },
  },
});
const port = Number(values.port);
const cloudflareHostname = values["cloudflare-hostname"]?.toLowerCase();
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
// The Tunnel needs a dedicated loopback listener distinct from the LAN listener.
if (cloudflareHostname && (values.dev || !ipaddr.IPv4.isValid(values.hostname) || ["127.0.0.1", "0.0.0.0"].includes(values.hostname))) {
  throw new Error("Cloudflare mode requires a separate private IPv4 bind address");
}

process.env.NODE_ENV ??= values.dev ? "development" : "production";
const { default: next } = await import("next");
const app = next({ dev: values.dev, hostname: values.hostname, port });
const handle = app.getRequestHandler();
await app.prepare();

function normalizedIp(value) {
  if (typeof value !== "string" || !ipaddr.isValid(value)) return undefined;
  return ipaddr.process(value).toString().split("%")[0];
}

function listener(host, cloudflare = false) {
  const server = createServer((request, response) => {
    const { headers } = request;
    const tunnel = cloudflare && headers.host?.toLowerCase() === cloudflareHostname;
    const peer = normalizedIp(request.socket.remoteAddress);
    const visitor = tunnel && peer === "127.0.0.1" ? normalizedIp(headers["cf-connecting-ip"]) : cloudflare ? undefined : peer;
    delete headers["x-aifamily-visitor-ip"];
    delete headers["cf-connecting-ip"];
    delete headers["cf-connecting-ipv6"];
    delete headers["x-real-ip"];
    delete headers.forwarded;
    delete headers["x-forwarded-for"];
    delete headers["x-forwarded-host"];
    delete headers["x-forwarded-proto"];
    delete headers["x-forwarded-port"];
    if (visitor) {
      headers["x-aifamily-visitor-ip"] = visitor;
      headers["x-forwarded-for"] = visitor;
    }
    if (headers.host) headers["x-forwarded-host"] = headers.host;
    headers["x-forwarded-proto"] = tunnel ? "https" : "http";
    void handle(request, response).catch((error) => {
      console.error(error);
      if (!response.headersSent) response.statusCode = 500;
      response.end();
    });
  });
  const upgrade = values.dev ? app.getUpgradeHandler() : undefined;
  if (upgrade) server.on("upgrade", upgrade);
  server.listen(port, host, () => console.log(`AiFamily listening on ${host}:${port}`));
}

listener(values.hostname);
if (cloudflareHostname) listener("127.0.0.1", true);
