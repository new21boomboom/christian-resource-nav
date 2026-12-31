import { guidePages, guideIndex, accessReport } from "../src/lib/guide-pages";
import { reportIntro } from "./mainland-report.mjs";
import { locales } from "../src/lib/i18n/locales";
import { resourceName } from "../src/lib/i18n/resource-name";

export const guides = [
  {
    ...guidePages[0],
    choices: [
      [["按章读", "按章讀", "Read by chapter"], "hangzhou-church-online-bible", "wedevote-bible", "life-builds"],
      [["中英对照", "中英對照", "Parallel text"], "godsj-online-bible", "chinese-bible-online", "bible-gateway"],
      [["听经", "聽經", "Listen"], "wordproject", "only-bible", "pengyou-lingting"],
    ],
    question: ["不装 App，怎么直接读圣经？", "不裝 App，怎麼直接讀聖經？", "Can I read without installing an app?"],
    answer: ["在「可直连」中选一个网站，点「访问官网」，再按书卷和章数找经文。聚会前可以把常读的章节存为浏览器书签。", "在「可直連」中選一個網站，點「訪問官網」，再按書卷和章數找經文。聚會前可以把常讀的章節存為瀏覽器書籤。", "Choose a reader under Direct and follow the website link. Find a book and chapter, then bookmark that chapter before your group meets."],
    intro: [
      "只想读一章，选按书卷排列的读经网站。记不清经文出处，选能搜关键词的。和朋友一起读英文圣经，可以找支持中英对照的网站。下面按中国大陆的直连情况分组。",
      "只想讀一章，選按書卷排列的讀經網站。記不清經文出處，選能搜尋關鍵詞的。和朋友一起讀英文聖經，可以找支援中英對照的網站。下方按中國大陸的直連情況分組。",
      "Choose a book index to read a chapter, keyword search to find a verse or parallel text for a bilingual group. Readers are grouped by network access in mainland China."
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
      "chinese-standard-bible": ["点「开始阅读」进入中文标准译本。可以切换简繁体、并排对照译本，也能调慢朗读速度。","點「開始閱讀」進入中文標準譯本。可以切換簡繁體、並排對照譯本，也能調慢朗讀速度。","Choose 开始阅读 for the Chinese Standard Bible. Switch scripts, compare translations or slow down the narration."],
      "only-bible": ["先听一遍，再对照文字查找没听清的句子。","先聽一遍，再對照文字查找沒聽清的句子。","Listen first, then check unfamiliar phrases against the text."],
      "biblenow": ["从搜索结果进入经文，再切换译本，核对关键词。","從搜尋結果進入經文，再切換譯本，核對關鍵詞。","Search for a verse and switch translations to check a key term."],
      "wedevote-bible": ["从网页版进入和合本，切换书卷和章节，按需要选择其他译本。","從網頁版進入和合本，切換書卷和章節，按需要選擇其他譯本。","Open the Chinese Union Version in the web reader, then choose a book, chapter or another translation."],
      "youversion-bible": ["平日按计划读经，聚会时也可直接打开所读章节。","平日按計畫讀經，聚會時也可直接開啟所讀章節。","Follow a daily plan between meetings and open the assigned passage together."],
      "chinese-bible-online": ["输入记得的几个字查找经文，点 NIV 或 KJV 就能在中文下方看到英文。","輸入記得的幾個字查找經文，點 NIV 或 KJV 就能在中文下方看到英文。","Search a Chinese phrase, then select NIV or KJV to show English beneath each verse."],
      "wordproject": ["选一章，跟着普通话录音读。遇到不认识的字，可以查拼音版。","選一章，跟著普通話錄音讀。遇到不認識的字，可以查拼音版。","Read along with Mandarin audio and check the Pinyin edition for pronunciation."],
      "qimiaoshengjing": ["打开一章，点经文旁的「串珠」查看相关经节。也可切换到英文 KJV 串珠。","開啟一章，點經文旁的「串珠」查看相關經節。也可切換到英文 KJV 串珠。","Open the 串珠 buttons beside a verse for cross-references in Chinese or the English KJV."],
      "ezra-encyclopedia-bible": ["并排阅读不同译本，遇到不熟悉的人名、地名，可以接着查背景和原文字义。","並排閱讀不同譯本，遇到不熟悉的人名、地名，可以接著查背景和原文字義。","Compare translations alongside original-language notes and background on people and places."],
      "step-bible": ["点选经文中的词，查看对应的希伯来文或希腊文，再找这个词在别处怎么用。","點選經文中的詞，查看對應的希伯來文或希臘文，再找這個詞在別處怎麼用。","Select a word to see the Hebrew or Greek behind it and find other passages that use it."],
      "life-builds": ["按章阅读中文圣经，沿串珠查相关经文，再看注解。","按章閱讀中文聖經，沿串珠查相關經文，再看註解。","Read in Chinese with cross-references and notes."],
      "yanjinggongju": ["把中文译本和原文辞典放在一起查，读完经文再参考注释。","把中文譯本和原文辭典放在一起查，讀完經文再參考註釋。","Read a Chinese translation alongside a lexicon, then consult the commentary."],
      "sparks-bible": ["阅读不同译本，查阅原文字义和研经资料。","閱讀不同譯本，查閱原文字義和研經資料。","Explore translations alongside original-language and study tools."],
      "worldwide-bible-society": ["浏览在线译本或按读经计划阅读。","瀏覽線上譯本或按讀經計畫閱讀。","Browse online editions or follow a reading plan."],
      "recovery-version": ["按书卷或关键词查找恢复本经文。页面中的纲目和注解是研读资料，不属于经文。","按書卷或關鍵詞查找恢復本經文。頁面中的綱目和註解是研讀資料，不屬於經文。","Browse the Recovery Version by book or keyword. Its outlines and notes are separate from the biblical text."],
      "messiah-reformed-theology": ["选择在线读经入口，搭配中文神学资料查阅。","選擇線上讀經入口，搭配中文神學資料查閱。","Use the online Bible alongside Chinese theology resources."],
      "baibaoshu": ["需要用读屏软件听经，可以从「听读圣经」进入；想听人讲解，可选陪读播客。","需要用讀屏軟體聽經，可以從「聽讀聖經」進入；想聽人講解，可選陪讀播客。","Choose the screen-reader-friendly Bible section for accessible reading or try the companion podcast."],
      "pengyou-lingting": ["可选中英文圣经文字和音频，适合一边听一边核对经文。","可選中英文聖經文字和音訊，適合一邊聽一邊核對經文。","Follow Chinese or English Bible text while listening to the recording."],
      "dao-voices": ["从「读经」总目录选书卷，按章收听，读完后可转到「研经」查看讲解。","從「讀經」總目錄選書卷，按章收聽，讀完後可轉到「研經」查看講解。","Listen by chapter under 读经 and switch to 研经 for study materials."],
      "haomuren": ["按书卷找和合本朗诵。想接着听讲解，可选同一卷书的查经系列。","按書卷找和合本朗誦。想接著聽講解，可選同一卷書的查經系列。","Listen to the Chinese Union Version by book, then look for an audio study on the same book."],
      "bandu-bible": ["首页有当天的经文和默想问题。想自己选一卷书，从「圣经」进入。","首頁有當天的經文和默想問題。想自己選一卷書，從「聖經」進入。","Read the daily passage and reflection questions or choose a book under 圣经."],
      "h-land": ["从社区首页进入「电子圣经」，读经时也可以使用灵修和听道笔记。","從社群首頁進入「電子聖經」，讀經時也可以使用靈修和聽道筆記。","Find the electronic Bible on the community site alongside devotional and sermon notes."],
      "the-historic-faith": ["在课程之外，还可以使用有声圣经和原文查经工具。","在課程之外，還可以使用有聲聖經和原文查經工具。","Explore the audio Bible and original-language tools alongside the courses."],
      "biblepics": ["配合插画阅读经文，梳理人物和家谱。","配合插畫閱讀經文，梳理人物和家譜。","Explore illustrated passages and family trees."],
      "chinese-treasures-digital-bible-society": ["在「圣经」目录选和合本、新译本或吕振中版，也有拼音圣经和新约朗读。","在「聖經」目錄選和合本、新譯本或呂振中版，也有拼音聖經和新約朗讀。","Browse Chinese translations, a Pinyin edition and New Testament recordings in the Bible directory."],
      "bible-gateway": ["选择中文和英文译本并排阅读，适合双语小组核对同一段经文。","選擇中文和英文譯本並排閱讀，適合雙語小組核對同一段經文。","Use parallel reading for a bilingual group studying the same passage."],
      "bible-hub": ["以英文译本为主，可按节对照不同译法，再查希伯来文或希腊文。","以英文譯本為主，可按節對照不同譯法，再查希伯來文或希臘文。","Compare English translations verse by verse and consult the Hebrew or Greek text."],
      "blue-letter-bible": ["阅读英文圣经时，可通过 Strong 编号查找原文词义和其他用例。","閱讀英文聖經時，可透過 Strong 編號查找原文字義和其他用例。","Read in English and follow Strong’s numbers to definitions and other occurrences."],
      "bible-online-learner": ["已有原文基础，可以逐词读希伯来文旧约或希腊文新约，查看词形和语法。","已有原文基礎，可以逐詞讀希伯來文舊約或希臘文新約，查看詞形和語法。","Read the Hebrew Bible or Greek New Testament word by word with grammatical notes."],
      "uyghur-bible-society": ["提供现代维吾尔语新约和部分旧约经文，适合需要维吾尔语译本的读者。","提供現代維吾爾語新約和部分舊約經文，適合需要維吾爾語譯本的讀者。","Read the modern Uyghur New Testament and selected Old Testament texts."],
      "new-tibetan-bible": ["按语言选择藏文圣经译本与朗读。","按語言選擇藏文聖經譯本與朗讀。","Choose a Tibetan edition and audio reading."]
    }
  },
  {
    ...guidePages[1],
    choices: [
      [["读经计划", "讀經計畫", "Reading plans"], "youversion-bible"],
      [["听经", "聽經", "Audio"], "wedevote-bible", "bible-is"],
      [["查原文", "查原文", "Word study"], "jingdu-bible"],
    ],
    question: ["两款 App 都能读经，该怎么选？", "兩款 App 都能讀經，該怎麼選？", "How do I compare two Bible apps?"],
    answer: ["试着在两款 App 里找到同一节经文，切换到你常用的译本，再关掉重开。若是给长辈选，也让他们自己试试能不能放大字体、找到播放键。", "試著在兩款 App 裡找到同一節經文，切換到你常用的譯本，再關掉重開。若是給長輩選，也讓他們自己試試能不能放大字體、找到播放鍵。", "Find the same verse in both apps, switch to your usual translation and reopen each app. If you’re choosing for a relative, let them try enlarging the text and starting the audio."],
    intro: [
      "上下班路上听圣经，可以用微读圣经。查经时常要对照译本、查原文，试试精读圣经。要是每天不知道该读哪一段，YouVersion 里有现成的读经计划。",
      "上下班路上聽聖經，可以用微讀聖經。查經時常要對照譯本、查原文，試試精讀聖經。要是每天不知道該讀哪一段，YouVersion 裡有現成的讀經計畫。",
      "Try WeDevote Bible for listening on your commute or Jingdu Bible for comparing translations and looking up Hebrew and Greek words. If you’re unsure what to read each day, YouVersion has reading plans."
    ],
    tip: [
      "出门前打开飞行模式再试一次。经文、音频和注释可能需要分别下载，能离线读文字不等于能离线听。",
      "出門前開啟飛航模式再試一次。經文、音訊和註釋可能需要分別下載，能離線讀文字不等於能離線聽。",
      "Try airplane mode before travelling. Text, audio and notes may require separate downloads; offline reading does not guarantee offline playback."
    ],
    picks: {
      "youversion-bible": ["用短计划开始，给想再读的经文加书签。","用短計畫開始，給想再讀的經文加書籤。","Start with a short plan and bookmark passages to revisit."],
      "bandu-bible": ["读完当天的经文，照着默想问题想一想，再用背经练习复习。","讀完當天的經文，照著默想問題想一想，再用背經練習複習。","Reflect on the daily passage with a question, then review it with a memory exercise."],
      "wedevote-bible": ["通勤听音频，回家后切换译本细读。","通勤聽音訊，回家後切換譯本細讀。","Listen on the commute and compare translations at home."],
      "bible-is": ["适合想连续听一卷书的人，先试听所选语言的录音。","適合想連續聽一卷書的人，先試聽所選語言的錄音。","Sample the recording in your language before listening through a book."],
      "pengyou-lingting": ["想把听经和查经放在一起，可以先听中英文圣经，再找好牧人的经文解析。","想把聽經和查經放在一起，可以先聽中英文聖經，再找好牧人的經文解析。","Listen in Chinese or English, then look for the corresponding Good Shepherd Bible study."],
      "jingdu-bible": ["对照译本，再用原文词典查一个反复出现的词。","對照譯本，再用原文詞典查一個反覆出現的詞。","Compare versions, then look up a repeated word in the original-language dictionary."],
      "life-builds": ["先读上下文，再沿串珠找相关段落，最后看注解。","先讀上下文，再沿串珠找相關段落，最後看註解。","Read the context, follow related passages, then consult notes."],
      "zhunei-biblepro": ["手机上查词典和注释，备课时也有 Windows 和 Mac 版本可用。","手機上查詞典和註釋，備課時也有 Windows 和 Mac 版本可用。","Consult dictionaries and notes on your phone, or use the Windows and Mac editions at your desk."],
      "h-land-app": ["聚会时记听道笔记，平时把读经心得和祷告事项记在同一个应用里。","聚會時記聽道筆記，平時把讀經心得和禱告事項記在同一個應用程式裡。","Keep sermon notes, Bible reflections and prayer requests in one app."],
      "bible-app-for-kids": ["看完互动故事，请孩子复述，再一起读对应经文。","看完互動故事，請孩子複述，再一起讀對應經文。","Ask children to retell an interactive story before reading the passage together."]
    }
  },
  {
    ...guidePages[2],
    choices: [
      [["认识一卷书", "認識一卷書", "Book overview"], "bible-project"],
      [["逐章研经", "逐章研經", "Chapter study"], "dao-voices"],
      [["系统学习", "系統學習", "Structured course"], "liangyou-theological-seminary"],
    ],
    question: ["想带小组查经，需要先学完整套课程吗？", "想帶小組查經，需要先學完整套課程嗎？", "Do I need a full course to lead a Bible study?"],
    answer: ["可以先从这周要读的经文开始。用「圣经项目」了解整卷书的脉络，再听「道声」的逐章讲解。预备问题时，回到经文本身，看看组员能从哪一节找到答案。", "可以先從這週要讀的經文開始。用「聖經項目」了解整卷書的脈絡，再聽「道聲」的逐章講解。預備問題時，回到經文本身，看看組員能從哪一節找到答案。", "Start with this week’s passage. Watch a BibleProject book overview, then listen to the chapter study on Dao Voices. For each discussion question, identify a verse the group can return to."],
    intro: [
      "想系统学神学，可以从良友圣经学院的「启航课程」开始。读经时碰到难懂的地方，就到「道声」找出那一章，听听老师怎么讲。",
      "想有系統地學神學，可以從良友聖經學院的「啟航課程」開始。讀經時碰到難懂的地方，就到「道聲」找出那一章，聽聽老師怎麼講。",
      "For a structured introduction to theology in Chinese, start with Liangyou Theological Seminary’s 启航课程. If you’re stuck on a particular Bible chapter, look it up on Dao Voices and listen to the commentary."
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
      "laizhuangbei": ["信仰基础｜从「神学课程」里的《使徒信经》开始。想学怎样读懂一段经文，可以接着看《祂赐给我们圣经：释经学》。","信仰基礎｜從「神學課程」裡的《使徒信經》開始。想學怎樣讀懂一段經文，可以接著看《祂賜給我們聖經：釋經學》。","Foundations · Start with the Apostles’ Creed under 神学课程, then try the Chinese course on interpreting Scripture."],
      "9marks-core-seminars": ["小组学习｜打开「系统神学」，从第一讲《我们为什么要学习神学》开始。小组讨论时，试着用生活中的例子回答这个问题。","小組學習｜打開「系統神學」，從第一講《我們為什麼要學習神學》開始。小組討論時，試著用生活中的例子回答這個問題。","Group study · Open 系统神学 and read the first lesson on why we study theology. Ask each person for one example from daily life."],
      "reasonable-faith": ["信仰问答｜「神存在吗？」系列从人生的意义谈起。若你关心苦难与信仰的关系，可以直接看第六、七讲。","信仰問答｜「神存在嗎？」系列從人生的意義談起。若你關心苦難與信仰的關係，可以直接看第六、七講。","Apologetics · In the Chinese series 神存在吗？, start with the meaning of life or go straight to parts six and seven on suffering and evil."],
      "the-historic-faith": ["教会历史｜在中文课程目录里找早期教会的课程，配合尼西亚会议以前的教父著作，了解当时的基督徒怎样生活。","教會歷史｜在中文課程目錄裡找早期教會的課程，配合尼西亞會議以前的教父著作，了解當時的基督徒怎樣生活。","Church history · Pair the Chinese lessons on the early church with writings from before the Council of Nicaea."],
      "bible-study-downloads": ["查经课件｜《圣经的常见主题》按书卷编排。准备带查经时，可挑出本周要用的几页，先对照经文核实译文。","查經課件｜《聖經的常見主題》按書卷編排。準備帶查經時，可挑出本週要用的幾頁，先對照經文核實譯文。","Study slides · Select a few slides for this week’s passage from the Chinese collection 圣经的常见主题. Check the translation against Scripture before teaching."],
      "shepherds-global-classroom": ["带领训练｜选一课中文门徒训练教材，预备两个能让组员开口的问题。","帶領訓練｜選一課中文門徒訓練教材，預備兩個能讓組員開口的問題。","Leading others · Use a Chinese discipleship lesson to prepare two open questions for your group."],
      "charles-simeon-trust": ["释经讲道｜繁体中文的《首要原则》可以免费修读。选一段经文，跟着课程划分段落，试着用一句话说出重点。","釋經講道｜繁體中文的《首要原則》可以免費修讀。選一段經文，跟著課程劃分段落，試著用一句話說出重點。","Preaching · Take the free Traditional Chinese course 首要原則. Trace the structure of a passage and express its main point in one sentence."]
    }
  }
];

export const topicPaths = [guideIndex.path, ...guidePages.map(g => g.path), accessReport.path];

const tagged = (site, id) => site.tags.some(tag => tag.id === id);
const card = site => ({ slug: site.slug, name: resourceName(site), logoPath: site.logoPath, note: site.shortDescription });

export function editorial(sites, locale) {
  const i = locales.indexOf(locale);
  const links = guides.map(g => ({ path: g.path, title: g.title[i], category: g.category }));
  const directory = { path: guideIndex.path, title: guideIndex.title[i] };
  const report = { path: accessReport.path, title: accessReport.title[i] };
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
    const choices = g.choices.flatMap(([label, ...slugs]) => {
      const match = slugs.map(slug => items.find(item => item.slug === slug && !item.partial)).find(Boolean);
      return match ? [{ label: label[i], slug: match.slug, name: match.name }] : [];
    });
    return { ...links[index], choices, intro: g.intro[i], question: g.question[i], answer: g.answer[i], tip: g.tip[i], items: items.sort((a,b) => Number(!!a.partial) - Number(!!b.partial)),
      links: [...links.filter(link => link.path !== g.path), report] };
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
  const index = { ...directory, directory: true, items: [], links: [...topics.map(({ path, title, intro }) => ({ path, title, intro })), { ...report, intro: reportIntro[i] }],
    intro: ["想用浏览器读圣经、挑一款手机 App，还是找一门中文课程？从你想做的事开始。", "想用瀏覽器讀聖經、挑一款手機 App，還是找一門中文課程？從你想做的事開始。", "Find a Chinese Bible reader, choose an app or start a theology course in Chinese."][i] };
  return { index, topics, related };
}
