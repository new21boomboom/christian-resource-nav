import type { Locale } from "./locales";

// Public UI strings, translated independently of the language of linked resources.
const copy = {
  "语言切换": ["語言切換", "Site language"],
  "基督教资源导航": ["基督教資源導航", "Christian Resource Guide"],
  "首页": ["首頁", "Home"],
  "搜索网站、课程、软件或关键词…": ["搜尋網站、課程、軟體或關鍵字…", "Search sites, courses, apps, or keywords…"],
  "搜索资源": ["搜尋資源", "Search resources"],
  "搜索": ["搜尋", "Search"],
  "资源分类": ["資源分類", "Resource categories"],
  "圣经与查经": ["聖經與查經", "Bible & Study"],
  "在线学习": ["線上學習", "Online Learning"],
  "教会与机构": ["教會與機構", "Churches & Organizations"],
  "神学院校": ["神學院校", "Seminaries"],
  "APP与软件": ["APP與軟體", "Apps & Software"],
  "媒体与社区": ["媒體與社群", "Media & Community"],
  "赞美诗歌": ["讚美詩歌", "Worship Music"],
  "圣经课程、神学教育、电子书与教会历史资料": ["聖經課程、神學教育、電子書與教會歷史資料", "Bible courses, theology, e-books, and church history"],
  "在线圣经、原文工具、注释与研经资源": ["線上聖經、原文工具、註釋與研經資源", "Online Bibles, original-language tools, and commentaries"],
  "教会、宗派、宣教和跨机构资源": ["教會、宗派、宣教與跨機構資源", "Churches, denominations, missions, and ministries"],
  "神学院、大学神学系与院校相关资源": ["神學院、大學神學系與院校相關資源", "Seminaries, university theology departments, and related resources"],
  "圣经APP、桌面软件和在线工具": ["聖經 App、桌面軟體與線上工具", "Bible apps, desktop software, and online tools"],
  "新闻、电视、播客和交流社区": ["新聞、電視、Podcast 與交流社群", "News, television, podcasts, and communities"],
  "赞美敬拜、诗歌目录与会众歌唱资源": ["讚美敬拜、詩歌目錄與會眾歌唱資源", "Worship music, hymn catalogs, and congregational singing"],
  "语言": ["語言", "Language"], "所在地区": ["所在地區", "Region"],
  "资源形式": ["資源形式", "Format"], "来源性质": ["來源性質", "Source"], "费用": ["費用", "Cost"],
  "中文": ["中文", "Chinese"], "英文": ["英文", "English"], "多语言": ["多語言", "Multilingual"],
  "中国大陆": ["中國大陸", "Mainland China"], "港澳台": ["港澳臺", "Hong Kong, Macao & Taiwan"], "北美": ["北美", "North America"], "欧洲": ["歐洲", "Europe"], "亚洲其他": ["亞洲其他", "Other Asia"], "国际": ["國際", "International"],
  "网站": ["網站", "Website"], "在线工具": ["線上工具", "Online Tool"], "APP": ["APP", "App"], "桌面软件": ["桌面軟體", "Desktop Software"],
  "官方": ["官方", "Official"], "机构": ["機構", "Organization"], "个人": ["個人", "Individual"], "开源项目": ["開放原始碼專案", "Open Source"],
  "免费": ["免費", "Free"], "部分免费": ["部分免費", "Partly Free"], "付费": ["付費", "Paid"], "未确认": ["未確認", "Unconfirmed"],
  "大陆可直连": ["大陸可直連", "Direct in Mainland China"], "大陆部分直连": ["大陸部分直連", "Partial in Mainland China"], "大陆不可直连": ["大陸不可直連", "No Direct Access in Mainland China"], "未测试": ["未測試", "Not Tested"], "其它": ["其他", "Other"],
  "可否直连": ["可否直連", "Mainland China Access"], "尚未探测": ["尚未探測", "Not Checked"], "在线": ["線上", "Online"], "不可用": ["無法連線", "Offline"], "探测时间": ["探測時間", "Checked at"], "管理员标记": ["管理員標記", "Set by admin"],
  "清除全部筛选": ["清除所有篩選", "Clear all filters"], "查看更多": ["顯示更多", "More filters"], "收起标签": ["收起標籤", "Fewer filters"], "已选择": ["已選擇", "Selected"], "筛选": ["篩選", "Filters"],
  "排序方式": ["排序方式", "Sort by"], "编辑排序": ["編輯排序", "Curated order"], "最近收录": ["最近收錄", "Recently added"], "最近探测": ["最近探測", "Recently checked"], "名称排序": ["名稱排序", "Name"],
  "资源库": ["資源庫", "Resource library"],
  "筛选结果": ["篩選結果", "Filtered Resources"], "全部资源": ["所有資源", "All Resources"], "个结果": ["個結果", "results"], "个结果（单数）": ["個結果", "result"],
  "暂时没有读到资源": ["暫時無法讀取資源", "Resources couldn’t load"], "读取数据失败": ["無法讀取資料，請重試。", "Couldn’t load the resources. Please try again."], "没有找到匹配资源": ["找不到符合條件的資源", "No matching resources"], "试试减少筛选条件，或换一个关键词。": ["請試著減少篩選條件，或換一個關鍵字。", "Try fewer filters or a different search term."], "清除筛选": ["清除篩選", "Clear filters"],
  "开放API": ["開放 API", "Public API"], "关于本站": ["關於本站", "About AiFamily"], "关于": ["關於", "About"], "筛选资源": ["篩選資源", "Filter resources"], "关闭筛选": ["關閉篩選", "Close filters"], "移动端导航": ["行動版導覽", "Mobile navigation"], "回到页面顶部": ["回到頁面頂端", "Back to the top of the page"], "回到顶部": ["回到頂端", "Top"],
  "推荐": ["推薦", "Featured"], "返回导航": ["返回導覽", "Back to directory"], "前往官方网站": ["前往官方網站", "Visit official site"], "资源介绍": ["資源介紹", "About this resource"], "资源配图": ["資源配圖", "Resource preview"], "图片": ["圖片", "Image"], "已缩放": ["已縮放", "Resized"], "下载应用": ["下載應用程式", "Download the app"], "即将访问外部网站": ["即將前往外部網站", "You’re leaving AiFamily"], "本站只提供介绍和链接。外部网站的内容、隐私政策和服务条款由相应运营方负责。": ["本站只提供介紹和連結。外部網站的內容、隱私權政策和服務條款由各該網站的營運者負責。", "We provide descriptions and links only. The linked site’s operator is responsible for its content, privacy policy, and terms."],
  "资源信息": ["資源資訊", "Resource information"], "分类与标签": ["分類與標籤", "Categories & tags"], "网站在线状态": ["網站連線狀態", "Website status"], "正在读取资源…": ["正在讀取資源…", "Loading resource…"], "没有找到这个网站": ["找不到這個網站", "Resource not found"], "没有找到这个资源": ["找不到這項資源", "Resource not found"],
  "留言": ["留言", "Comments"], "留言正文": ["留言", "Comment"], "名字": ["名字", "Name"], "人机验证": ["真人驗證", "Verification"], "请输入图中 6 位数字": ["請輸入圖中的 6 位數字", "Enter the 6 digits"], "六位数字验证码": ["六位數字驗證碼", "Six-digit CAPTCHA"], "加载验证码…": ["正在載入驗證碼…", "Loading CAPTCHA…"], "换一张": ["換一張", "New code"], "获取验证码": ["取得驗證碼", "Get code"], "正在提交…": ["正在送出…", "Submitting…"], "提交留言": ["送出留言", "Post comment"], "已公开留言": ["已公開留言", "Published comments"], "还没有公开留言。": ["目前沒有公開留言。", "No published comments yet."], "正在加载留言…": ["正在載入留言…", "Loading comments…"], "留言加载失败。": ["無法載入留言。", "Couldn’t load comments."], "加载中…": ["載入中…", "Loading…"], "重试": ["重試", "Retry"], "查看更多留言": ["顯示更多留言", "Load more comments"],
  "验证码请求过于频繁，请稍后再试": ["驗證碼請求過於頻繁，請稍後再試。", "Too many CAPTCHA requests. Please try again later."],
  "验证码加载失败，请重试": ["無法載入驗證碼，請重試。", "Couldn’t load the CAPTCHA. Please try again."], "请填写名字和留言正文": ["請填寫名字和留言正文。", "Enter your name and a comment."], "留言已提交，审核通过后会在这里显示": ["留言已送出，審核通過後會在這裡顯示。", "Comment submitted. It will appear here after moderation."], "留言提交失败，请稍后再试": ["留言未能送出，請稍後再試。", "Couldn’t submit your comment. Please try again."], "验证失败或已过期，请换一张验证码": ["驗證失敗或已過期，請換一張驗證碼。", "That code is incorrect or expired. Please get a new one."], "你已提交过相同留言": ["你已送出過相同的留言。", "You’ve already submitted this comment."], "请检查留言内容和验证码": ["請檢查留言內容和驗證碼。", "Please check your comment and verification code."],
  "在爱之家可以做什么": ["在愛之家可以做什麼", "What you can do on AiFamily"],
  "找到需要的资源": ["找到需要的資源", "Find the resources you need"],
  "你可以按分类和语言慢慢浏览，也可以直接搜索。想查一段经文、为小组找一门课程，或找一首熟悉的诗歌，都可以从这里开始。": ["你可以依分類和語言慢慢瀏覽，也可以直接搜尋。想查一段經文、為小組找一門課，或找一首熟悉的詩歌，都可以從這裡開始。", "Browse by category and language, or search directly. Start here to look up a passage, find a course for your small group, or rediscover a familiar hymn."],
  "出发前看一眼": ["前往之前先看一眼", "Check before you go"],
  "资源卡片标有最近一次探测的结果和时间，并单独标注可否直连。探测反映当时的网络，实际体验会因你所在的地方和网络而异。": ["資源卡片標有最近一次探測的結果和時間，並另標註可否直連。探測結果反映當時的網路狀況，實際體驗會因你所在的地方和網路而異。", "Cards show the latest website check and whether the site can be reached directly from mainland China. Your experience may vary with your location and network."],
  "到资源方的网站继续": ["到資源提供者的網站繼續", "Continue on the original site"],
  "点进详情页，可以先读一读介绍，再前往资源方的网站。课程、文章、音视频和软件下载均由各资源方提供。": ["點進詳情頁，可以先讀一讀介紹，再前往資源提供者的網站。課程、文章、影音和軟體下載均由各資源提供者提供。", "Read a short introduction, then follow the link to the original site. The resource providers, not AiFamily, host the courses, articles, media, and downloads."],
  "把有帮助的资源分享出去": ["把有幫助的資源分享出去", "Share what helps you"],
  "我们会继续整理和维护链接。愿你在这里找到一点帮助，也愿你把用得上的资源分享给有需要的人。": ["我們會繼續整理和維護連結。願你在這裡找到一點幫助，也願你把用得上的資源分享給有需要的人。", "We’ll keep organizing and maintaining these links. We hope you find something helpful here and share it with someone who might need it."],
  "愿我们彼此扶持": ["願我們彼此扶持", "May we encourage one another"],
  "这些链接来自不同的教会、机构和作者。愿你带着分辨的心阅读，按自己的需要选用，也把领受的鼓励带给身边的人。": ["這些連結來自不同的教會、機構和作者。願你帶著分辨的心閱讀，依自己的需要選用，也把領受的鼓勵帶給身邊的人。", "These links come from different churches, organizations, and authors. Read with discernment, choose what is useful to you, and pass on the encouragement you receive."],
  "收录圣经、课程、教会、院校、软件与媒体资源的轻量导航。": ["收錄聖經、課程、教會、院校、軟體與媒體資源的簡易導覽。", "A directory of Bible resources, courses, churches, seminaries, apps, and Christian media."],
} satisfies Record<string, readonly [string, string]>;

export function publicText(locale: Locale) {
  const translations: Record<string, readonly [string, string]> = copy;
  return (key: string) => {
    if (locale === "zh-Hans") return key === "留言正文" ? "留言" : key;
    return Object.hasOwn(translations, key) ? translations[key][locale === "en" ? 1 : 0] : key;
  };
}

export function brandName(name: string, locale: Locale) {
  if (name === "爱之家" || name === "AiFamily-爱之家") return locale === "en" ? "AiFamily" : name.replace("爱", locale === "zh-Hant" ? "愛" : "爱");
  return name;
}

export const aboutIntroductions = {
  "zh-Hant": "歡迎來到愛之家。我們把散落在各處的基督教資源整理在一起。無論你想讀經、找一門課、認識教會和神學院，還是想聽一首詩歌、找個合用的聖經 App，都可以從這裡慢慢找起。\n\n也許你只是想讀一段經文，也許你正為家人或小組尋找材料。願這份小小的目錄讓你少花一點時間找連結，多留一點時間讀神的話，也把所領受的鼓勵分享給別人。",
  en: "Welcome to AiFamily. We bring Christian resources from across the web together in one place. Whether you’re looking for a Bible passage, a course, a church or seminary, a worship song, or a Bible app, this is a place to start.\n\nYou may simply want to read Scripture, or you may be looking for something to share with your family or small group. We hope this little directory leaves you more time to read God’s Word and pass on the encouragement you find there.",
};

export const verses = {
  "zh-Hans": {
    light: ["你的话是我脚前的灯，是我路上的光。", "诗篇 119:105（和合本）"],
    serve: ["各人要照所得的恩赐彼此服事，作　神百般恩赐的好管家。", "彼得前书 4:10（和合本）"],
    encourage: ["所以，你们该彼此劝慰，互相建立，正如你们素常所行的。", "帖撒罗尼迦前书 5:11（和合本）"],
    love: ["亲爱的，我们应当彼此相爱，因为爱是从神那里来的。凡是爱人的，都是从神生的，并且认识神。", "约翰一书 4:7"],
  },
  "zh-Hant": {
    light: ["你的話是我腳前的燈，是我路上的光。", "詩篇 119:105（和合本）"],
    serve: ["各人要照所得的恩賜彼此服事，作　神百般恩賜的好管家。", "彼得前書 4:10（和合本）"],
    encourage: ["所以，你們該彼此勸慰，互相建立，正如你們素常所行的。", "帖撒羅尼迦前書 5:11（和合本）"],
    love: ["親愛的，我們應當彼此相愛，因為愛是從神那裡來的。凡是愛人的，都是從神生的，並且認識神。", "約翰一書 4:7"],
  },
  en: {
    light: ["Your word is a lamp to my feet, and a light for my path.", "Psalm 119:105 (WEB)"],
    serve: ["As each has received a gift, employ it in serving one another, as good managers of the grace of God in its various forms.", "1 Peter 4:10 (WEB)"],
    encourage: ["Therefore exhort one another, and build each other up, even as you also do.", "1 Thessalonians 5:11 (WEB)"],
    love: ["Beloved, let’s love one another, for love is of God; and everyone who loves has been born of God and knows God.", "1 John 4:7 (WEB)"],
  },
} as const;
