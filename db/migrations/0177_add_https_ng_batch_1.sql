-- Add selected resources from the expanded https.ng navigation directory.
WITH resources(slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_name) AS (VALUES
('step-bible', 'STEP 圣经原文研读', 'STEP Bible', 'https://www.stepbible.org/?lang=zh', 'https://www.stepbible.org/?lang=en',
   '用中文经文对照原文字词、语法和其他译本。',
   'STEP Bible 把圣经文本、原文词典和语法资料放在同一个研读界面。读到难懂的词句时，可以查看希伯来文或希腊文词形、相关经文及不同译本。另有离线版本；具体语言内容以官网为准。',
   '/site-logos/step-bible-626bf7efbea5.webp', '/site-images/step-bible-zh-9554c71a05cd.webp', '["/site-images/step-bible-zh-9554c71a05cd.webp"]', '["/site-images/step-bible-en-dc7d9bd439df.webp"]', NULL, NULL, '圣经与查经'),
('chinese-christian-training-resource-center', '华人基督徒培训供应中心（华训）', 'Chinese Christian Training Resource Center', 'https://www.cctrcus.org/sound/s-ma.html', NULL,
   '查找中文研经录音、课程讲义和神学书籍下载。',
   '华训官网整理中文研经录音、课程和书籍。可以从[研经录音目录](https://www.cctrcus.org/sound/s-ma.html)按讲员及书卷查找，也可以浏览[书籍下载](https://www.cctrcus.org/nbook/book-nt.html)和《华训通讯》文摘。资料多为中文，课程及出版物的使用条件以官网说明为准。',
   NULL, '/site-images/chinese-christian-training-resource-center-zh-04b506d1d6e3.webp', '["/site-images/chinese-christian-training-resource-center-zh-04b506d1d6e3.webp"]', '["/site-images/chinese-christian-training-resource-center-zh-04b506d1d6e3.webp"]', NULL, NULL, '在线学习'),
('small-church-music', 'Small Church Music · 中文诗歌伴奏', 'Small Church Music', 'https://smallchurchmusic.com/Display_HymnBooks-New.php?TY=18-TheNewHymnal-Chinese', 'https://smallchurchmusic.com/',
   '按中文诗歌集查找曲调、伴奏和可用乐谱。',
   'Small Church Music 的主界面为英文，但设有多套中文诗歌集目录，可按诗歌编号和曲调查找伴奏。部分曲目提供钢琴、管风琴或乐队伴奏、MIDI 和 PDF 乐谱。下载可能需要注册，使用时请遵守各曲目的版权和网站条款。',
   '/site-logos/small-church-music-6e1d43270990.webp', '/site-images/small-church-music-zh-cce5627fe932.webp', '["/site-images/small-church-music-zh-cce5627fe932.webp"]', '["/site-images/small-church-music-en-988ba5cada34.webp"]', NULL, NULL, '赞美诗歌'),
('life-broadcast-network', '生命广播网', 'Life Broadcast Network', 'https://cgbc.net/', NULL,
   '收听华语、粤语和英语广播，并查找灵修与查经节目。',
   '生命广播网提供华语、粤语及英语节目。除了收听广播，也可以浏览每日灵修、有声书、讲道集、查经系列和节目重温。官网提供[Android 官方安装包](https://cgbcorgaudio.blob.core.windows.net/websiteimages/app/Life_BroadcastNetwork.apk)及 [App Store 下载](https://apps.apple.com/hk/app/%E7%94%9F%E5%91%BD%E5%BB%A3%E6%92%AD%E7%B6%B2/id6764242074?l=zh-Hant-TW)。Android 安装请遵循官网说明。',
   '/site-logos/life-broadcast-network-b5d350f03edf.webp', '/site-images/life-broadcast-network-zh-2aa662d92979.webp', '["/site-images/life-broadcast-network-zh-2aa662d92979.webp"]', '["/site-images/life-broadcast-network-zh-2aa662d92979.webp"]', NULL, 'https://apps.apple.com/hk/app/%E7%94%9F%E5%91%BD%E5%BB%A3%E6%92%AD%E7%B6%B2/id6764242074?l=zh-Hant-TW', '媒体与社区'),
('john-knox-institute', '约翰·诺克斯高等教育学院', 'John Knox Institute of Higher Education', 'https://zh.johnknoxinstitute.org/', 'https://johnknoxinstitute.org/',
   '免费学习中文圣经神学、系统神学和基督徒生活课程。',
   '约翰·诺克斯高等教育学院提供视频和音频课程，主题包括圣经神学、系统神学、释经学、信经要理及基督徒生活。可按课程查看讲次，并在部分课程中下载讲稿或学习资料。网站课程为免费教育资源，不等同于正式学位课程。',
   '/site-logos/john-knox-institute-e87bb4d01d08.webp', '/site-images/john-knox-institute-zh-5a297630e21b.webp', '["/site-images/john-knox-institute-zh-5a297630e21b.webp"]', '["/site-images/john-knox-institute-en-c938290ed5a7.webp"]', NULL, NULL, '在线学习'),
('chinese-sunday-school-association', '中国主日学协会', 'Chinese Sunday School Association', 'https://www.cssa.org.tw/', NULL,
   '查找儿童主日学教材、教师培训和信仰教育资源。',
   '中国主日学协会提供儿童与青少年主日学教材、教师培训、跨代信仰教育和圣经学习活动。官网可查看教材说明、部分试读及培训资讯。部分教材和课程需要购买或报名，具体费用以主办方公布为准。',
   '/site-logos/chinese-sunday-school-association-bc17a1a1d06c.webp', '/site-images/chinese-sunday-school-association-zh-799385228f12.webp', '["/site-images/chinese-sunday-school-association-zh-799385228f12.webp"]', '["/site-images/chinese-sunday-school-association-zh-799385228f12.webp"]', NULL, NULL, '在线学习'),
('you-deng', '有盏灯', 'You Deng', 'https://ocfuyin.org/', NULL,
   '阅读面向华人读者的信仰文章、见证和专题内容。',
   '「有盏灯」是海外校园的中文福音文字平台。这里有信仰文章、个人见证、专题策划及《海外校园》杂志内容，适合想认识基督信仰或思考信仰与生活的读者。网站内容以中文为主。',
   '/site-logos/you-deng-d52c4d561158.webp', '/site-images/you-deng-zh-62cfea65ec0e.webp', '["/site-images/you-deng-zh-62cfea65ec0e.webp"]', '["/site-images/you-deng-zh-62cfea65ec0e.webp"]', NULL, NULL, '媒体与社区'),
('david-yen-audio-bible', '阎大卫有声圣经', 'David Yen Audio Bible', 'https://davidyenaudiobible.com/', NULL,
   '收听阎大卫朗读的中文和合本有声圣经。',
   '阎大卫为纪念和合本圣经出版一百周年录制了中文有声圣经。官网提供新旧约分卷收听及音频相关入口，部分内容链接到 YouTube 或 Google Drive。这里整理的是官方播放和下载指引，不托管或重新分发音频。',
   NULL, '/site-images/david-yen-audio-bible-zh-16a81e56251d.webp', '["/site-images/david-yen-audio-bible-zh-16a81e56251d.webp"]', '["/site-images/david-yen-audio-bible-zh-16a81e56251d.webp"]', NULL, NULL, '圣经与查经'))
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
('step-bible', '在线学习'),
('chinese-christian-training-resource-center', '圣经与查经'),
('life-broadcast-network', 'APP与软件'),
('john-knox-institute', '圣经与查经'),
('chinese-sunday-school-association', '教会与机构'),
('david-yen-audio-bible', '媒体与社区'))
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM extras e JOIN sites s ON s.slug = e.slug
JOIN categories c ON c.name = e.category_name AND c.enabled = 1;

WITH assignments(slug, group_name, tag_name) AS (VALUES
('step-bible', '语言', '中文'),
('step-bible', '语言', '英文'),
('step-bible', '语言', '多语言'),
('step-bible', '所在地区', '国际'),
('step-bible', '资源形式', '网站'),
('step-bible', '资源形式', '在线工具'),
('chinese-christian-training-resource-center', '语言', '中文'),
('chinese-christian-training-resource-center', '所在地区', '北美'),
('chinese-christian-training-resource-center', '资源形式', '网站'),
('chinese-christian-training-resource-center', '来源性质', '机构'),
('small-church-music', '语言', '中文'),
('small-church-music', '语言', '英文'),
('small-church-music', '所在地区', '国际'),
('small-church-music', '资源形式', '网站'),
('small-church-music', '资源形式', '在线工具'),
('life-broadcast-network', '语言', '中文'),
('life-broadcast-network', '语言', '英文'),
('life-broadcast-network', '语言', '多语言'),
('life-broadcast-network', '所在地区', '国际'),
('life-broadcast-network', '资源形式', '网站'),
('life-broadcast-network', '资源形式', 'APP'),
('life-broadcast-network', '来源性质', '机构'),
('john-knox-institute', '语言', '中文'),
('john-knox-institute', '语言', '英文'),
('john-knox-institute', '所在地区', '国际'),
('john-knox-institute', '资源形式', '网站'),
('john-knox-institute', '来源性质', '机构'),
('chinese-sunday-school-association', '语言', '中文'),
('chinese-sunday-school-association', '所在地区', '港澳台'),
('chinese-sunday-school-association', '资源形式', '网站'),
('chinese-sunday-school-association', '来源性质', '机构'),
('you-deng', '语言', '中文'),
('you-deng', '所在地区', '北美'),
('you-deng', '资源形式', '网站'),
('you-deng', '来源性质', '机构'),
('david-yen-audio-bible', '语言', '中文'),
('david-yen-audio-bible', '资源形式', '网站'),
('david-yen-audio-bible', '来源性质', '个人'))
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM assignments a JOIN sites s ON s.slug = a.slug
JOIN tags t ON t.name = a.tag_name JOIN tag_groups g ON g.id = t.group_id AND g.name = a.group_name;

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
('step-bible','zh-Hant','STEP 聖經原文研讀','用中文經文對照原文字詞、語法和其他譯本。','STEP Bible 把聖經文本、原文詞典和語法資料放在同一個研讀介面。讀到難懂的詞句時，可以查看希伯來文或希臘文詞形、相關經文及不同譯本。另有離線版本；具體語言內容以官網為準。'),
('step-bible','en','STEP Bible','Compare Bible translations with original-language words and grammar.','STEP Bible brings Bible texts, original-language dictionaries and grammar tools into one study interface. Look up a Hebrew or Greek form, related passages and other translations while reading. An offline edition is also available. Check the site for the language and text options currently offered.'),
('chinese-christian-training-resource-center','zh-Hant','華人基督徒培訓供應中心（華訓）','查找中文研經錄音、課程講義和神學書籍下載。','華訓官網整理中文研經錄音、課程和書籍。可以從[研經錄音目錄](https://www.cctrcus.org/sound/s-ma.html)按講員及書卷查找，也可以瀏覽[書籍下載](https://www.cctrcus.org/nbook/book-nt.html)和《華訓通訊》文摘。資料多為中文，課程及出版物的使用條件以官網說明為準。'),
('chinese-christian-training-resource-center','en','Chinese Christian Training Resource Center','Browse Chinese Bible-study recordings, course materials and theological books.','The Chinese Christian Training Resource Center organizes Bible-study recordings, course materials and books in Chinese. Browse its [recording directory](https://www.cctrcus.org/sound/s-ma.html) by teacher or Bible book, or visit the [book downloads](https://www.cctrcus.org/nbook/book-nt.html) and newsletter archive. Materials are primarily in Chinese, and usage terms vary.'),
('small-church-music','zh-Hant','Small Church Music · 中文詩歌伴奏','按中文詩歌集查找曲調、伴奏和可用樂譜。','Small Church Music 的主介面為英文，但設有多套中文詩歌集目錄，可按詩歌編號和曲調查找伴奏。部分曲目提供鋼琴、管風琴或樂隊伴奏、MIDI 和 PDF 樂譜。下載可能需要註冊，使用時請遵守各曲目的版權和網站條款。'),
('small-church-music','en','Small Church Music','Find hymn tunes, backing files and scores, including several Chinese hymnals.','Small Church Music indexes backing files by hymn book, tune and style. Its Chinese section lists several Chinese hymnals. Selected songs include piano, organ or small-band backing, MIDI files and PDF scores. Downloads may require an account. Check the copyright and use terms for each item.'),
('life-broadcast-network','zh-Hant','生命廣播網','收聽華語、粵語和英語廣播，並查找靈修與查經節目。','生命廣播網提供華語、粵語及英語節目。除了收聽廣播，也可以瀏覽每日靈修、有聲書、講道集、查經系列和節目重溫。官網提供 [Android 官方安裝檔](https://cgbcorgaudio.blob.core.windows.net/websiteimages/app/Life_BroadcastNetwork.apk)及 [App Store 下載](https://apps.apple.com/hk/app/%E7%94%9F%E5%91%BD%E5%BB%A3%E6%92%AD%E7%B6%B2/id6764242074?l=zh-Hant-TW)。Android 安裝請遵循官網說明。'),
('life-broadcast-network','en','Life Broadcast Network','Christian radio, devotionals and Bible programs in Mandarin, Cantonese and English.','Life Broadcast Network offers programs in Mandarin, Cantonese and English, along with daily devotionals, audiobooks, sermons, Bible studies and program replays. Its website links to an official [Android installer](https://cgbcorgaudio.blob.core.windows.net/websiteimages/app/Life_BroadcastNetwork.apk) and the [App Store](https://apps.apple.com/hk/app/%E7%94%9F%E5%91%BD%E5%BB%A3%E6%92%AD%E7%B6%B2/id6764242074?l=zh-Hant-TW). Follow the broadcaster’s installation guidance for Android.'),
('john-knox-institute','zh-Hant','約翰·諾克斯高等教育學院','免費學習中文聖經神學、系統神學和基督徒生活課程。','約翰·諾克斯高等教育學院提供影片和音訊課程，主題包括聖經神學、系統神學、釋經學、信經要理及基督徒生活。可按課程查看講次，並在部分課程中下載講稿或學習資料。網站課程為免費教育資源，不等同於正式學位課程。'),
('john-knox-institute','en','John Knox Institute of Higher Education','Free video and audio courses in biblical theology, systematic theology and Christian living.','The John Knox Institute offers video and audio courses in biblical theology, systematic theology, biblical interpretation, catechisms and Christian living. Browse by course and lesson. Some courses include downloadable transcripts or study materials. These are free educational resources, not a formal degree program.'),
('chinese-sunday-school-association','zh-Hant','中國主日學協會','查找兒童主日學教材、教師培訓和信仰教育資源。','中國主日學協會提供兒童與青少年主日學教材、教師培訓、跨代信仰教育和聖經學習活動。官網可查看教材說明、部分試讀及培訓資訊。部分教材和課程需要購買或報名，具體費用以主辦方公布為準。'),
('chinese-sunday-school-association','en','Chinese Sunday School Association','Chinese Sunday school materials and training for teachers and families.','The Chinese Sunday School Association provides teaching materials for children and youth, teacher training, intergenerational faith resources and Bible-learning activities. Its Chinese website includes material descriptions, selected previews and training information. Some resources and courses require purchase or registration.'),
('you-deng','zh-Hant','有盞燈','閱讀面向華人讀者的信仰文章、見證和專題內容。','「有盞燈」是海外校園的中文福音文字平台。這裡有信仰文章、個人見證、專題策劃及《海外校園》雜誌內容，適合想認識基督信仰或思考信仰與生活的讀者。網站內容以中文為主。'),
('you-deng','en','You Deng (有盞燈)','Chinese-language Christian writing, personal stories and magazine features.','You Deng is a Chinese-language publication platform associated with Overseas Campus. It features articles, personal stories, themed series and content from the Overseas Campus magazine. The site is primarily in Chinese and is intended for readers exploring Christian faith and its connection with everyday life.'),
('david-yen-audio-bible','zh-Hant','閻大衛有聲聖經','收聽閻大衛朗讀的中文和合本有聲聖經。','閻大衛為紀念和合本聖經出版一百週年錄製了中文有聲聖經。官網提供新舊約分卷收聽及音訊相關入口，部分內容連結到 YouTube 或 Google Drive。這裡整理的是官方播放和下載指引，不託管或重新散布音訊。'),
('david-yen-audio-bible','en','David Yen Audio Bible','Listen to David Yen’s Chinese audio reading of the Union Version Bible.','David Yen recorded this Chinese audio Bible in commemoration of the Union Version’s centenary. The website links to books of the Old and New Testaments and related listening options, some hosted on YouTube or Google Drive. This listing points to the official playback and download guidance and does not host or redistribute the recordings.'))
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug
WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
