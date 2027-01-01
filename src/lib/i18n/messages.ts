import type { Locale } from "./locales";

// Public UI strings, translated independently of the language of linked resources.
export const catalogIntro = "恩典导航是一个侧重中文的基督教资源导航网站，收录圣经与查经工具、赞美诗歌、在线课程、华人教会、神学院、基督教媒体和应用。";
export const catalogTitle = "中文基督教资源导航 · 圣经查经、赞美诗歌与神学课程";
export const catalogDescription = "恩典导航人工整理中文基督教资源，收录在线圣经、查经工具、赞美诗歌、神学课程、华人教会、神学院、媒体和应用。可按语言、地区和大陆直连情况筛选，并查看网站在线状态。";

const copy = {
  "感谢您的分享。为防范黑客攻击，每个 IP 每小时最多提交 3 批。每批可推荐多个网站。": ["感謝您的分享。為防範駭客攻擊，每個 IP 每小時最多提交 3 批。每批可推薦多個網站。", "Thank you for sharing. To help prevent abuse, each IP address can submit up to 3 batches per hour. Each batch can include multiple websites."],
  "网站 {n}": ["網站 {n}", "Website {n}"], "移除": ["移除", "Remove"], "再添加一个网站": ["再新增一個網站", "Add another website"],
  "提交过于频繁，请在 {n} 秒后重试": ["提交過於頻繁，請在 {n} 秒後重試", "Too many requests. Try again in {n} seconds."],
  "已收到 {n} 个网站，感谢你的推荐！": ["已收到 {n} 個網站，感謝你的推薦！", "Thank you! Websites received: {n}."],
  "已跳过 {n} 个重复网址。": ["已跳過 {n} 個重複網址。", "Duplicate URLs skipped: {n}."],
  "内容过长，请分批提交": ["內容過長，請分批提交", "This submission is too large. Please split it into smaller batches."],
  "投稿": ["投稿", "Submit a resource"],
  "推荐资源": ["推薦資源", "Suggest a resource"],
  "资源名称": ["資源名稱", "Name"], "官网地址": ["官網地址", "Website"], "推荐理由": ["推薦理由", "Why this resource?"],
  "这个资源适合谁？有什么值得推荐的地方？": ["這個資源適合誰？有什麼值得推薦的地方？", "Who is it for, and what makes it useful?"],
  "提交投稿": ["提交投稿", "Send suggestion"], "请填写完整的投稿信息": ["請填寫完整的投稿資訊", "Please complete all fields."],
  "该网址正在审核中，请勿重复投稿": ["該網址正在審核中，請勿重複投稿", "This website is already awaiting review."],
  "请检查网址和投稿信息": ["請檢查網址和投稿資訊", "Check the website address and form fields."],
  "投稿失败，请稍后再试": ["投稿失敗，請稍後再試", "Could not submit. Please try again later."],
  "语言切换": ["語言切換", "Site language"],
  "基督教资源导航": ["基督教資源導航", "Christian Resource Guide"],
  "首页": ["首頁", "Home"],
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
  "官方": ["官方", "Official"], "机构": ["機構", "Organization"], "国际机构": ["國際機構", "International Organization"], "个人": ["個人", "Individual"], "开源项目": ["開放原始碼專案", "Open Source"],
  "免费": ["免費", "Free"], "部分免费": ["部分免費", "Partly Free"], "付费": ["付費", "Paid"], "未确认": ["未確認", "Unconfirmed"],
  "本站大陆直连探测": ["本站大陸直連探測", "Mainland China Connectivity"],
  "联系我们": ["聯絡我們", "Contact us"],
  "暂无有效探测结果": ["暫無有效探測結果", "No confirmed result yet"],
  "正在读取探测结果": ["正在讀取探測結果", "Loading probe result"],
  "暂时无法读取探测结果": ["暫時無法讀取探測結果", "Probe result temporarily unavailable"],
  "大陆可直连": ["大陸可直連", "Direct in Mainland China"], "大陆部分直连": ["大陸部分直連", "Partial in Mainland China"], "大陆不可直连": ["大陸不可直連", "No Direct Access in Mainland China"], "未测试": ["未測試", "Not Tested"], "其它": ["其他", "Other"],
  "本页二维码": ["本頁 QR Code", "Page QR code"], "扫码分享本页": ["掃碼分享本頁", "Scan to share this page"],
  "网站二维码": ["網站 QR Code", "Website QR code"], "扫码打开网站首页": ["掃碼開啟網站首頁", "Scan to open the homepage"],
  "扫码分享本站": ["掃碼分享本站", "Scan to share this site"],
  "大陆直连记录": ["大陸直連紀錄", "Mainland access history"], "近 30 天": ["近 30 天", "30 days"],
  "无记录": ["無紀錄", "No data"], "今天": ["今天", "Today"],
  "大陆可否直连": ["大陸可否直連", "Mainland China Access"], "可直连": ["可直連", "Direct"], "部分直连": ["部分直連", "Partial"], "不可直连": ["不可直連", "No Direct"],
  "待复测": ["待複測", "Retry pending"], "暂无法判断": ["暫無法判斷", "Inconclusive"],
  "可否直连": ["可否直連", "Mainland China Access"], "尚未探测": ["尚未探測", "Not Checked"], "在线": ["線上", "Online"], "不可用": ["無法連線", "Offline"], "探测时间": ["探測時間", "Checked at"], "管理员标记": ["管理員標記", "Set by admin"],
  "清除全部筛选": ["清除所有篩選", "Clear all filters"], "查看更多": ["顯示更多", "More filters"], "收起标签": ["收起標籤", "Fewer filters"], "已选择": ["已選擇", "Selected"], "筛选": ["篩選", "Filters"],
  "排序方式": ["排序方式", "Sort by"], "编辑排序": ["編輯排序", "Curated order"], "最近收录": ["最近收錄", "Recently added"], "最近探测": ["最近探測", "Recently checked"], "名称排序": ["名稱排序", "Name"],
  "加载更多": ["載入更多", "Load more"], "正在加载…": ["正在載入…", "Loading…"],
  "加载失败，请重试。": ["載入失敗，請重試。", "Couldn’t load more results. Please try again."],
  "筛选结果": ["篩選結果", "Filtered Resources"], "全部资源": ["所有資源", "All Resources"], "个结果": ["個結果", "results"], "个结果（单数）": ["個結果", "result"],
  "暂时没有读到资源": ["暫時無法讀取資源", "Resources couldn’t load"], "读取数据失败": ["無法讀取資料，請重試。", "Couldn’t load the resources. Please try again."], "没有找到匹配资源": ["找不到符合條件的資源", "No matching resources"], "试试减少筛选条件，或换一个关键词。": ["請試著減少篩選條件，或換一個關鍵字。", "Try fewer filters or a different search term."], "清除筛选": ["清除篩選", "Clear filters"],
  "信仰声明": ["信仰聲明", "Statement of Faith"], "关于本站": ["關於本站", "About GraceMap"], "关于": ["關於", "About"], "筛选资源": ["篩選資源", "Filter resources"], "关闭筛选": ["關閉篩選", "Close filters"], "移动端导航": ["行動版導覽", "Mobile navigation"], "回到页面顶部": ["回到頁面頂端", "Back to the top of the page"], "回到顶部": ["回到頂端", "Top"],
  "推荐": ["推薦", "Featured"], "返回导航": ["返回導覽", "Back to directory"], "返回": ["返回", "Back"], "前往官方网站": ["前往官方網站", "Visit official site"], "资源介绍": ["資源介紹", "About this resource"], "资源配图": ["資源配圖", "Resource preview"], "图片": ["圖片", "Image"], "已缩放": ["已縮放", "Resized"], "下载应用": ["下載應用程式", "Download the app"],
  "资源信息": ["資源資訊", "Resource information"], "分类与标签": ["分類與標籤", "Categories & tags"], "网站在线状态": ["網站連線狀態", "Website status"], "正在读取资源…": ["正在讀取資源…", "Loading resource…"], "没有找到这个网站": ["找不到這個網站", "Resource not found"], "没有找到这个资源": ["找不到這項資源", "Resource not found"],
  "留言": ["留言", "Comments"], "留言正文": ["留言", "Comment"], "名字": ["名字", "Name"], "人机验证": ["真人驗證", "Verification"], "请输入图中 6 位数字": ["請輸入圖中的 6 位數字", "Enter the 6 digits"], "六位数字验证码": ["六位數字驗證碼", "Six-digit CAPTCHA"], "加载验证码…": ["正在載入驗證碼…", "Loading CAPTCHA…"], "换一张": ["換一張", "New code"], "获取验证码": ["取得驗證碼", "Get code"], "正在提交…": ["正在送出…", "Submitting…"], "提交留言": ["送出留言", "Post comment"], "已公开留言": ["已公開留言", "Published comments"], "还没有公开留言。": ["目前沒有公開留言。", "No published comments yet."], "正在加载留言…": ["正在載入留言…", "Loading comments…"], "留言加载失败。": ["無法載入留言。", "Couldn’t load comments."], "加载中…": ["載入中…", "Loading…"], "重试": ["重試", "Retry"], "查看更多留言": ["顯示更多留言", "Load more comments"],
  "验证码请求过于频繁，请稍后再试": ["驗證碼請求過於頻繁，請稍後再試。", "Too many CAPTCHA requests. Please try again later."],
  "验证码加载失败，请重试": ["無法載入驗證碼，請重試。", "Couldn’t load the CAPTCHA. Please try again."], "请填写名字和留言正文": ["請填寫名字和留言正文。", "Enter your name and a comment."], "留言已提交，审核通过后会在这里显示": ["留言已送出，審核通過後會在這裡顯示。", "Comment submitted. It will appear here after moderation."], "留言提交失败，请稍后再试": ["留言未能送出，請稍後再試。", "Couldn’t submit your comment. Please try again."], "验证失败或已过期，请换一张验证码": ["驗證失敗或已過期，請換一張驗證碼。", "That code is incorrect or expired. Please get a new one."], "你已提交过相同留言": ["你已送出過相同的留言。", "You’ve already submitted this comment."], "请检查留言内容和验证码": ["請檢查留言內容和驗證碼。", "Please check your comment and verification code."],
  "在恩典导航可以做什么": ["在恩典導航可以做什麼", "What you can do on GraceMap"],
  "找到需要的资源": ["找到需要的資源", "Find the resources you need"],
  "按分类浏览，或搜索经文、课程和诗歌。": ["按分類瀏覽，或搜尋經文、課程和詩歌。", "Browse by category, or search for Bible passages, courses, and hymns."],
  "出发前看一眼": ["前往之前先看一眼", "Check before you go"],
  "查看网站在线状态和大陆直连标注；实际访问情况因网络而异。": ["查看網站線上狀態和大陸直連標註；實際連線情況因網路而異。", "See each site’s latest status and mainland China access note. Availability may vary by network."],
  "前往兄弟网站": ["前往兄弟網站", "Visit sister sites"],
  "先看资源介绍，再前往兄弟网站浏览课程、文章或下载内容。": ["先看資源介紹，再前往兄弟網站瀏覽課程、文章或下載內容。", "Read the introduction, then visit the sister site to browse or download its resources."],
  "把有帮助的资源分享出去": ["把有幫助的資源分享出去", "Share what helps you"],
  "我们持续整理链接，愿你找到所需，也把有帮助的资源分享出去。": ["我們持續整理連結，願你找到所需，也把有幫助的資源分享出去。", "We keep these links organized. May you find what you need and share helpful resources with others."],
  "愿我们彼此扶持": ["願我們彼此扶持", "May we encourage one another"],
  "前方的道路依旧艰难，我们没有为战损的弟兄过多的停留，也没有忘记为他们祷告。“我差你们去，如同羊进入狼群，所以你们要灵巧像蛇，驯良像鸽子。”——马太福音 10:16": ["前方的道路依舊艱難，我們沒有為戰損的弟兄過多的停留，也沒有忘記為他們禱告。『我差你們去，如同羊進入狼群，所以你們要靈巧像蛇，馴良像鴿子。』——馬太福音 10:16", "The road ahead remains difficult. We have not lingered too long over our wounded brothers, and we have not forgotten to pray for them. “Behold, I send you out as sheep among wolves. Therefore be wise as serpents, and harmless as doves.” — Matthew 10:16"],
  [catalogIntro]: ["恩典導航是一個側重中文的基督教資源導航網站，收錄聖經與查經工具、讚美詩歌、線上課程、華人教會、神學院、基督教媒體和應用程式。", "GraceMap is a Christian resource directory focused on Chinese-language resources, including Bible study tools, worship music, online courses, Chinese-speaking churches, seminaries, Christian media, and apps."],
  [catalogTitle]: ["中文基督教資源導航 · 聖經查經、讚美詩歌與神學課程", "Chinese Christian Resources for Bible Study and Worship"],
  [catalogDescription]: ["恩典導航由專人整理中文基督教資源，收錄線上聖經、查經工具、讚美詩歌、神學課程、華人教會、神學院、媒體和應用程式。可按語言、地區和中國大陸直連情況篩選，並查看網站連線狀態。", "Find Chinese Bible study tools, worship music, courses, churches and seminaries on GraceMap. Check site availability and filter by language, region or access from mainland China."],
} satisfies Record<string, readonly [string, string]>;

export function publicText(locale: Locale) {
  const translations: Record<string, readonly [string, string]> = copy;
  return (key: string) => {
    if (locale === "zh-Hans") return key === "留言正文" ? "留言" : key;
    return Object.hasOwn(translations, key) ? translations[key][locale === "en" ? 1 : 0] : key;
  };
}

export function brandName(name: string, locale: Locale) {
  if (name === "恩典导航") return locale === "en" ? "GraceMap" : locale === "zh-Hant" ? "恩典導航" : name;
  return name;
}

export const aboutIntroductions = {
  "zh-Hant": "歡迎來到恩典導航。我們把散落在各處的中文基督教資源整理在一起。無論你想讀經、找一門課、認識教會和神學院，還是想聽一首詩歌、找個合用的聖經 App，都可以從這裡慢慢找起。",
  en: "Welcome to GraceMap. We bring Chinese-language Christian resources from across the web together in one place. Whether you’re looking for a Bible passage, a course, a church or seminary, a worship song, or a Bible app, this is a place to start.",
};

export const verses = {
  "zh-Hans": {
    light: ["你的话是我脚前的灯，是我路上的光。", "诗篇 119:105（和合本）"],
    encourage: ["所以，你们该彼此劝慰，互相建立，正如你们素常所行的。", "帖撒罗尼迦前书 5:11（和合本）"],
  },
  "zh-Hant": {
    light: ["你的話是我腳前的燈，是我路上的光。", "詩篇 119:105（和合本）"],
    encourage: ["所以，你們該彼此勸慰，互相建立，正如你們素常所行的。", "帖撒羅尼迦前書 5:11（和合本）"],
  },
  en: {
    light: ["Your word is a lamp to my feet, and a light for my path.", "Psalm 119:105 (WEB)"],
    encourage: ["Therefore exhort one another, and build each other up, even as you also do.", "1 Thessalonians 5:11 (WEB)"],
  },
} as const;
