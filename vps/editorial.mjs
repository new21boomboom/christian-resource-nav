import { locales } from "../src/lib/i18n/locales";
import { resourceName } from "../src/lib/i18n/resource-name";

export const guides = [
  {
    path: "/topics/bible-in-china", category: 1,
    title: ["中国大陆可直连的在线圣经", "中國大陸可直連的線上聖經", "Reading the Bible online in mainland China"],
    intro: [
      "小组读经前，先让大家用手机打开同一章，核对译本和节号。只想跟读，选按书卷翻页的入口；需要讨论措辞，再打开第二个译本。下面按本站记录分组，实际访问因网络而异。",
      "小組讀經前，先讓大家用手機開啟同一章，核對譯本和節號。只想跟讀，選按書卷翻頁的入口；需要討論措辭，再開啟第二個譯本。以下按本站紀錄分組，實際連線因網路而異。",
      "Before a group reading, ask everyone to open the same chapter on their phones and check the translation and verse numbers. Start with a book index; add a parallel text when wording matters. Access labels refer to the main entry we monitor, not every language or audio link."
    ],
    tip: [
      "建议收藏两个不同网站的文字版入口。页面能打开不代表音频也能播放，聚会前最好用现场网络试读一章。",
      "建議收藏兩個不同網站的文字版入口。頁面能開啟不代表音訊也能播放，聚會前最好用現場網路試讀一章。",
      "Bookmark text editions on two different sites. A page may load even when the audio does not. Try a chapter on the venue’s network before the meeting."
    ],
    picks: {
      "hangzhou-church-online-bible": ["知道书卷和章数时，从新旧约目录进入，不必先输入经文。","知道書卷和章數時，從新舊約目錄進入，不必先輸入經文。","Start with the Old or New Testament index if you already know the chapter."],
      "godsj-online-bible": ["从和合本读起，再查新译本或吕振中译本，比较一句话的不同译法。","從和合本讀起，再查新譯本或呂振中譯本，比較一句話的不同譯法。","Compare the Chinese Union Version with the Chinese New Version or Lü Zhenzhong’s translation."],
      "god66-bible": ["只记得一句话时，先搜几个关键词，再回到整章阅读。","只記得一句話時，先搜尋幾個關鍵詞，再回到整章閱讀。","Find a remembered phrase by keyword, then read the whole chapter."],
      "bible-gateway": ["中英文小组可用平行阅读，对照同一段经文。","中英文小組可用平行閱讀，對照同一段經文。","Use parallel reading for a bilingual group studying the same passage."],
      "only-bible": ["先听一遍，再对照文字查找没听清的句子。","先聽一遍，再對照文字查找沒聽清的句子。","Listen first, then check unfamiliar phrases against the text."],
      "biblenow": ["从搜索结果进入经文，再切换译本，核对关键词。","從搜尋結果進入經文，再切換譯本，核對關鍵詞。","Search for a verse and switch translations to check a key term."],
      "youversion-bible": ["平日按计划读经，聚会时也可直接打开所读章节。","平日按計畫讀經，聚會時也可直接開啟所讀章節。","Follow a daily plan between meetings and open the assigned passage together."]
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
      "第一次学神学，可以从一个问题开始：我们为什么相信圣经？喜欢听课，先听一堂中文主日学；想按顺序学习，跟着课程表读；如果要带小组，可以先看看讲义里的讨论题。",
      "第一次學神學，可以從一個問題開始：我們為什麼相信聖經？喜歡聽課，先聽一堂中文主日學；想按順序學習，跟著課程表讀；如果要帶小組，可以先看看講義裡的討論題。",
      "Start with one question: Why trust the Bible? Try a recorded Sunday school class in Chinese, follow a structured course if you prefer a syllabus, or use a lesson outline to prepare a group discussion."
    ],
    tip: [
      "第一周只选一课，第二周试着不用笔记讲给别人听。这里的免费指学习内容，不代表学分、证书或学位免费，报名时请核对课程要求。",
      "第一週只選一課，第二週試著不用筆記講給別人聽。這裡的免費指學習內容，不代表學分、證書或學位免費，報名時請核對課程要求。",
      "Choose one lesson for week one. In week two, explain it to someone without notes. Free learning materials do not imply free credits, certificates or degrees. Check enrolment terms separately."
    ],
    picks: {
      "bible-project": ["动画导读｜先看一卷书的概览动画，记下全书的分段，再读第一章，找出贯穿全卷的主题。","動畫導讀｜先看一卷書的概覽動畫，記下全書的分段，再讀第一章，找出貫穿全卷的主題。","Animated overview · Watch a book overview, sketch its structure and look for its main theme in the opening chapter."],
      "dao-voices": ["逐章研经｜在「读经」里选一卷书，先读一章，再听对应的解经录音。遇到难懂的经节，再到「研经」里查考。","逐章研經｜在「讀經」裡選一卷書，先讀一章，再聽對應的解經錄音。遇到難懂的經節，再到「研經」裡查考。","Chapter study · Choose a book under 读经. Read a chapter before listening to the commentary, then explore difficult passages under 研经."],
      "svca-sunday-school": ["教义入门｜在主日学目录找《基要真理》，从第一课《圣经论》开始。可以边听录音，边对照讲义里的经文。","教義入門｜在主日學目錄找《基要真理》，從第一課《聖經論》開始。可以邊聽錄音，邊對照講義裡的經文。","Foundations · Find 基要真理 in the Sunday school archive. Start with 聖經論 and follow the Scripture references in the outline as you listen."],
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
