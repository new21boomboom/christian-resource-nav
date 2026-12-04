import { getDb, transaction } from "@/lib/db";

const categories = [
  ["圣经与查经", "BookOpen", "#35b8ca", "在线圣经、原文工具、注释与研经资源"],
  ["在线课程", "GraduationCap", "#8b79e8", "圣经课程、神学教育与开放学习资源"],
  ["教会与机构", "Church", "#f48b62", "教会、宗派、宣教和跨机构资源"],
  ["院校与图书馆", "Library", "#e0aa38", "神学院、大学与数字图书馆"],
  ["APP与软件", "Smartphone", "#59b978", "圣经APP、桌面软件和在线工具"],
  ["媒体与社区", "Radio", "#e76f9f", "新闻、电视、播客和交流社区"],
  ["赞美诗歌", "Music", "#bf6aa7", "赞美敬拜、诗歌目录与会众歌唱资源"],
] as const;

const tagGroups = [
  {
    name: "语言",
    mode: "multiple",
    tags: ["中文", "英文", "中英双语", "多语言"],
    color: "#4aaec0",
  },
  {
    name: "所在地区",
    mode: "multiple",
    tags: ["中国大陆", "港澳台", "北美", "欧洲", "亚洲其他", "国际"],
    color: "#7d78dd",
  },
  {
    name: "资源形式",
    mode: "multiple",
    tags: ["网站", "在线工具", "APP", "桌面软件"],
    color: "#ef865f",
  },
  {
    name: "来源性质",
    mode: "multiple",
    tags: ["官方", "机构", "个人", "开源项目"],
    color: "#4ba873",
  },
  {
    name: "费用",
    mode: "single",
    tags: ["免费", "部分免费", "付费", "未确认"],
    color: "#c78b2a",
  },
] as const;

interface SeedSite {
  category: string;
  nameZh: string;
  original: string;
  slug: string;
  url: string;
  short: string;
  description: string;
  tags: string[];
  featured?: boolean;
}

const sites: SeedSite[] = [
  {
    category: "圣经与查经",
    nameZh: "微读圣经",
    original: "YouVersion Bible",
    slug: "youversion-bible",
    url: "https://www.bible.com/zh-CN",
    short: "支持多语言译本、读经计划和有声圣经的综合平台。",
    description: "YouVersion 提供网页版和移动端圣经阅读，包含多种语言译本、读经计划、书签与音频功能。不同地区可用的译本会因授权而有所不同。",
    tags: ["中文", "多语言", "北美", "网站", "APP", "机构", "免费"],
    featured: true,
  },
  {
    category: "圣经与查经",
    nameZh: "圣经门户",
    original: "Bible Gateway",
    slug: "bible-gateway",
    url: "https://www.biblegateway.com/",
    short: "提供多译本经文搜索、平行阅读、音频与读经计划。",
    description: "Bible Gateway 是历史较久的在线圣经检索平台，可按经卷、关键词和译本查找经文，并提供部分音频和学习功能。",
    tags: ["英文", "多语言", "北美", "网站", "在线工具", "机构", "部分免费"],
    featured: true,
  },
  {
    category: "圣经与查经",
    nameZh: "蓝字圣经",
    original: "Blue Letter Bible",
    slug: "blue-letter-bible",
    url: "https://www.blueletterbible.org/",
    short: "结合英文圣经、原文编号、词典、注释与讲解资料。",
    description: "Blue Letter Bible 面向希望进一步研经的用户，提供希伯来文和希腊文工具、Strong 编号、词典、注释书与音视频资料。",
    tags: ["英文", "北美", "网站", "在线工具", "机构", "免费"],
  },
  {
    category: "在线课程",
    nameZh: "第三千禧年神学教育",
    original: "Third Millennium Ministries",
    slug: "thirdmill",
    url: "https://thirdmill.org/",
    short: "提供多语言、可免费学习的系统神学与圣经课程。",
    description: "Third Millennium Ministries 制作面向全球教会的神学教育课程，涵盖旧约、新约、系统神学与实践主题，并提供多种语言版本。",
    tags: ["英文", "多语言", "北美", "网站", "机构", "免费"],
    featured: true,
  },
  {
    category: "在线课程",
    nameZh: "圣经项目",
    original: "BibleProject",
    slug: "bible-project",
    url: "https://bibleproject.com/",
    short: "用动画、播客和课程介绍圣经各卷及核心主题。",
    description: "BibleProject 通过动画短片、文章、播客和课堂内容帮助用户理解圣经文学结构与整体叙事，提供多语言内容。",
    tags: ["中文", "英文", "多语言", "北美", "网站", "APP", "机构", "免费"],
    featured: true,
  },
  {
    category: "在线课程",
    nameZh: "圣经培训",
    original: "BiblicalTraining",
    slug: "biblical-training",
    url: "https://www.biblicaltraining.org/",
    short: "由教师和牧者讲授的免费及进阶圣经课程平台。",
    description: "BiblicalTraining 提供从初信基础到神学院层级的音视频课程，主题覆盖圣经、神学、教牧与门徒训练。",
    tags: ["英文", "北美", "网站", "机构", "部分免费"],
  },
  {
    category: "教会与机构",
    nameZh: "世界基督教协进会",
    original: "World Council of Churches",
    slug: "world-council-of-churches",
    url: "https://www.oikoumene.org/",
    short: "全球教会合一运动相关机构、文件和新闻资源。",
    description: "世界基督教协进会官网发布成员教会、合一运动、公共议题、历史文件与新闻资料。",
    tags: ["英文", "多语言", "欧洲", "国际", "网站", "官方", "免费"],
  },
  {
    category: "教会与机构",
    nameZh: "洛桑运动",
    original: "Lausanne Movement",
    slug: "lausanne-movement",
    url: "https://lausanne.org/",
    short: "连接全球福音派领袖与宣教资源的国际平台。",
    description: "洛桑运动官网汇集全球宣教会议、议题网络、研究文章、报告和多媒体内容。",
    tags: ["英文", "多语言", "国际", "网站", "官方", "免费"],
  },
  {
    category: "教会与机构",
    nameZh: "中国基督教网",
    original: "中国基督教三自爱国运动委员会 / 中国基督教协会",
    slug: "ccctspm",
    url: "https://www.ccctspm.org/",
    short: "中国基督教两会的公开信息与教会动态网站。",
    description: "中国基督教网发布两会动态、教会新闻、政策法规、神学教育和服务信息。",
    tags: ["中文", "中国大陆", "网站", "官方", "免费"],
  },
  {
    category: "院校与图书馆",
    nameZh: "耶鲁神学院图书馆",
    original: "Yale Divinity Library",
    slug: "yale-divinity-library",
    url: "https://web.library.yale.edu/divinity",
    short: "神学、宗教与宣教历史相关馆藏及数字资源入口。",
    description: "耶鲁大学神学院图书馆提供馆藏检索、研究指南、特别收藏及部分数字化资源说明。部分数据库需要校内权限。",
    tags: ["英文", "北美", "网站", "官方", "部分免费"],
  },
  {
    category: "院校与图书馆",
    nameZh: "普林斯顿神学院",
    original: "Princeton Theological Seminary",
    slug: "princeton-theological-seminary",
    url: "https://www.ptsem.edu/",
    short: "神学教育、研究项目、讲座与图书馆资源入口。",
    description: "普林斯顿神学院官网提供学位项目、研究中心、公共讲座、图书馆和学术出版信息。",
    tags: ["英文", "北美", "网站", "官方", "部分免费"],
  },
  {
    category: "院校与图书馆",
    nameZh: "中国神学研究院",
    original: "China Graduate School of Theology",
    slug: "china-graduate-school-of-theology",
    url: "https://www.cgst.edu/",
    short: "香港华人神学教育机构的课程、研究与出版信息。",
    description: "中国神学研究院官网提供课程、招生、研究、讲座和出版资讯，主要面向华人教会与神学教育。",
    tags: ["中文", "英文", "港澳台", "网站", "官方", "部分免费"],
    featured: true,
  },
  {
    category: "APP与软件",
    nameZh: "Logos 圣经软件",
    original: "Logos Bible Study Platform",
    slug: "logos-bible-software",
    url: "https://www.logos.com/",
    short: "整合圣经、原文工具、注释书和神学图书的研经平台。",
    description: "Logos 提供网页、桌面与移动端研经工具，可购买和管理大量电子神学图书，部分基础功能免费。",
    tags: ["英文", "多语言", "北美", "APP", "桌面软件", "官方", "部分免费"],
    featured: true,
  },
  {
    category: "APP与软件",
    nameZh: "Accordance 圣经软件",
    original: "Accordance Bible Software",
    slug: "accordance-bible-software",
    url: "https://www.accordancebible.com/",
    short: "面向深入研经和原文研究的桌面及移动软件。",
    description: "Accordance 提供圣经原文、注释、地图和研究资料库，支持桌面与移动设备，主要内容按模块购买。",
    tags: ["英文", "北美", "APP", "桌面软件", "官方", "付费"],
  },
  {
    category: "APP与软件",
    nameZh: "e-Sword 圣经软件",
    original: "e-Sword",
    slug: "e-sword",
    url: "https://www.e-sword.net/",
    short: "经典的Windows圣经阅读、检索与注释工具。",
    description: "e-Sword 是使用时间较长的桌面研经软件，可安装圣经译本、词典、注释和其他模块，也提供部分移动版本。",
    tags: ["英文", "北美", "APP", "桌面软件", "官方", "部分免费"],
  },
  {
    category: "APP与软件",
    nameZh: "橄榄树圣经",
    original: "Olive Tree Bible App",
    slug: "olive-tree-bible-app",
    url: "https://www.olivetree.com/",
    short: "支持多平台阅读、笔记和购买研经资料的圣经应用。",
    description: "Olive Tree Bible App 支持手机、平板和电脑，提供同步笔记、分屏研经和扩展图书资源。",
    tags: ["英文", "多语言", "北美", "APP", "桌面软件", "官方", "部分免费"],
  },
  {
    category: "媒体与社区",
    nameZh: "今日基督教",
    original: "Christianity Today",
    slug: "christianity-today",
    url: "https://www.christianitytoday.com/",
    short: "报道全球教会、文化、信仰与公共议题的英文媒体。",
    description: "Christianity Today 提供新闻、评论、专题、播客和教会资源，部分文章需要订阅。",
    tags: ["英文", "北美", "网站", "机构", "部分免费"],
  },
  {
    category: "媒体与社区",
    nameZh: "基督邮报",
    original: "The Christian Post",
    slug: "christian-post",
    url: "https://www.christianpost.com/",
    short: "以英文发布基督教新闻、评论与文化报道。",
    description: "The Christian Post 报道美国及国际教会新闻、社会议题、文化和观点内容。",
    tags: ["英文", "北美", "网站", "机构", "免费"],
  },
  {
    category: "媒体与社区",
    nameZh: "GOOD TV 好消息电视台",
    original: "GOOD TV",
    slug: "good-tv",
    url: "https://www.goodtv.tv/",
    short: "提供华语基督教电视节目、讲道、音乐与家庭内容。",
    description: "GOOD TV 是华语基督教媒体平台，提供直播、节目回看、音乐、家庭与儿童内容。",
    tags: ["中文", "港澳台", "网站", "APP", "机构", "免费"],
    featured: true,
  },
  {
    category: "媒体与社区",
    nameZh: "信望爱全球资讯网",
    original: "Faith, Hope & Love Information Network",
    slug: "fhl-information-network",
    url: "https://www.fhl.net/",
    short: "历史较久的华语基督教资讯、查经与社区资源平台。",
    description: "信望爱全球资讯网提供圣经工具、新闻、文章、讨论和华语基督教网络资源索引。",
    tags: ["中文", "港澳台", "网站", "在线工具", "机构", "免费"],
  },
];

export function seedDatabase() {
  const db = getDb();
  transaction(() => {
    const categoryCount = db.prepare("SELECT COUNT(*) AS count FROM categories").get() as { count: number };
    if (categoryCount.count === 0) {
      const insert = db.prepare("INSERT INTO categories (name, icon, color, description, position) VALUES (?, ?, ?, ?, ?)");
      categories.forEach((category, position) => insert.run(...category, position));
    }

    const groupCount = db.prepare("SELECT COUNT(*) AS count FROM tag_groups").get() as { count: number };
    if (groupCount.count === 0) {
      const insertGroup = db.prepare("INSERT INTO tag_groups (name, selection_mode, position) VALUES (?, ?, ?)");
      const insertTag = db.prepare("INSERT INTO tags (group_id, name, color, position) VALUES (?, ?, ?, ?)");
      tagGroups.forEach((group, groupPosition) => {
        const groupId = Number(insertGroup.run(group.name, group.mode, groupPosition).lastInsertRowid);
        group.tags.forEach((tag, tagPosition) => insertTag.run(groupId, tag, group.color, tagPosition));
      });
    }

    const siteCount = db.prepare("SELECT COUNT(*) AS count FROM sites").get() as { count: number };
    if (siteCount.count > 0) return;
    const categoryRows = db.prepare("SELECT id, name FROM categories").all() as Array<{ id: number; name: string }>;
    const tagRows = db.prepare("SELECT id, name FROM tags").all() as Array<{ id: number; name: string }>;
    const categoryMap = new Map(categoryRows.map((item) => [item.name, Number(item.id)]));
    const tagMap = new Map(tagRows.map((item) => [item.name, Number(item.id)]));
    const positions = new Map<number, number>();
    const insertSite = db.prepare(`
      INSERT INTO sites (
        slug, name_zh, name_original, url, short_description, description,
        logo_path, category_id, availability_status, availability_note, featured, published, position
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNTESTED', '尚未在当前网络人工确认', ?, 1, ?)
    `);
    const insertSiteTag = db.prepare("INSERT INTO site_tags (site_id, tag_id) VALUES (?, ?)");
    for (const site of sites) {
      const categoryId = categoryMap.get(site.category)!;
      const position = positions.get(categoryId) ?? 0;
      positions.set(categoryId, position + 1);
      const siteId = Number(
        insertSite.run(site.slug, site.nameZh, site.original, site.url, site.short, site.description, `/site-logos/${site.slug}.png`, categoryId, site.featured ? 1 : 0, position).lastInsertRowid,
      );
      for (const tagName of site.tags) {
        const tagId = tagMap.get(tagName);
        if (tagId) insertSiteTag.run(siteId, tagId);
      }
    }
  });
}
