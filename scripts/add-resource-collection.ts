import { existsSync } from "node:fs";
import { join } from "node:path";
import { getDb, transaction } from "../src/lib/db";

const schoolCategory = "院校与图书馆";
const courseCategory = "在线课程";

const appCategory = "APP与软件";
const bibleCategory = "圣经与查经";
const musicCategory = "赞美诗歌";
const organizationCategory = "教会与机构";
const mediaCategory = "媒体与社区";
const stores = (androidId: string, appleId: number, appleRegion = "us") => [
  `https://play.google.com/store/apps/details?id=${androidId}`,
  `https://apps.apple.com/${appleRegion}/app/id${appleId}`,
] as const;

type Resource = {
  slug: string;
  name: string;
  original?: string;
  url: string;
  category: string;
  extra?: string[];
  short: string;
  description: string;
  tags: string[];
  stores?: ReturnType<typeof stores>;
};

const childrenMinistryLink = "[赞美之泉儿童事工](https://children.sop.org/svca)，可查看儿童敬拜诗歌、专辑和活动。";

const resources: Resource[] = [
  // Selected from 华人青少年基督教教育网 and its linked course directories.
  {
    slug: "chinese-christian-education-k12", name: "华人青少年基督教教育网",
    url: "https://chinachristianedu.wpcomstaging.com/k12-christian-education-resources-chinese/",
    category: courseCategory,
    short: "为华人家庭、主日学与教师整理的 K–12 基督教教育资源。",
    description: "从 K–12 资源目录可按用途查找中文课程、主日学教材、家庭信仰教育和教师备课资料。另可浏览[华人青少年和成人主日学教程精选](https://chinachristianedu.wpcomstaging.com/sunday-school-materials-silicon-valley-christian-assemby/)。",
    tags: ["中文", "网站"],
  },
  {
    slug: "svca-sunday-school", name: "硅谷基督徒聚会 · 主日学课程", original: "Silicon Valley Christian Assembly",
    url: "https://www.svca.cc/messages/sunday-school.html", category: courseCategory, extra: [organizationCategory],
    short: "硅谷基督徒聚会的中文主日学课程目录。",
    description: "教会官网按系列整理课程，包括基要神学、基础读经班、摩西五经概论和以赛亚书概论。可选一套课程进入各讲页面。",
    tags: ["中文", "北美", "网站", "机构"],
  },
  {
    slug: "alpha-taiwan", name: "启发 Alpha（台湾中文站）", original: "Alpha Taiwan",
    url: "https://taiwan.alpha.org/", category: courseCategory,
    short: "可查找或开办以人生、信仰和意义为主题的讨论课程。",
    description: "启发课程为期 11 周，可由小组通过线上或实体方式举办。台湾中文站提供参加和开办课程的入口，也有华人启发的介绍。",
    tags: ["中文", "英文", "港澳台", "网站", "机构"],
  },
  {
    slug: "zhunei-zhongwen", name: "主内中文",
    url: "https://znzw.org/", category: courseCategory,
    short: "面向儿童的中文教育教材与延伸学习资源。",
    description: "平台整理少儿中文课本、教师用书和配套学习材料。家长及教师可按课程查看预览与下载说明。",
    tags: ["中文", "网站"],
  },
  {
    slug: "teach-bible-in-chinese", name: "用中文教导圣经", original: "Teach Bible In Chinese (TBIC)",
    url: "https://tbic.cc/", category: courseCategory, extra: [bibleCategory],
    short: "结合中文学习与圣经启蒙，提供家庭版和课堂版教材。",
    description: "网站有可浏览的课文、家庭教育版与课堂教学版下载，也整理了教学游戏建议和备课注释。",
    tags: ["中文", "网站"],
  },
  {
    slug: "radio-liangyou", name: "良友电台",
    url: "https://729ly.net/zh-sc/", category: mediaCategory,
    short: "华语广播电台，提供少儿、家庭、查经和训练节目。",
    description: "官网可按主题和语言浏览节目，包括少儿家庭、诗歌音乐、圣经讲解及课程训练，提供在线收听和播客入口。",
    tags: ["中文", "网站", "机构"],
  },
  {
    slug: "in-touch-chinese", name: "与神同行", original: "In Touch Chinese",
    url: "https://www.intouchchinese.org/", category: mediaCategory,
    short: "史丹理博士的中文广播、节目表与信仰资源。",
    description: "与神同行福音传道机构的中文站提供线上广播、各地播出时间和历年节目，内容涉及圣经讲解及信仰生活。",
    tags: ["中文", "英文", "北美", "网站", "机构"],
  },
  {
    slug: "zanmei-ipraise", name: "赞！赞美诗歌", original: "iPraise",
    url: "https://www.zanmei.cc/", category: musicCategory, extra: [appCategory],
    short: "福音音乐 App，可收听原创诗歌，官网提供手机与电脑客户端下载。",
    description: "「赞！」为福音音乐创作者提供发布作品的渠道，也提供在线收听功能。官网列有手机、平板和电脑的安装方式。",
    tags: ["中文", "网站", "APP", "桌面软件"],
    stores: stores("org.ipraise.play", 6746474515, "cn"),
  },
  // Discovered through the InGrace directory: https://www.ingrace.cc/
  {
    slug: "ccnci", name: "中华网络圣约学院",
    url: "https://ccnci.org/", category: courseCategory,
    short: "提供中文神学、圣经与敬拜培训讲课资源。",
    description: "网站按系列发布中文教学内容，包括敬拜历史与实践等主题。部分讲课可直接从文章目录进入，适合按主题自学。",
    tags: ["中文", "网站", "机构"],
  },
  {
    slug: "timothy-training-international", name: "提摩太国际教育学院", original: "Timothy Training International",
    url: "https://timotai.org/next/", category: courseCategory,
    short: "华语神学培训，可查阅在线课程、证书和学位项目。",
    description: "课程入口列有圣经、神学和敬拜等学习方向，也提供学分课程和慕课的说明。正式修课的申请条件及选课步骤以官网为准。",
    tags: ["中文", "网站", "机构"],
  },
  {
    slug: "ciu-chinese-online", name: "哥伦比亚国际大学中文项目", original: "Columbia International University",
    url: "https://www.ciu-online.org/", category: courseCategory, extra: [schoolCategory],
    short: "哥伦比亚国际大学的中文神学和教育项目入口。",
    description: "官网汇集中文神学院和中文教育学院的项目说明、讲座及申请信息。计划正式修读的学员可按官网指引申请。",
    tags: ["中文", "北美", "网站", "机构"],
  },
  {
    slug: "covenant-evangelical-theological-seminary", name: "圣约福音神学院", original: "Covenant Evangelical Theological Seminary",
    url: "https://cets.wpengine.com/", category: courseCategory, extra: [schoolCategory],
    short: "面向华语学员的神学教育，结合网络远程教学与学习中心。",
    description: "官网列出证书和学位项目、报名条件、费用及校园入口。课程的修读方式和入学要求可参照学院的项目说明。",
    tags: ["中文", "网站", "机构"],
  },
  {
    slug: "gordon-conwell-chinese-semlink", name: "哥顿–康维尔神学院中文项目", original: "CACSemlink",
    url: "https://cacsemlink.org/", category: courseCategory, extra: [schoolCategory],
    short: "可浏览中文神学基础课程、学习安排及报名方式。",
    description: "项目介绍包含新旧约概论、神学概论等课程，以及小组讨论、学费和报名信息。官网提供学员登录入口。",
    tags: ["中文", "北美", "网站", "机构"],
  },
  {
    slug: "9marks-core-seminars", name: "健康教会九标志·核心课程", original: "9Marks Core Seminars",
    url: "https://cn.9marks.org/core-seminar", category: courseCategory,
    short: "九标志中文核心课程，适合教会小组和主日学参考。",
    description: "课程入口汇集教会可采用的中文教学材料，涵盖信仰基础、教会生活和门徒训练等主题。可按主题浏览课程。",
    tags: ["中文", "英文", "北美", "网站", "机构"],
  },
  {
    slug: "comprehensive-biblical-meditation", name: "圣经综合解读", original: "Comprehensive Biblical Meditation & Commentary",
    url: "https://cmcbiblereading.com/", category: bibleCategory,
    short: "按新旧约书卷编排的中文圣经解读。",
    description: "可从书卷与章节索引查阅经文解读，部分内容附有音频、地图或参考图片，适合配合逐章读经。",
    tags: ["中文", "网站", "免费"],
  },
  {
    slug: "chinese-christian-bible-study", name: "华人基督徒查经资料网站",
    url: "https://www.ccbiblestudy.org/index-S.htm", category: bibleCategory,
    short: "可按经卷查阅中文注解、纲目与查经参考资料。",
    description: "简体中文入口按旧约和新约列出各卷资料。书卷页汇集不同作者的注解、例证及信息纲目。",
    tags: ["中文", "英文", "网站", "免费"],
  },
  {
    slug: "holy-light-bible-geography", name: "圣光圣经地理", original: "Holy Light Bible Geography",
    url: "https://biblegeography.holylight.org.tw/", category: bibleCategory,
    short: "可查询圣经地名、圣地地图、照片和地理背景。",
    description: "圣光神学院的地理资料网站，可按地名查阅文章、地图与照片，了解经文所涉及的地点和历史背景。",
    tags: ["中文", "港澳台", "网站", "在线工具", "机构", "免费"],
  },
  {
    slug: "new-heart-music", name: "新心音乐", original: "New Heart Music Ministries",
    url: "https://home.newheartmusic.org/NewHeart/Page/56", category: musicCategory,
    short: "新心音乐事工的官方页面，汇集敬拜诗歌和专辑。",
    description: "官网提供专辑、音乐视频和串流平台入口，也设有敬拜相关的培训及资料栏目。",
    tags: ["中文", "英文", "北美", "网站", "机构"],
  },
  {
    slug: "aizanmei", name: "爱赞美",
    url: "https://www.zanmei.ai/", category: musicCategory,
    short: "可按歌手、专辑和歌单查找华语基督教诗歌。",
    description: "网站汇集不同音乐事工和创作者的诗歌，首页提供精选歌单、推荐专辑及新发布作品。",
    tags: ["中文", "网站"],
  },
  {
    slug: "praise-as-one", name: "声合为一", original: "Praise As One",
    url: "https://www.laijingbai.com/", category: musicCategory,
    short: "提供华语诗歌推荐、敬拜文章及部分双语资源。",
    description: "可浏览敬拜诗歌介绍和不少英译中作品的推荐，曲目页面按作品列出歌词、聆听或其他资源入口。",
    tags: ["中文", "网站"],
  },
  {
    slug: "china-christianity-database", name: "中国基督教历史资料库", original: "China Historical Christian Database",
    url: "https://chcdatabase.com/zh/", category: schoolCategory,
    short: "利用数据库与地图呈现中国基督教历史资料。",
    description: "项目官网介绍中国基督教历史资料库，可进入地图及查询入口，探索历史人物、机构与地点之间的关系。",
    tags: ["中文", "英文", "网站", "在线工具", "机构"],
  },
  {
    slug: "biographical-dictionary-chinese-christianity", name: "华人基督教史人物传记", original: "Biographical Dictionary of Chinese Christianity",
    url: "https://www.bdcconline.net/zh-hant", category: schoolCategory,
    short: "收录华人基督徒与在华事工人员的历史传记。",
    description: "可按人物检索生平条目，阅读与中国基督教史有关的人物经历，网站同时提供英文入口。",
    tags: ["中文", "英文", "网站", "免费"],
  },
  {
    slug: "behold-magazine", name: "《举目》杂志", original: "Behold",
    url: "https://behold.oc.org/", category: mediaCategory,
    short: "探讨信仰、华人教会、文化与日常生活的中文刊物。",
    description: "《举目》在线刊登专题、评论及信仰随笔，范围包括教会、家庭、文化与公共生活。",
    tags: ["中文", "网站", "机构"],
  },
  {
    slug: "gospel-in-life", name: "生命中的福音", original: "Gospel in Life",
    url: "https://gospelinlife.com/", category: mediaCategory,
    short: "提摩太·凯勒及相关事工的讲道、播客与文章。",
    description: "网站汇集提摩太·凯勒及 Redeemer 相关事工的讲道与学习资源，可按经文或主题寻找内容，也提供播客的订阅入口。",
    tags: ["英文", "北美", "网站", "机构"],
  },
  {
    slug: "church-china-magazine", name: "《教会》杂志",
    url: "https://www.churchchina.org/", category: mediaCategory,
    short: "面向华语教会的牧养、教会建设与专题文章。",
    description: "杂志官网提供往期期刊和文章，可按期数或专题浏览教会牧养、门徒训练和事工实践方面的内容。",
    tags: ["中文", "网站"],
  },
  {
    slug: "acts29", name: "Acts 29 植堂网络", original: "Acts 29",
    url: "https://www.acts29.com/", category: organizationCategory,
    short: "为教会植堂团队提供评估、训练和伙伴支持的国际网络。",
    description: "Acts 29 官网介绍其植堂培训、申请与评估流程，并提供活动信息、地区联系入口与教会事工资源。",
    tags: ["英文", "国际", "网站", "机构"],
  },
  {
    slug: "gospel-operation-international", name: "华人福音普传会", original: "Gospel Operation International",
    url: "https://gointl.org/index.php", category: organizationCategory,
    short: "华人跨文化宣教机构，设有中文和英文入口。",
    description: "华传官方网站汇集宣教事工、组织联系和参与信息。可由首页进入中文或英文站点。",
    tags: ["中文", "英文", "国际", "网站", "机构"],
  },
  {
    slug: "stream-of-praise", name: "赞美之泉", original: "Stream of Praise",
    url: "https://sop.org/", category: musicCategory, extra: [appCategory],
    short: "华语敬拜音乐事工，提供诗歌目录、专辑与敬拜活动资讯。",
    description: `赞美之泉官方站点可浏览其华语敬拜作品、专辑、音乐事工与活动。配套应用的下载入口来自事工官网。\n\n${childrenMinistryLink}`,
    tags: ["中文", "英文", "北美", "网站", "APP", "机构"],
    stores: stores("com.sop.stream_of_praise_flutter", 6758221729),
  },
  {
    slug: "heavenly-melody", name: "天韵合唱团", original: "Heavenly Melody",
    url: "https://www.heavenlymelody.com.tw/", category: musicCategory,
    short: "华语福音合唱团的官方作品与专辑目录。",
    description: "网站整理天韵合唱团的音乐作品与专辑，适合寻找华语合唱与福音诗歌。",
    tags: ["中文", "港澳台", "网站", "机构"],
  },
  {
    slug: "hymnary", name: "Hymnary 诗歌档案", original: "Hymnary.org",
    url: "https://hymnary.org/", category: musicCategory, extra: ["院校与图书馆"],
    short: "可按歌词、曲调、作者和诗歌集查找圣诗。",
    description: "Hymnary 整理不同版本的诗歌集、歌词和曲调资料，可据此追查一首诗歌的来源和收录版本。",
    tags: ["英文", "北美", "网站", "在线工具", "机构", "免费"],
  },
  {
    slug: "getty-music", name: "Getty Music 圣诗", original: "Getty Music",
    url: "https://www.gettymusic.com/", category: musicCategory,
    short: "Getty Music 的当代圣诗、专辑及会众歌唱资源。",
    description: "在官网浏览 Getty Music 的歌曲、录音和活动。部分作品另有乐谱与教会敬拜素材。",
    tags: ["英文", "网站", "机构"],
  },
  {
    slug: "sovereign-grace-music", name: "Sovereign Grace Music",
    url: "https://sovereigngracemusic.com/", category: musicCategory,
    short: "可按专辑或歌曲查找基督教敬拜音乐与相关资料。",
    description: "Sovereign Grace Music 汇集其创作的敬拜诗歌。歌曲页可用于查阅歌词、录音和可获得的谱例。",
    tags: ["英文", "北美", "网站", "机构"],
  },
  {
    slug: "bible-hub", name: "Bible Hub 圣经查考", original: "Bible Hub",
    url: "https://biblehub.com/", category: bibleCategory,
    short: "提供英文译本平行阅读、注释与希伯来文和希腊文工具。",
    description: "Bible Hub 将经文比较、原文词条与多种注释整合到单个查经入口，适合按经节检索资料。",
    tags: ["英文", "网站", "在线工具", "免费"],
  },
  {
    slug: "got-questions-chinese", name: "圣经问答 中文版", original: "GotQuestions.org",
    url: "https://www.gotquestions.org/Chinese/", category: bibleCategory, extra: [courseCategory],
    short: "以主题问答整理圣经经文、基督教信仰与生活问题。",
    description: "中文入口提供按主题整理的问答，可查找信仰、经文理解和教会生活相关条目。",
    tags: ["中文", "英文", "国际", "网站", "机构", "免费"],
  },
  {
    slug: "ligonier-ministries", name: "利戈尼尔事工", original: "Ligonier Ministries",
    url: "https://www.ligonier.org/", category: courseCategory, extra: ["教会与机构"],
    short: "提供改革宗背景的圣经与神学教学、文章和音视频。",
    description: "官网汇集按主题和讲员组织的课程、广播、文章与学习资料，内容包括圣经诠释、教会历史和系统神学。",
    tags: ["英文", "北美", "网站", "机构", "部分免费"],
  },
  {
    slug: "hong-kong-bible-society", name: "香港圣经公会", original: "Hong Kong Bible Society",
    url: "https://www.hkbs.org.hk/", category: "教会与机构", extra: [bibleCategory],
    short: "介绍中文圣经翻译、出版与推广事工。",
    description: "官网可查阅公会的圣经译本、出版资源与活动资讯。",
    tags: ["中文", "英文", "港澳台", "网站", "机构"],
  },
  {
    slug: "world-evangelical-alliance", name: "世界福音联盟", original: "World Evangelical Alliance",
    url: "https://worldea.org/", category: "教会与机构",
    short: "国际福音派联盟的成员网络、事工与公告。",
    description: "官网提供联盟及各地区成员网络的介绍、全球合作事工与公开新闻。",
    tags: ["英文", "国际", "网站", "机构"],
  },
  {
    slug: "alliance-bible-seminary", name: "建道神学院", original: "Alliance Bible Seminary",
    url: "https://www.abs.edu/", category: "院校与图书馆", extra: [courseCategory],
    short: "香港建道神学院的课程、招生与图书馆资讯。",
    description: "官网提供神学课程、招生、院校动态和图书馆入口，可查阅各课程的官方要求。",
    tags: ["中文", "英文", "港澳台", "网站", "机构"],
  },
  {
    slug: "our-daily-bread-sg", name: "灵命日粮 新加坡", original: "Our Daily Bread Singapore",
    url: "https://odb.sg/", category: "媒体与社区",
    short: "灵命日粮事工的新加坡站，提供灵修文章和信仰资源。",
    description: "网站汇集灵修材料、文章及事工资源，适合按主题寻找日常读经与默想的资料。",
    tags: ["英文", "亚洲其他", "网站", "机构"],
  },
  {
    slug: "wedevote-bible", name: "微读圣经", original: "WeDevote Bible",
    url: "https://www.wedevote.com/", category: appCategory, extra: [bibleCategory],
    short: "华语圣经阅读应用，提供读经计划和有声内容。",
    description: "微读圣经的官方应用入口。可用译本、读经计划和音频内容可在产品官网或应用商店查看。",
    tags: ["中文", "英文", "APP", "机构"],
    stores: stores("com.aquila.bible", 6764468782),
  },
  {
    slug: "bible-app-for-kids", name: "儿童圣经 App", original: "Bible App for Kids",
    url: "https://www.bible.com/kids", category: appCategory, extra: [bibleCategory],
    short: "YouVersion 提供的儿童互动圣经故事应用。",
    description: "通过图画、配音与互动活动呈现圣经故事，适合家庭亲子阅读。官网提供 iOS 与 Android 的下载入口。",
    tags: ["英文", "多语言", "北美", "APP", "机构", "免费"],
    stores: stores("com.bible.kids", 668692393),
  },
  {
    slug: "bible-is", name: "Bible.is 有声圣经", original: "Bible - Audio & Video Bibles",
    url: "https://www.bible.is/", category: appCategory, extra: [bibleCategory],
    short: "Faith Comes By Hearing 提供的多语言圣经音频与视频。",
    description: "Bible.is 提供有声圣经，可按语言查找经文录音，部分语言另有圣经故事视频。",
    tags: ["英文", "多语言", "国际", "APP", "网站", "机构", "免费"],
    stores: stores("com.faithcomesbyhearing.android.bibleis", 378075859),
  },
];

const theologySchools: Array<[slug: string, name: string, original: string, url: string, languages: string | string[], region: string | null, short: string, description: string]> = [
  ["oxford-theology", "牛津大学神学与宗教学院", "University of Oxford Faculty of Theology and Religion", "https://www.theology.ox.ac.uk/", "英文", "欧洲",
    "牛津大学的神学与宗教研究院系。", "官网提供神学与宗教研究的本科及研究生课程、师资、招生和研究项目介绍，涵盖圣经研究、教会史和宗教哲学等方向。"],
  ["cambridge-divinity", "剑桥大学神学院", "University of Cambridge Faculty of Divinity", "https://www.divinity.cam.ac.uk/", "英文", "欧洲",
    "剑桥大学的神学、宗教与宗教哲学课程和研究。", "可查询本科和研究生课程、教研人员及讲座活动。研究领域包括圣经、基督教思想史、伦理及宗教哲学。"],
  ["durham-theology", "杜伦大学神学与宗教系", "Durham University Department of Theology and Religion", "https://dur.ac.uk/departments/academic/theology-religion/", "英文", "欧洲",
    "英国杜伦大学的神学、圣经与宗教研究院系。", "官网收录本科与研究生项目、师资和研究中心的介绍，可了解圣经研究、基督教神学及宗教研究等方向。"],
  ["harvard-divinity-school", "哈佛大学神学院", "Harvard Divinity School", "https://www.hds.harvard.edu/", "英文", "北美",
    "哈佛大学的神学与跨宗教研究学院。", "可查阅神学、宗教研究与宗教领导力相关的研究生项目、招生及院内资源。"],
  ["yale-divinity-school", "耶鲁大学神学院", "Yale Divinity School", "https://divinity.yale.edu/", "英文", "北美",
    "耶鲁大学的神学研究与教牧教育学院。", "官网介绍神道学硕士（MDiv）、宗教文学硕士等项目，可查询招生、师资与神学院活动。"],
  ["duke-divinity-school", "杜克大学神学院", "Duke Divinity School", "https://divinity.duke.edu/", "英文", "北美",
    "源于联合卫理公会传统，提供神学和教牧教育。", "官网提供学位、教牧实践、招生与继续教育资讯。学院有联合卫理公会背景，也服务不同教会传统的学生。"],
  ["uchicago-divinity-school", "芝加哥大学神学院", "University of Chicago Divinity School", "https://divinity.uchicago.edu/", "英文", "北美",
    "芝加哥大学的宗教研究与神学研究生院。", "官网介绍神道学、宗教研究等研究生项目及研究活动，涉及宗教史、宗教思想与跨学科方法。"],
  ["notre-dame-theology", "圣母大学神学系", "University of Notre Dame Department of Theology", "https://theology.nd.edu/", "英文", "北美",
    "美国圣母大学的天主教神学研究与教学。", "官网可查阅本科及研究生项目、师资和学术活动。教学与研究涵盖圣经、系统神学、礼仪、教会史与伦理。"],
  ["boston-college-clough-theology", "波士顿学院克劳神学与牧职学院", "Boston College Clough School of Theology and Ministry", "https://www.bc.edu/bc-web/schools/stm.html", "英文", "北美",
    "耶稣会传统下的天主教神学与牧职学院。", "官网提供神学与牧职学位、继续教育、招生、师资和学校活动的介绍。"],
  ["ku-leuven-theology", "鲁汶大学神学与宗教研究学院", "KU Leuven Faculty of Theology and Religious Studies", "https://theo.kuleuven.be/en", "英文", "欧洲",
    "比利时鲁汶大学的神学与宗教研究学院。", "英文官网介绍天主教神学与宗教研究课程、研究项目、师资及国际学生资讯。"],
  ["heidelberg-theology", "海德堡大学神学院", "Heidelberg University Faculty of Theology", "https://www.theologie.uni-heidelberg.de/en", "英文", "欧洲",
    "海德堡大学神学院的英文官网。", "可查看神学院课程、师资与研究资讯，了解圣经、教会史、系统神学及实践神学等领域。"],
  ["toronto-school-of-theology", "多伦多神学院联盟", "Toronto School of Theology", "https://www.tst.edu/", "英文", "北美",
    "与多伦多大学合作的跨宗派神学院联盟。", "官网介绍成员神学院、学位项目及申请流程，并列出与多伦多大学合作开设的学位。"],
  ["cuhk-chung-chi-divinity-school", "香港中文大学崇基学院神学院", "Divinity School of Chung Chi College, The Chinese University of Hong Kong", "https://www.theology.cuhk.edu.hk/", ["中文", "英文"], "港澳台",
    "香港中文大学崇基学院的基督教神学与教牧教育。", "中英双语官网可查阅神道学硕士、神学硕士、基督教研究等项目，以及招生、师资和活动资料。"],
  ["yonsei-college-of-theology", "延世大学神学院", "Yonsei University College of Theology", "https://yis.yonsei.ac.kr/theology/index.do", ["英文", "多语言"], "亚洲其他",
    "韩国延世大学的神学教育和研究机构。", "院系官网主要使用韩语。可从校方的全球神学研究院查阅英语授课的研究生项目。"],
  ["pretoria-theology", "比勒陀利亚大学神学与宗教学院", "University of Pretoria Faculty of Theology and Religion", "https://www.up.ac.za/faculty-of-theology-and-religion", "英文", null,
    "南非比勒陀利亚大学的神学与宗教学院。", "研究与教学涵盖新旧约、系统与历史神学、实践神学与宣教。官网提供院系、课程和招生相关资讯。"],
  ["otago-theology", "奥塔哥大学神学项目", "University of Otago Theology Programme", "https://www.otago.ac.nz/theology", "英文", null,
    "新西兰奥塔哥大学的神学课程与研究项目。", "官网介绍圣经研究、教会史和神学相关课程，也可查询远程学习选项与申请方式。"],
];

for (const [slug, name, original, url, language, region, short, description] of theologySchools) {
  resources.push({ slug, name, original, url, category: schoolCategory, extra: [courseCategory], short, description,
    tags: [...(typeof language === "string" ? [language] : language), ...(region ? [region] : []), "网站", "机构"],
  });
}

const existingApps = [
  ["youversion-bible", stores("com.sirma.mobile.bible.android", 282935706)],
  ["blue-letter-bible", stores("org.blueletterbible.blb", 365547505)],
  ["bible-project", stores("com.bibleproject", 1523687027)],
  ["logos-bible-software", stores("com.logos.androidlogos", 336400266)],
  ["olive-tree-bible-app", stores("biblereader.olivetree", 332615624)],
] as const;

const result = transaction(() => {
  const db = getDb();
  db.prepare(`INSERT OR IGNORE INTO categories (name, icon, color, description, position)
    SELECT ?, 'Music', '#bf6aa7', '赞美敬拜、诗歌目录与会众歌唱资源', COALESCE(MAX(position), -1) + 1 FROM categories`).run(musicCategory);
  const categories = new Map(db.prepare("SELECT id, name FROM categories").all().map(({ id, name }) => [String(name), Number(id)]));
  const tagId = db.prepare("SELECT id FROM tags WHERE name = ? ORDER BY id LIMIT 1");
  const findSite = db.prepare("SELECT id, category_id FROM sites WHERE slug = ?");
  const attachCategory = db.prepare("INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) VALUES (?, ?)");
  const attachTag = db.prepare("INSERT OR IGNORE INTO site_tags (site_id, tag_id) VALUES (?, ?)");
  const position = db.prepare("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM sites WHERE category_id = ?");
  const insertSite = db.prepare(`INSERT INTO sites (slug, name_zh, name_original, url, short_description, description,
    category_id, position, google_play_url, app_store_url, logo_path, image_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const fillMissingLogo = db.prepare(`UPDATE sites SET logo_path = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND deleted_at IS NULL AND (logo_path IS NULL OR logo_path = '')`);
  const fillMissingImage = db.prepare(`UPDATE sites SET image_path = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND deleted_at IS NULL AND image_path IS NULL`);
  let added = 0;
  let logosFilled = 0;
  let imagesFilled = 0;
  for (const resource of resources) {
    const filename = `${resource.slug}.png`;
    const logo = existsSync(join(process.cwd(), "public", "site-logos", filename)) ? `/site-logos/${filename}` : null;
    const imageFilename = `${resource.slug}.webp`;
    const image = existsSync(join(process.cwd(), "public", "site-images", imageFilename)) ? `/site-images/${imageFilename}` : null;
    const existingSite = findSite.get(resource.slug);
    if (existingSite) {
      if (logo) logosFilled += Number(fillMissingLogo.run(logo, Number(existingSite.id)).changes);
      if (image) imagesFilled += Number(fillMissingImage.run(image, Number(existingSite.id)).changes);
      continue;
    }
    const categoryId = categories.get(resource.category);
    if (!categoryId) continue;
    const next = Number(position.get(categoryId)?.next ?? 0);
    const id = Number(insertSite.run(resource.slug, resource.name, resource.original ?? null, resource.url, resource.short,
      resource.description, categoryId, next, resource.stores?.[0] ?? null, resource.stores?.[1] ?? null, logo, image).lastInsertRowid);
    for (const name of resource.extra ?? []) {
      const extraId = categories.get(name);
      if (extraId && extraId !== categoryId) attachCategory.run(id, extraId);
    }
    for (const tag of resource.tags) {
      const row = tagId.get(tag);
      if (row) attachTag.run(id, Number(row.id));
    }
    added++;
  }
  const princeton = findSite.get("princeton-theological-seminary");
  if (princeton && existsSync(join(process.cwd(), "public", "site-images", "princeton-theological-seminary.webp"))) {
    imagesFilled += Number(fillMissingImage.run("/site-images/princeton-theological-seminary.webp", Number(princeton.id)).changes);
  }
  const updateStoreLinks = db.prepare(`UPDATE sites SET google_play_url = COALESCE(google_play_url, ?),
    app_store_url = COALESCE(app_store_url, ?) WHERE id = ?`);
  for (const [slug, links] of existingApps) {
    const site = findSite.get(slug);
    if (!site) continue;
    const id = Number(site.id);
    updateStoreLinks.run(...links, id);
    const categoryId = categories.get(appCategory);
    if (categoryId && site.category_id !== categoryId) attachCategory.run(id, categoryId);
    const appTag = tagId.get("APP");
    if (appTag) attachTag.run(id, Number(appTag.id));
  }
  const childrenLinkAdded = db.prepare(`UPDATE sites
    SET description = description || char(10) || char(10) || ?, updated_at = CURRENT_TIMESTAMP
    WHERE slug = 'stream-of-praise' AND deleted_at IS NULL AND instr(description, 'https://children.sop.org') = 0`)
    .run(childrenMinistryLink).changes;
  return { added, logosFilled, imagesFilled, childrenLinkAdded };
});
console.log(`新增 ${result.added} 条资源，补齐 ${result.logosFilled} 个 Logo、${result.imagesFilled} 张配图，补充 ${result.childrenLinkAdded} 个儿童事工入口。`);
