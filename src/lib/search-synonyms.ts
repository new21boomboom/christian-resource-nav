/** Only expand whole terms. Never replace fragments inside names such as 教会史. */
const groups = [
  ["电台", "電台", "電臺", "广播", "廣播", "广播电台", "廣播電台", "廣播電臺", "radio", "fm"],
  ["诗歌", "詩歌", "赞美诗", "讚美詩", "圣诗", "聖詩", "hymn"],
  ["歌谱", "歌譜", "乐谱", "樂譜", "曲谱", "曲譜"],
  ["讲道", "講道", "证道", "證道", "讲章", "講章", "sermon"],
  ["查经", "查經", "研经", "研經", "圣经研读", "聖經研讀", "bible study"],
  ["灵修", "靈修", "devotional"],
  ["神学院", "神學院", "神学研究院", "神學研究院", "seminary"],
  ["神学课程", "神學課程", "神学培训", "神學培訓"],
  ["主日学", "主日學", "主日学校", "主日學校", "sunday school"],
  ["儿童", "兒童", "少儿", "少兒", "children"],
  ["青少年", "青少契", "youth"],
  ["宣教", "差传", "差傳"],
  ["教会", "教會", "church"],
  ["祷告", "禱告", "祈祷", "祈禱", "prayer"],
  ["见证", "見證", "testimony"],
  ["有声圣经", "有聲聖經", "听圣经", "聽聖經", "圣经朗读", "聖經朗讀", "audio bible"],
  ["圣经地图", "聖經地圖", "圣经地理", "聖經地理"],
  ["注释", "註釋", "注解", "註解", "commentary"],
  ["释经", "釋經", "解经", "解經"],
  ["辞典", "辭典", "词典", "詞典", "dictionary"],
  ["电子书", "電子書", "ebook", "e-book"],
  ["电影", "電影", "movie", "movies", "film", "films"],
  ["影视", "影視"],
  ["纪录片", "紀錄片", "記錄片", "记录片", "documentary"],
  ["动画", "動畫", "卡通", "animation"],
  ["视频", "視頻", "影片", "video"],
  ["杂志", "雜誌", "期刊", "magazine"],
  ["新闻", "新聞", "news"],
  ["护教", "護教", "apologetics"],
  ["软件", "軟件", "軟體", "应用程序", "應用程式", "app"],
  ["免费", "免費", "free"],
  ["福音", "gospel"],
  ["中文", "华语", "華語", "chinese"],
  ["英文", "英语", "英語", "english"],
];
const aliases = new Map<string, string[]>();
for (const group of groups) for (const word of group) aliases.set(word, group);

export function searchTerms(query: string) {
  const tokens = query.trim().toLowerCase().split(/\s+/);
  const words: string[] = [];
  for (let i = 0; i < tokens.length && words.length < 8; i++) {
    const word = tokens[i].slice(0, 80);
    const pair = word + " " + tokens[i + 1];
    if (aliases.has(pair)) {
      words.push(pair);
      i++;
      continue;
    }
    const compound = !aliases.has(word) && /^(基督教|儿童|兒童|少儿|少兒|免费|免費|中文|英文|福音)(.+)$/.exec(word);
    if (compound && aliases.has(compound[2])) words.push(compound[1], compound[2]);
    else words.push(word);
  }
  return [...new Set(words)].map(word => [word, ...(aliases.get(word) ?? []).filter(w => w !== word)]);
}

// Broader matches belong in suggestions only, never in the exact result count.
export const filmQuery = /电影|電影|影视|影視|[紀记記纪][錄录]片|\b(?:films?|movies?|documentar(?:y|ies))\b/i;
export const filmHints = ["福音影视", "福音影視", "影视", "影視", "电影", "電影", "纪录片", "紀錄片", "film", "movie"];

// Only extract resource types from longer phrases, not broad words like 福音 or 免费.
const types = ["神学课程", "主日学", "讲道", "诗歌", "歌谱", "查经", "灵修", "祷告", "电台", "电子书",
  "动画", "视频", "有声圣经", "圣经地图", "婚姻", "辅导", "輔導", "原文", "培训", "培訓"];
const fragments = new RegExp(types.flatMap(type => aliases.get(type) ?? [type])
  .sort((a, b) => b.length - a.length)
  .map(word => /^[a-z]/.test(word) ? `\\b${word}\\b` : word).join("|"), "g");

export function relatedTerms(phrases: string[]) {
  if (phrases.some(p => filmQuery.test(p))) return filmHints;
  const hints = new Set<string>();
  for (const phrase of phrases) {
    const value = phrase.toLowerCase();
    const parts = aliases.has(value) ? [value] : value.match(fragments) ?? [];
    for (const part of parts) {
      for (const term of aliases.get(part) ?? [part]) hints.add(term);
    }
  }
  return [...hints].slice(0, 32);
}
