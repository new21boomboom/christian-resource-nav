import { filmHints, filmQuery, relatedTerms } from "../src/lib/search-synonyms";
import { listSiteCards } from "../src/lib/repositories/catalog";
import { parseSiteListParams } from "../src/lib/site-list-params";
import { ApiError, ok, readSmallJson } from "../src/lib/api";
import { normalizeIp } from "./analytics.mjs";
import { bibleIntent } from "./search-bible.mjs";
import { normalizeSearch } from "./search-model.mjs";

// Only specific intents bypass inference. Broad topics remain fallback hints.
const intents = [
  [/^《?第3次牧养革命》?$/, ["电子书", "书籍", "出版社", "牧养", "教会建设", "pastoral"]],
  [/婚姻.{0,4}(问题|問題|危机|危機|辅导)/, ["婚姻", "家庭", "辅导", "婚姻輔導", "marriage"]],
  [/(学|入门|入門).{0,4}希伯[来來]|希伯[来來].{0,4}(学|入门|入門)/, ["希伯来", "希伯來", "圣经原文", "原文", "hebrew"]],
  [/带领.{0,3}小组|小组.{0,3}(查经|材料)/, ["小组查经", "小組查經", "小组", "门徒训练", "small group"]],
  [/(孩子|儿童).{0,6}(圣经|故事|主日学)/, ["儿童圣经", "儿童", "兒童", "主日学", "动画", "children"]],
  [/属灵书|屬灵书|基督教书籍/, ["电子书", "书籍", "出版社", "books"]],
  [/每天读.{0,4}圣经|每日.{0,3}(读经|灵修)/, ["读经计划", "每日", "灵修", "靈修", "devotional"]],
  [/英文讲道/, ["英文讲道", "sermons", "preaching"]],
  [/主日.{0,4}敬拜/, ["敬拜", "诗歌", "歌谱", "伴奏", "worship"]],
];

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
    const detail = (site.searchDetail ?? "").replace(/https?:\/\/[^\s)]+/g, "").toLowerCase();
    const labels = [...(site.categories ?? []), ...(site.tags ?? [])].map(x => x.name.toLowerCase());
    const score = terms.reduce((n, term, i) => n + (name.includes(term) ? 2 : text.includes(term) ? 1 : labels.includes(term) ? 0.6 : detail.includes(term) ? 0.35 : 0) * (1 + 4 / (i + 1)), 0);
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
    const normalized = normalizeSearch(query);
    const bible = bibleIntent(query);
    const film = !bible && filmQuery.test(normalized);
    const intent = bible ?? (film ? filmHints : intents.find(([pattern]) => pattern.test(normalized))?.[1]);
    const expand = () => ai && model.ready()
      ? model.expand(query, () => ++limit.ai <= 3) : null;
    const early = intent ? null : expand();
    const sites = [];
    // Load only current public, filtered cards, in parallel with a cold model request.
    for (let page = 1; ; page++) {
      const result = await list({ ...filter, query: undefined, searchContext: true, page, pageSize: 100 });
      sites.push(...result.items);
      if (page >= result.totalPages || !result.items.length) break;
    }
    // Detailed text and extra tags are for scoring only, not the public response.
    const respond = (matches, ai) => ok({
      sites: matches.map(({ searchDetail, ...card }) => ({ ...card, tags: card.tags?.slice(0, 4) })),
      available: model.ready(), ai,
    });
    // Rank the requested use first. Never send 罗马书 to the generic 书 (books) rule.
    let local = rank(sites, query, intent, Boolean(bible || film));
    if (bible && !local.length) local = rank(sites, query, ["在线圣经", "查经", "圣经", "聖經", "bible"], true);
    if (intent && local.length) return respond(local, false);
    const inference = intent ? expand() : early;
    let timer;
    let terms;
    try {
      // If local matches exist, return them after 3s; late results still warm the cache.
      terms = inference && local.length ? await Promise.race([
        inference, new Promise(resolve => { timer = setTimeout(() => resolve(null), 3000); }),
      ]) : await inference;
    } finally { clearTimeout(timer); }
    if (terms?.length) {
      const direct = rank(sites, query, terms, true);
      if (direct.length) return respond(direct, true);
      const expanded = rank(sites, query, relatedTerms(terms), true);
      if (expanded.length) return respond(expanded, true);
    }
    if (!local.length && !bible) local = rank(sites, query, relatedTerms([query]), true);
    return respond(local, false);
  };
}
