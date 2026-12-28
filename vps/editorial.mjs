import { locales } from "../src/lib/i18n/locales";
import { resourceName } from "../src/lib/i18n/resource-name";

export const guides = [
  {
    path: "/topics/bible-in-china", category: 1,
    title: ["中国大陆可直连的在线圣经", "中國大陸可直連的線上聖經", "Reading the Bible online in mainland China"],
    intro: [
      "想在中国大陆用手机或电脑读圣经，可以从下面的网页入口开始。读整章，先选熟悉的中文译本；查考一节经文，可以对照不同译本，或沿着串珠读相关经文。我们按大陆网络的访问情况分组，优先列出可直连的网站。",
      "想在中國大陸用手機或電腦讀聖經，可以從下面的網頁入口開始。讀整章，先選熟悉的中文譯本；查考一節經文，可以對照不同譯本，或沿著串珠讀相關經文。我們按大陸網路的連線情況分組，優先列出可直連的網站。",
      "These sites let you read or listen to Scripture in a browser in mainland China. Start with a familiar translation for a full chapter, or compare versions and follow cross-references to study a verse. Sites with direct access appear first."
    ],
    tip: [
      "「部分直连」表示不同地区或运营商的访问情况可能不同。本站探测的是网站入口，具体章节、音频和 App 的可用性可能有差异。建议收藏两个常用入口，方便随时切换。",
      "「部分直連」表示不同地區或電信業者的連線情況可能不同。本站探測的是網站入口，具體章節、音訊和 App 的可用性可能有差異。建議收藏兩個常用入口，方便隨時切換。",
      "Partial access can vary by region or provider. We check the listed site entry, not every chapter, audio stream, app or alternate language page. Bookmark a second reader as a backup."
    ],
    picks: {
      "hangzhou-church-online-bible": ["从新旧约目录选书卷，再点章号，适合按顺序读完整卷书。","從新舊約目錄選書卷，再點章號，適合按順序讀完整卷書。","Choose a book and chapter from the Chinese Old and New Testament index."],
      "godsj-online-bible": ["可读或听和合本、新译本、吕振中译本等，也可以打开中英对照本。","可讀或聽和合本、新譯本、呂振中譯本等，也可以開啟中英對照本。","Read or listen to Chinese translations, or open a Chinese–English parallel text."],
      "god66-bible": ["提供简繁中文和英文译本。只记得人名或地名时，可以用搜索找回经文。","提供簡繁中文和英文譯本。只記得人名或地名時，可以用搜尋找回經文。","Search by person or place, then read in simplified Chinese, traditional Chinese or English."],
      "qimiaoshengjing": ["打开一章，点经文旁的「串珠」查看相关经节。也可切换到英文 KJV 串珠。","開啟一章，點經文旁的「串珠」查看相關經節。也可切換到英文 KJV 串珠。","Open the 串珠 buttons beside a verse for cross-references in Chinese or the English KJV."],
      "ezra-encyclopedia-bible": ["并排阅读不同译本，遇到不熟悉的人名、地名，可以接着查背景和原文字义。","並排閱讀不同譯本，遇到不熟悉的人名、地名，可以接著查背景和原文字義。","Compare translations alongside original-language notes and background on people and places."],
      "chinese-treasures-digital-bible-society": ["在「圣经」目录选和合本、新译本或吕振中版，也有拼音圣经和新约朗读。","在「聖經」目錄選和合本、新譯本或呂振中版，也有拼音聖經和新約朗讀。","Browse Chinese translations, a Pinyin edition and New Testament recordings in the Bible directory."],
      "h-land": ["从社区首页进入「电子圣经」，读经时也可以使用灵修和听道笔记。","從社群首頁進入「電子聖經」，讀經時也可以使用靈修和聽道筆記。","Find the electronic Bible on the community site alongside devotional and sermon notes."],
      "bible-gateway": ["选择中文和英文译本并排阅读，适合双语小组核对同一段经文。","選擇中文和英文譯本並排閱讀，適合雙語小組核對同一段經文。","Use parallel reading for a bilingual group studying the same passage."],
      "pengyou-lingting": ["可选中英文圣经文字和音频，适合一边听一边核对经文。","可選中英文聖經文字和音訊，適合一邊聽一邊核對經文。","Follow Chinese or English Bible text while listening to the recording."],
      "dao-voices": ["从「读经」总目录选书卷，按章收听，读完后可转到「研经」查看讲解。","從「讀經」總目錄選書卷，按章收聽，讀完後可轉到「研經」查看講解。","Listen by chapter under 读经 and switch to 研经 for study materials."],
      "the-historic-faith": ["在课程之外，还可以使用有声圣经和原文查经工具。","在課程之外，還可以使用有聲聖經和原文查經工具。","Explore the audio Bible and original-language tools alongside the courses."],
      "bible-hub": ["以英文译本为主，可按节对照不同译法，再查希伯来文或希腊文。","以英文譯本為主，可按節對照不同譯法，再查希伯來文或希臘文。","Compare English translations verse by verse and consult the Hebrew or Greek text."],
      "blue-letter-bible": ["阅读英文圣经时，可通过 Strong 编号查找原文词义和其他用例。","閱讀英文聖經時，可透過 Strong 編號查找原文字義和其他用例。","Read in English and follow Strong’s numbers to definitions and other occurrences."],
      "uyghur-bible-society": ["提供现代维吾尔语新约和部分旧约经文，适合需要维吾尔语译本的读者。","提供現代維吾爾語新約和部分舊約經文，適合需要維吾爾語譯本的讀者。","Read the modern Uyghur New Testament and selected Old Testament texts."],
      "only-bible": ["先听一遍，再对照文字查找没听清的句子。","先聽一遍，再對照文字查找沒聽清的句子。","Listen first, then check unfamiliar phrases against the text."],
      "biblenow": ["从搜索结果进入经文，再切换译本，核对关键词。","從搜尋結果進入經文，再切換譯本，核對關鍵詞。","Search for a verse and switch translations to check a key term."],
      "youversion-bible": ["平日按计划读经，聚会时也可直接打开所读章节。","平日按計畫讀經，聚會時也可直接開啟所讀章節。","Follow a daily plan between meetings and open the assigned passage together."],
      "wedevote-bible": ["从网页版进入和合本，切换书卷和章节，按需要选择其他译本。","從網頁版進入和合本，切換書卷和章節，按需要選擇其他譯本。","Open the Chinese Union Version in the web reader, then choose a book, chapter or another translation."],
      "life-builds": ["按章阅读中文圣经，沿串珠查相关经文，再看注解。","按章閱讀中文聖經，沿串珠查相關經文，再看註解。","Read in Chinese with cross-references and notes."],
      "sparks-bible": ["阅读不同译本，查阅原文字义和研经资料。","閱讀不同譯本，查閱原文字義和研經資料。","Explore translations alongside original-language and study tools."],
      "worldwide-bible-society": ["浏览在线译本或按读经计划阅读。","瀏覽線上譯本或按讀經計畫閱讀。","Browse online editions or follow a reading plan."],
      "biblepics": ["配合插画阅读经文，梳理人物和家谱。","配合插畫閱讀經文，梳理人物和家譜。","Explore illustrated passages and family trees."],
      "messiah-reformed-theology": ["选择在线读经入口，搭配中文神学资料查阅。","選擇線上讀經入口，搭配中文神學資料查閱。","Use the online Bible alongside Chinese theology resources."],
      "new-tibetan-bible": ["按语言选择藏文圣经译本与朗读。","按語言選擇藏文聖經譯本與朗讀。","Choose a Tibetan edition and audio reading."]
    }
  },
  {
    path: "/topics/chinese-bible-apps", category: 5,
    title: ["中文圣经 App 怎么选？", "中文聖經 App 怎麼選？", "Choosing a Chinese Bible app"],
    intro: [
      "与其按功能数量挑选，不如拿一段熟悉的经文试三件事：找到常用译本、听完一章、第二天接着读。哪一步最费力，往往就决定了哪个 App 更适合你。",
      "與其按功能數量挑選，不如拿一段熟悉的經文試三件事：找到常用譯本、聽完一章、第二天接著讀。哪一步最費力，往往就決定了哪個 App 更適合你。",
      "Take a familiar passage and try three tasks: find your preferred translation, listen to a chapter and resume the next day. Choose the app that makes the task you repeat most often easiest."
    ],
    tip: [
      "出门前打开飞行模式再试一次。经文、音频和注释可能需要分别下载，能离线读文字不等于能离线听。",
      "出門前開啟飛航模式再試一次。經文、音訊和註釋可能需要分別下載，能離線讀文字不等於能離線聽。",
      "Try airplane mode before travelling. Text, audio and notes may require separate downloads; offline reading does not guarantee offline playback."
    ],
    picks: {
      "youversion-bible": ["用短计划开始，给想再读的经文加书签。","用短計畫開始，給想再讀的經文加書籤。","Start with a short plan and bookmark passages to revisit."],
      "wedevote-bible": ["通勤听音频，回家后切换译本细读。","通勤聽音訊，回家後切換譯本細讀。","Listen on the commute and compare translations at home."],
      "jingdu-bible": ["对照译本，再用原文词典查一个反复出现的词。","對照譯本，再用原文詞典查一個反覆出現的詞。","Compare versions, then look up a repeated word in the original-language dictionary."],
      "life-builds": ["先读上下文，再沿串珠找相关段落，最后看注解。","先讀上下文，再沿串珠找相關段落，最後看註解。","Read the context, follow related passages, then consult notes."],
      "bible-is": ["适合想连续听一卷书的人，先试听所选语言的录音。","適合想連續聽一卷書的人，先試聽所選語言的錄音。","Sample the recording in your language before listening through a book."],
      "bible-app-for-kids": ["看完互动故事，请孩子复述，再一起读对应经文。","看完互動故事，請孩子複述，再一起讀對應經文。","Ask children to retell an interactive story before reading the passage together."]
    }
  },
  {
    path: "/topics/free-theology-courses", category: 2,
    title: ["免费中文神学课程：从哪里开始？","免費中文神學課程：從哪裡開始？","Free theology courses in Chinese: where to start"],
    intro: [
      "第一次学神学，可以从一个问题开始：我们为什么相信圣经？喜欢听课，先听一段中文解经录音；想按顺序学习，跟着课程表读；如果要带小组，可以先看看讲义里的讨论题。",
      "第一次學神學，可以從一個問題開始：我們為什麼相信聖經？喜歡聽課，先聽一段中文解經錄音；想按順序學習，跟著課程表讀；如果要帶小組，可以先看看講義裡的討論題。",
      "Start with one question: Why trust the Bible? Try a recorded Bible commentary in Chinese, follow a structured course if you prefer a syllabus, or use a lesson outline to prepare a group discussion."
    ],
    tip: [
      "第一周只选一课，第二周试着不用笔记讲给别人听。这里的免费指学习内容，不代表学分、证书或学位免费，报名时请核对课程要求。",
      "第一週只選一課，第二週試著不用筆記講給別人聽。這裡的免費指學習內容，不代表學分、證書或學位免費，報名時請核對課程要求。",
      "Choose one lesson for week one. In week two, explain it to someone without notes. Free learning materials do not imply free credits, certificates or degrees. Check enrolment terms separately."
    ],
    picks: {
      "bible-project": ["动画导读｜先看一卷书的概览动画，记下全书的分段，再读第一章，找出贯穿全卷的主题。","動畫導讀｜先看一卷書的概覽動畫，記下全書的分段，再讀第一章，找出貫穿全卷的主題。","Animated overview · Watch a book overview, sketch its structure and look for its main theme in the opening chapter."],
      "dao-voices": ["逐章研经｜在「读经」里选一卷书，先读一章，再听对应的解经录音。遇到难懂的经节，再到「研经」里查考。","逐章研經｜在「讀經」裡選一卷書，先讀一章，再聽對應的解經錄音。遇到難懂的經節，再到「研經」裡查考。","Chapter study · Choose a book under 读经. Read a chapter before listening to the commentary, then explore difficult passages under 研经."],
      "liangyou-theological-seminary": ["系统学习｜初学者可从「启航课程」开始。先看课程表，选一科按次序收听，每课记下一个想继续查考的问题。","系統學習｜初學者可從「啟航課程」開始。先看課程表，選一科按次序收聽，每課記下一個想繼續查考的問題。","Structured study · Start with the introductory 啟航課程 track. Pick one subject, listen in sequence and note a question after each lesson."],
      "9marks-core-seminars": ["小组学习｜打开「系统神学」，从第一讲《我们为什么要学习神学》开始。小组讨论时，试着用生活中的例子回答这个问题。","小組學習｜打開「系統神學」，從第一講《我們為什麼要學習神學》開始。小組討論時，試著用生活中的例子回答這個問題。","Group study · Open 系统神学 and read the first lesson on why we study theology. Ask each person for one example from daily life."],
      "shepherds-global-classroom": ["带领训练｜选一课中文门徒训练教材，预备两个能让组员开口的问题。","帶領訓練｜選一課中文門徒訓練教材，預備兩個能讓組員開口的問題。","Leading others · Use a Chinese discipleship lesson to prepare two open questions for your group."]
    }
  }
];

const tagged = (site, id) => site.tags.some(tag => tag.id === id);
const card = site => ({ slug: site.slug, name: resourceName(site), logoPath: site.logoPath, note: site.shortDescription });

export function editorial(sites, locale) {
  const i = locales.indexOf(locale);
  const links = guides.map(g => ({ path: g.path, title: g.title[i], category: g.category }));
  const topics = guides.map((g, index) => {
    const items = [];
    for (const [slug, notes] of Object.entries(g.picks)) {
      const site = sites.get(slug);
      if (!site) continue;
      // The selected lessons are free even where the host has no site-wide pricing tag.
      if (g.category === 2 && (!tagged(site, 1) || tagged(site, 22))) continue;
      const item = { ...card(site), note: notes[i] };
      if (g.category === 1) {
        const status = site.mainlandAccessStatus;
        if (!["ACCESSIBLE", "PARTIAL"].includes(status)) continue;
        item.partial = status === "PARTIAL";
      }
      items.push(item);
    }
    return { ...links[index], intro: g.intro[i], tip: g.tip[i], items: items.sort((a,b) => Number(!!a.partial) - Number(!!b.partial)),
      links: links.filter(link => link.path !== g.path) };
  });

  // Score once per pair at publication, never during a visitor request.
  const words = new Intl.Segmenter(locale, { granularity: "word" });
  const frequency = new Map();
  const entries = [...sites.values()].map(site => ({
    terms: new Set([...words.segment((resourceName(site) + " " + site.shortDescription).toLowerCase())]
      .filter(word => word.isWordLike && word.segment.length > 1).map(word => word.segment)),
    site, categories: site.categories.map(c => c.id), tags: site.tags.map(t => t.id),
    language: tagged(site, locale === "en" ? 3 : 1) ? 2 : Number(tagged(site, 5))
  }));
  for (const { terms } of entries) {
    for (const term of terms) frequency.set(term, (frequency.get(term) ?? 0) + 1);
  }
  const related = Object.create(null);
  for (const source of entries) {
    const matches = links.filter(link => source.categories.includes(link.category));
    const ranked = [];
    for (const target of entries) {
      const { site, categories, tags, language } = target;
      if (source === target || !categories.some(id => source.categories.includes(id))) continue;
      const purpose = guides.some(g => Object.hasOwn(g.picks, source.site.slug) && Object.hasOwn(g.picks, site.slug));
      const shared = tags.filter(id => id >= 12 && id <= 15 && source.tags.includes(id)).length;
      const access = locale === "en" ? 0 : site.mainlandAccessStatus === "ACCESSIBLE" ? 4 : site.mainlandAccessStatus === "PARTIAL" ? 2 : 0;
      let similarity = 0;
      for (const term of target.terms) {
        if (source.terms.has(term)) similarity += Math.log(entries.length / frequency.get(term));
      }
      const sameRegion = tags.some(id => id >= 6 && id <= 11 && source.tags.includes(id));
      const score = language * 15 + Number(purpose) * 22 + Number(categories[0] === source.categories[0]) * 8
        + Math.min(similarity * 3, 35) + Number(sameRegion) * 6 + Number(tags.includes(24) && source.tags.includes(24)) * 10
        + shared * 5 + access + Number(site.featured);
      ranked.push({ site, score });
    }
    ranked.sort((a,b) => b.score - a.score || Math.abs(a.site.id - source.site.id) - Math.abs(b.site.id - source.site.id) || a.site.id - b.site.id);
    related[source.site.slug] = { items: ranked.slice(0,4).map(row => card(row.site)), links: matches };
  }
  return { topics, related };
}
