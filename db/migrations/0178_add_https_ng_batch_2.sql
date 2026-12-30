-- Add selected resources from the expanded https.ng navigation directory.
WITH resources(slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_name) AS (VALUES
('sagos-hong-kong', '圣言资源中心', 'Sound Applications Grounded on Scriptures', 'https://www.sagos.org/hk/', NULL,
   '查找中文释经、讲道训练、问答和圣经专题。',
   '圣言资源中心香港分会提供中文释经与讲道训练，也整理圣经专题、信仰问答、讲座和通讯。读者可从[香港分会主页](https://www.sagos.org/hk/)进入可用的课程和文章栏目；具体课程安排及资料开放方式以官网公布为准。',
   '/site-logos/sagos-de11c0934b57.webp', '/site-images/sagos-zh-89c4aec95f5b.webp', '["/site-images/sagos-zh-89c4aec95f5b.webp"]', '["/site-images/sagos-zh-89c4aec95f5b.webp"]', NULL, NULL, '圣经与查经'),
('charles-simeon-trust', '西缅信托 · 释经讲道训练', 'Charles Simeon Trust', 'https://simeontrust.org/zh-hant/', 'https://simeontrust.org/',
   '通过释经和讲道课程学习怎样忠实传讲圣经。',
   '西缅信托训练讲员观察经文、理解段落结构，并把经文重点讲清楚。官网有工作坊和线上课程，繁体中文《首要原则》课程标示免费，注册及其他课程条件以官网为准。',
   NULL, '/site-images/charles-simeon-trust-zh-5390a91ed8ef.webp', '["/site-images/charles-simeon-trust-zh-5390a91ed8ef.webp"]', '["/site-images/charles-simeon-trust-en-9aad115db05f.webp"]', NULL, NULL, '在线学习'),
('reformation-translation-fellowship', '改革宗翻译社 RTF', 'Reformation Translation Fellowship', 'https://rtf-usa.com/zh/书-chinese/', 'https://rtf-usa.com/',
   '浏览改革宗翻译社的中文神学书籍与文章。',
   '改革宗翻译社（RTF）为教会翻译和出版改革宗神学著作。中文书籍专区可查找圣经注释、神学、教会历史和灵修类书籍，部分资源可在线阅读或下载。书籍版权及具体使用条件以出版方说明为准。',
   '/site-logos/reformation-translation-fellowship-8db772e6c1e1.webp', '/site-images/reformation-translation-fellowship-zh-cd20b3c57292.webp', '["/site-images/reformation-translation-fellowship-zh-cd20b3c57292.webp"]', '["/site-images/reformation-translation-fellowship-en-1fe516c40073.webp"]', NULL, NULL, '在线学习'),
('scripture-union-hong-kong', '香港读经会', 'Scripture Union of Hong Kong', 'https://hksu.org.hk/home/', NULL,
   '查找香港读经会的读经计划、课程和家庭资源。',
   '香港读经会推动儿童、青少年、成人与家庭读经，官网提供读经运动、训练课程、教材和常用下载。可查看年度读经计划、活动及不同年龄的读经材料；个别教材租借或出版物可能收费。',
   NULL, '/site-images/scripture-union-hong-kong-zh-5e77d371471e.webp', '["/site-images/scripture-union-hong-kong-zh-5e77d371471e.webp"]', '["/site-images/scripture-union-hong-kong-zh-5e77d371471e.webp"]', NULL, NULL, '教会与机构'),
('bible-online-learner', '圣经原文在线学习平台', 'Bible Online Learner', 'https://learner.bible/lang?lang=zh-Hans', 'https://learner.bible/lang?lang=en',
   '用带语法标注的希伯来文和希腊文经文练习原文阅读。',
   'Bible Online Learner 提供希伯来文圣经和希腊文新约的逐词语法资料，也有词汇与语法练习。教师可以使用现成练习或创建练习。平台免费使用，内容适合已有一定原文基础的学习者。',
   NULL, '/site-images/bible-online-learner-zh-d2b8b4d02565.webp', '["/site-images/bible-online-learner-zh-d2b8b4d02565.webp"]', '["/site-images/bible-online-learner-en-6555448ffec1.webp"]', NULL, NULL, '在线学习'),
('andbible', 'AndBible · 开源圣经研读软件', 'AndBible Bible Study', 'https://andbible.org/', 'https://andbible.org/',
   '在手机和电脑上离线阅读圣经，并使用笔记和研读工具。',
   'AndBible 是免费的开源研经应用，支持离线阅读、分屏对照、书签、笔记及词典和注释模块。可从官网选择 Android、iOS、Windows 或 Linux 版本。不同译本及模块需要按应用内目录另行选择，是否提供特定中文译本以其授权和模块目录为准。',
   '/site-logos/andbible-4c4219462302.webp', '/site-images/andbible-zh-54897b632cdd.webp', '["/site-images/andbible-zh-54897b632cdd.webp"]', '["/site-images/andbible-zh-54897b632cdd.webp"]',
   'https://play.google.com/store/apps/details?id=net.bible.android.activity', 'https://apps.apple.com/us/app/andbible-bible-study/id6774904527', 'APP与软件'),
('translation-insights-perspectives', 'TIPs · 圣经翻译比较工具', 'Translation Insights & Perspectives', 'https://tips.translation.bible/', 'https://tips.translation.bible/',
   '对照不同语言和文化中的圣经翻译表达。',
   'Translation Insights & Perspectives（TIPs）由联合圣经公会提供，按经文和主题整理不同语言的翻译观察、回译及文化说明。界面主要为英文，适合比较译法、理解文化背景的进阶读者。',
   '/site-logos/translation-insights-perspectives-7ce40c47e1ea.webp', '/site-images/translation-insights-perspectives-zh-c5ba06ecd15f.webp', '["/site-images/translation-insights-perspectives-zh-c5ba06ecd15f.webp"]', '["/site-images/translation-insights-perspectives-zh-c5ba06ecd15f.webp"]', NULL, NULL, '圣经与查经'))
INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url,
  category_id, featured, position)
SELECT r.slug, r.name_zh, r.name_original, r.url, r.url_en, r.short_description, r.description,
       r.logo_path, r.image_path, r.image_paths, r.image_paths_en, r.google_play_url, r.app_store_url,
       c.id, 0, COALESCE((SELECT MAX(s.position) FROM sites s WHERE s.category_id = c.id), -1)
         + ROW_NUMBER() OVER (PARTITION BY c.id ORDER BY r.slug)
FROM resources r JOIN categories c ON c.name = r.category_name AND c.enabled = 1
WHERE c.enabled = 1
ON CONFLICT (slug) DO NOTHING;

WITH extras(slug, category_name) AS (VALUES
('sagos-hong-kong', '在线学习'),
('charles-simeon-trust', '圣经与查经'),
('reformation-translation-fellowship', '圣经与查经'),
('scripture-union-hong-kong', '圣经与查经'),
('bible-online-learner', '圣经与查经'),
('andbible', '圣经与查经'))
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM extras e JOIN sites s ON s.slug = e.slug
JOIN categories c ON c.name = e.category_name AND c.enabled = 1;

WITH assignments(slug, group_name, tag_name) AS (VALUES
('sagos-hong-kong', '语言', '中文'),
('sagos-hong-kong', '所在地区', '国际'),
('sagos-hong-kong', '资源形式', '网站'),
('sagos-hong-kong', '来源性质', '机构'),
('charles-simeon-trust', '语言', '中文'),
('charles-simeon-trust', '语言', '英文'),
('charles-simeon-trust', '所在地区', '国际'),
('charles-simeon-trust', '资源形式', '网站'),
('charles-simeon-trust', '来源性质', '机构'),
('reformation-translation-fellowship', '语言', '中文'),
('reformation-translation-fellowship', '语言', '英文'),
('reformation-translation-fellowship', '所在地区', '国际'),
('reformation-translation-fellowship', '资源形式', '网站'),
('reformation-translation-fellowship', '来源性质', '机构'),
('scripture-union-hong-kong', '语言', '中文'),
('scripture-union-hong-kong', '所在地区', '港澳台'),
('scripture-union-hong-kong', '资源形式', '网站'),
('scripture-union-hong-kong', '来源性质', '机构'),
('bible-online-learner', '语言', '中文'),
('bible-online-learner', '语言', '英文'),
('bible-online-learner', '语言', '多语言'),
('bible-online-learner', '所在地区', '国际'),
('bible-online-learner', '资源形式', '网站'),
('bible-online-learner', '资源形式', '在线工具'),
('bible-online-learner', '来源性质', '机构'),
('andbible', '语言', '英文'),
('andbible', '所在地区', '国际'),
('andbible', '资源形式', '网站'),
('andbible', '资源形式', 'APP'),
('andbible', '资源形式', '桌面软件'),
('andbible', '来源性质', '开源项目'),
('andbible', '费用', '免费'),
('translation-insights-perspectives', '语言', '英文'),
('translation-insights-perspectives', '语言', '多语言'),
('translation-insights-perspectives', '所在地区', '国际'),
('translation-insights-perspectives', '资源形式', '网站'),
('translation-insights-perspectives', '资源形式', '在线工具'),
('translation-insights-perspectives', '来源性质', '机构'))
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM assignments a JOIN sites s ON s.slug = a.slug
JOIN tags t ON t.name = a.tag_name JOIN tag_groups g ON g.id = t.group_id AND g.name = a.group_name;

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
('sagos-hong-kong','zh-Hant','聖言資源中心','查找中文釋經、講道訓練、問答和聖經專題。','聖言資源中心香港分會提供中文釋經與講道訓練，也整理聖經專題、信仰問答、講座和通訊。讀者可從[香港分會首頁](https://www.sagos.org/hk/)進入可用的課程和文章欄目；具體課程安排及資料開放方式以官網公布為準。'),
('sagos-hong-kong','en','Sound Applications Grounded on Scriptures (SAGOS)','Chinese resources for biblical interpretation and preaching.','The Hong Kong branch of Sound Applications Grounded on Scriptures offers Chinese-language resources on biblical interpretation and preaching, along with Bible topics, questions and answers, lectures and newsletters. The site is primarily in Chinese. Course schedules and access terms are set by the organization.'),
('charles-simeon-trust','zh-Hant','西緬信託 · 釋經講道訓練','透過釋經和講道課程學習怎樣忠實傳講聖經。','西緬信託訓練講員觀察經文、理解段落結構，並把經文重點講清楚。官網有工作坊和線上課程，繁體中文《首要原則》課程標示免費，註冊及其他課程條件以官網為準。'),
('charles-simeon-trust','en','Charles Simeon Trust','Training for careful biblical exposition and preaching.','Charles Simeon Trust trains preachers to observe a passage, understand its structure and communicate its main point. The site offers workshops and online courses. Its Traditional Chinese First Principles course is marked free; registration and other course terms vary.'),
('reformation-translation-fellowship','zh-Hant','改革宗翻譯社 RTF','瀏覽改革宗翻譯社的中文神學書籍與文章。','改革宗翻譯社（RTF）為教會翻譯和出版改革宗神學著作。中文書籍專區可查找聖經註釋、神學、教會歷史和靈修類書籍，部分資源可線上閱讀或下載。書籍版權及具體使用條件以出版方說明為準。'),
('reformation-translation-fellowship','en','Reformation Translation Fellowship','Chinese translations and publications in Reformed theology.','Reformation Translation Fellowship translates and publishes Reformed theological works for the church. Its Chinese books section includes biblical commentary, theology, church history and devotional titles. Some resources can be read online or downloaded. Copyright and use terms are set by each publisher.'),
('scripture-union-hong-kong','zh-Hant','香港讀經會','查找香港讀經會的讀經計劃、課程和家庭資源。','香港讀經會推動兒童、青少年、成人與家庭讀經，官網提供讀經運動、訓練課程、教材和常用下載。可查看年度讀經計劃、活動及不同年齡的讀經材料；個別教材租借或出版物可能收費。'),
('scripture-union-hong-kong','en','Scripture Union of Hong Kong','Bible-reading plans, training and family resources from Scripture Union Hong Kong.','Scripture Union Hong Kong supports Bible reading among children, youth, adults and families. Its Chinese-language site lists reading programs, training, teaching materials and downloads. Check the organization’s notices for current events and any fees for lending or published materials.'),
('bible-online-learner','zh-Hant','聖經原文線上學習平台','用帶語法標註的希伯來文和希臘文經文練習原文閱讀。','Bible Online Learner 提供希伯來文聖經和希臘文新約的逐詞語法資料，也有詞彙與文法練習。教師可以使用現成練習或建立練習。平台免費使用，內容適合已有一定原文基礎的學習者。'),
('bible-online-learner','en','Bible Online Learner','Read Hebrew and Greek Bible texts with grammatical annotation and exercises.','Bible Online Learner provides word-by-word grammatical information for the Hebrew Bible and Greek New Testament, along with vocabulary and grammar exercises. Teachers can use existing exercises or create their own. The platform is free and best suited to learners with some prior exposure to the original languages.'),
('andbible','zh-Hant','AndBible · 開源聖經研讀軟體','在手機和電腦上離線閱讀聖經，並使用筆記和研讀工具。','AndBible 是免費的開源研經應用程式，支援離線閱讀、分割畫面對照、書籤、筆記及字典和註釋模組。可從官網選擇 Android、iOS、Windows 或 Linux 版本。不同譯本及模組需要按應用程式內目錄另行選擇，是否提供特定中文譯本以其授權和模組目錄為準。'),
('andbible','en','AndBible Bible Study','An open-source Bible study app for offline reading and study notes.','AndBible is a free, open-source Bible study app with offline reading, parallel views, bookmarks, notes, dictionaries and commentary modules. Choose Android, iOS, Windows or Linux from the official site. Bible texts and modules are selected separately, and availability of a particular translation depends on licensing and the module catalog.'),
('translation-insights-perspectives','zh-Hant','TIPs · 聖經翻譯比較工具','對照不同語言和文化中的聖經翻譯表達。','Translation Insights & Perspectives（TIPs）由聯合聖經公會提供，按經文和主題整理不同語言的翻譯觀察、回譯及文化說明。介面主要為英文，適合比較譯法、理解文化背景的進階讀者。'),
('translation-insights-perspectives','en','Translation Insights & Perspectives (TIPs)','Explore Bible translation choices across languages and cultures.','Translation Insights & Perspectives (TIPs), from the United Bible Societies, organizes translation insights, back-translations and cultural notes by passage and topic. The English-language resource helps readers compare wording and understand the contexts behind translation choices.'))
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug
WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
