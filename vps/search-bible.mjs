// Full names (simplified/traditional), citation shorthand and English aliases.
const books = [
  "创世记 創世記 创 創 Genesis Gen",
  "出埃及记 出埃及記 出 Exodus Exod Ex",
  "利未记 利未記 利 Leviticus Lev",
  "民数记 民數記 民 Numbers Num",
  "申命记 申命記 申 Deuteronomy Deut",
  "约书亚记 約書亞記 书 書 Joshua Josh",
  "士师记 士師記 士 Judges Judg",
  "路得记 路得記 得 Ruth",
  "撒母耳记上 撒母耳記上 撒上 1_Samuel 1_Sam",
  "撒母耳记下 撒母耳記下 撒下 2_Samuel 2_Sam",
  "列王纪上 列王紀上 王上 1_Kings 1_Kgs",
  "列王纪下 列王紀下 王下 2_Kings 2_Kgs",
  "历代志上 歷代志上 代上 1_Chronicles 1_Chr",
  "历代志下 歷代志下 代下 2_Chronicles 2_Chr",
  "以斯拉记 以斯拉記 拉 Ezra",
  "尼希米记 尼希米記 尼 Nehemiah Neh",
  "以斯帖记 以斯帖記 斯 Esther Esth",
  "约伯记 約伯記 伯 Job",
  "诗篇 詩篇 诗 詩 Psalms Psalm Ps",
  "箴言 箴 Proverbs Prov",
  "传道书 傳道書 传 傳 Ecclesiastes Eccl",
  "雅歌 歌 Song_of_Solomon Song_of_Songs",
  "以赛亚书 以賽亞書 赛 賽 Isaiah Isa",
  "耶利米书 耶利米書 耶 Jeremiah Jer",
  "耶利米哀歌 哀 Lamentations Lam",
  "以西结书 以西結書 结 結 Ezekiel Ezek",
  "但以理书 但以理書 但 Daniel Dan",
  "何西阿书 何西阿書 何 Hosea Hos",
  "约珥书 約珥書 珥 Joel",
  "阿摩司书 阿摩司書 摩 Amos",
  "俄巴底亚书 俄巴底亞書 俄 Obadiah Obad",
  "约拿书 約拿書 拿 Jonah",
  "弥迦书 彌迦書 弥 彌 Micah Mic",
  "那鸿书 那鴻書 鸿 鴻 Nahum Nah",
  "哈巴谷书 哈巴谷書 哈 Habakkuk Hab",
  "西番雅书 西番雅書 番 Zephaniah Zeph",
  "哈该书 哈該書 该 該 Haggai Hag",
  "撒迦利亚书 撒迦利亞書 亚 亞 Zechariah Zech",
  "玛拉基书 瑪拉基書 玛 瑪 Malachi Mal",
  "马太福音 馬太福音 太 Matthew Matt Mt",
  "马可福音 馬可福音 可 Mark Mk",
  "路加福音 路 Luke Lk",
  "约翰福音 約翰福音 约 約 John Jn",
  "使徒行传 使徒行傳 徒 Acts",
  "罗马书 羅馬書 罗 羅 Romans Rom",
  "哥林多前书 哥林多前書 林前 1_Corinthians 1_Cor",
  "哥林多后书 哥林多後書 林后 林後 2_Corinthians 2_Cor",
  "加拉太书 加拉太書 加 Galatians Gal",
  "以弗所书 以弗所書 弗 Ephesians Eph",
  "腓立比书 腓立比書 腓 Philippians Phil",
  "歌罗西书 歌羅西書 西 Colossians Col",
  "帖撒罗尼迦前书 帖撒羅尼迦前書 帖前 1_Thessalonians 1_Thess",
  "帖撒罗尼迦后书 帖撒羅尼迦後書 帖后 帖後 2_Thessalonians 2_Thess",
  "提摩太前书 提摩太前書 提前 1_Timothy 1_Tim",
  "提摩太后书 提摩太後書 提后 提後 2_Timothy 2_Tim",
  "提多书 提多書 多 Titus Tit",
  "腓利门书 腓利門書 门 門 Philemon Phlm",
  "希伯来书 希伯來書 来 來 Hebrews Heb",
  "雅各书 雅各書 雅 James Jas",
  "彼得前书 彼得前書 彼前 1_Peter 1_Pet",
  "彼得后书 彼得後書 彼后 彼後 2_Peter 2_Pet",
  "约翰一书 約翰一書 约一 約一 約壹 约壹 约翰壹书 約翰壹書 1_John 1_Jn",
  "约翰二书 約翰二書 约二 約二 約貳 约贰 约翰贰书 約翰貳書 2_John 2_Jn",
  "约翰三书 約翰三書 约三 約三 約參 约叁 约翰叁书 約翰參書 3_John 3_Jn",
  "犹大书 猶大書 犹 猶 Jude",
  "启示录 啟示錄 啓示錄 启 啟 Revelation Rev",
];

const aliases = books.flatMap(row => row.split(" "));
const full = aliases.filter(x => x.length > 2 || ["诗篇", "詩篇", "箴言", "雅歌"].includes(x));
const chinese = new RegExp(full.filter(x => /^\p{Script=Han}/u.test(x)).join("|"));
const english = new RegExp("^(?:" + aliases.filter(x => /[a-z]/i.test(x)).join("|").replaceAll("_", "\\s*") +
  ")(?=$|\\s*(?:\\d|[.:]|bible|study|sermon|commentar|audio|chapter|verse|english|greek|hebrew|animation|查[經经]|[講讲]道))", "i");
// Require a reference after shorthand, not ordinary words such as “提前”.
const citation = new RegExp("^(?:" + aliases.filter(x => !full.includes(x)).join("|") + ")\\s*第?[1-9]\\d{0,2}(?=$|[章篇节節:.-]|\\s)", "i");

const uses = [
  [/注释|註釋|注釋|解经|解經|commentar/i, ["圣经注释", "解经", "注释", "研经", "commentar"]],
  [/讲道|講道|证道|證道|sermon/i, ["讲道", "讲章", "sermon", "证道录音"]],
  [/原文|希腊|希臘|希伯[来來](?![书書])|greek|hebrew\b/i, ["圣经原文", "原文", "希腊文", "希伯来文", "greek", "hebrew"]],
  [/朗读|朗讀|有声|有聲|音频|音頻|听|聽|audio/i, ["有声圣经", "听圣经", "朗读", "音频圣经", "audio bible"]],
  [/动画|動畫|儿童|兒童|animation/i, ["圣经动画", "圣经项目", "动画", "儿童圣经", "bibleproject"]],
  [/查经|查經|研经|研經|study/i, ["查经", "研经", "圣经研读", "bible study"]],
  [/英文|英语|英語|english|版本对照/i, ["bible gateway", "蓝字圣经", "bible hub", "youversion", "english bible", "多译本经文"]],
];

export function bibleIntent(query) {
  const q = query.normalize("NFKC").trim();
  if (!chinese.test(q) && !citation.test(q) && !english.test(q)) return null;
  return uses.find(([pattern]) => pattern.test(q))?.[1] ??
    (/[0-9]/.test(q) ? ["在线圣经", "经文查询", "经文搜索", "在线阅读圣经"] : ["在线圣经", "微读圣经", "精读圣经", "在线阅读圣经"]);
}
