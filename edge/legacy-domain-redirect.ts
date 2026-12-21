import { publicOrigin } from "../src/lib/public-origin";

export default {
  fetch(request: Request): Response {
    const url = new URL(request.url);
    const read = request.method === "GET" || request.method === "HEAD";
    if (read && url.hostname === "aifamily.sbs" && url.pathname === "/robots.txt") {
      // Keep old URLs crawlable so search engines can discover their redirects.
      const robots = `User-agent: *\nAllow: /\n\nSitemap: ${publicOrigin}/sitemap.xml\n`;
      return new Response(request.method === "HEAD" ? null : robots, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    const target = `${publicOrigin}${url.pathname}${url.search}`;
    return Response.redirect(target, read ? 301 : 308);
  },
};
