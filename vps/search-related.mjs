import { listSiteCards } from "../src/lib/repositories/catalog";
import { parseSiteListParams } from "../src/lib/site-list-params";
import { ApiError, ok, readSmallJson } from "../src/lib/api";
import { normalizeIp } from "./analytics.mjs";

const topics = [
  [/書|书|讀物|读物|《.+》|books?|publishing/i, ["电子书", "電子書", "书籍", "書籍", "出版社", "books", "publisher"]],
  [/牧養|牧养|牧職|牧职|pastoral|shepherd/i, ["牧养", "牧養", "pastoral", "教会建设", "教會建設", "电子书", "電子書", "书籍", "書籍", "books"]],
  [/讚美|赞美|詩歌|诗歌|敬拜|worship|hymn/i, ["诗歌", "詩歌", "敬拜", "worship", "hymn"]],
  [/聖經|圣经|查經|查经|bible/i, ["查经", "查經", "圣经", "聖經", "bible"]],
  [/講道|讲道|證道|证道|sermon/i, ["讲道", "講道", "证道", "證道", "sermon"]],
  [/兒童|儿童|孩子|親子|亲子|children/i, ["儿童", "兒童", "主日学", "主日學", "children"]],
  [/課程|课程|神學|神学|theology|course/i, ["神学", "神學", "课程", "課程", "theology", "course"]],
];

export function rank(sites, query, expanded, modelOnly = false) {
  const local = topics.filter(([pattern]) => pattern.test(query)).flatMap(([, terms]) => terms);
  const fragments = query.match(/[a-zA-Z]{4,}|[\u3400-\u9fff]{2,}/g) ?? [];
  const terms = [...new Set([...(expanded || []), ...(modelOnly ? [] : [...local, ...fragments])].map(x => x.toLowerCase()))];
  const ranked = sites.map(site => {
    const name = [site.nameZh, site.nameOriginal, site.displayName].filter(Boolean).join(" ").toLowerCase();
    const text = site.shortDescription.toLowerCase();
    const score = terms.reduce((n, term, i) => n + (name.includes(term) ? 2 : text.includes(term) ? 1 : 0) * (1 + 4 / (i + 1)), 0);
    return { site, score };
  }).filter(x => x.score > 0).sort((a,b) => b.score - a.score).map(x => x.site);
  // For pastoral topics include a book catalog alongside training and journal sites.
  const book = !modelOnly && /牧[養养]|pastoral/i.test(query) && ranked.find(site =>
    /电子书|電子書|bookstore|ebooks/i.test([site.nameZh, site.displayName, site.shortDescription].join(" ")));
  if (book && !ranked.slice(0, 4).includes(book)) ranked.splice(2, 0, book);
  return ranked.slice(0, 4);
}

export function relatedSearch(model, origin, list = listSiteCards) {
  const rates = new Map();
  return async request => {
    if (request.method !== "POST" || request.headers.get("origin") !== origin ||
        !request.headers.get("content-type")?.startsWith("application/json")) {
      throw new ApiError(403, "SEARCH_ORIGIN", "请在本站发起搜索");
    }
    const input = await readSmallJson(request, 4096);
    if (typeof input?.params !== "string") throw new ApiError(400, "SEARCH_QUERY", "请提供关键词");
    const options = parseSiteListParams(new URLSearchParams(input.params));
    const query = options.query?.trim();
    if (!query || query.length > 100 || options.tagIds.length > 40) throw new ApiError(400, "SEARCH_QUERY", "请缩短搜索词");
    const ai = input.ai === true;
    const ip = normalizeIp(request.headers.get("x-real-ip"));
    const now = Date.now();
    const bucket = rates.get(ip);
    const limit = bucket?.until > now ? bucket : { until: now + 60000, total: 0, ai: 0 };
    if (++limit.total > 20) throw new ApiError(429, "RATE_LIMIT", "请稍后再试");
    if (rates.size >= 2048) rates.delete(rates.keys().next().value);
    rates.set(ip, limit);
    const filter = { ...options, page: 1, pageSize: 1 };
    if ((await list(filter)).total) return ok({ sites: [], available: false });
    const terms = ai && model.ready() && ++limit.ai <= 3 ? await model.expand(query) : null;
    const sites = [];
    // Re-read visible cards with all filters after inference; never serve cached website data.
    for (let page = 1; ; page++) {
      const result = await list({ ...filter, query: undefined, page, pageSize: 100 });
      sites.push(...result.items);
      if (page >= result.totalPages || !result.items.length) break;
    }
    const matched = terms?.length && rank(sites, query, terms, true).length > 0;
    return ok({ sites: rank(sites, query, terms), available: model.ready(), ai: Boolean(matched) });
  };
}
