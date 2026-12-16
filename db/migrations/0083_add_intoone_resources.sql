-- Add verified resources from the four IntoOne directory sections.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 196, 'intoone', '合一基督', 'IntoOne', 'https://www.intoone.org/', '天泉宣教基金会旗下的华语基督教资源平台。', '可浏览每日灵修、查经、宣教士故事和华语基督教资源目录，也提供线上课程、书籍和影音入口。', '/site-logos/intoone.png', '/site-images/intoone.webp', c.id, 25, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 5, 8, 12, 16, 17) WHERE sites.slug = 'intoone';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('intoone', 'zh-Hant', '合一基督', '天泉宣教基金會旗下的華語基督教資源平臺。', '可瀏覽每日靈脩、查經、宣教士故事和華語基督教資源目錄，也提供線上課程、書籍和影音入口。'),
('intoone', 'en', 'IntoOne', 'A Chinese Christian resource platform from Heavenly Spring Mission Foundation.', 'Browse daily devotionals, Bible studies, missionary stories, courses, books, videos, and a directory of Christian resources.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 197, 'endao-ebooks', '恩道电子书', 'Endao Ebooks', 'https://ebook.endao.co/zh-CN', '恩道出版旗下的华文基督教电子书平台。', '可浏览圣经研读、神学、灵修和教会生活类电子书。不同图书的试读和购买方式以平台说明为准。', '/site-logos/endao-ebooks.png', '/site-images/endao-ebooks.webp', c.id, 29, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'endao-ebooks';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('endao-ebooks', 'zh-Hant', '恩道電子書', '恩道出版旗下的華文基督教電子書平臺。', '可瀏覽聖經研讀、神學、靈脩和教會生活類電子書。不同圖書的試讀和購買方式以平臺說明為準。'),
('endao-ebooks', 'en', 'Endao Ebooks', 'A Chinese Christian ebook platform from Endao Publishing.', 'Browse ebooks on Bible study, theology, devotion, and church life. Preview and purchase options vary by title.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 198, 'smyrna-training-resources', '士每拿培训资料中心', 'Smyrna Resource Center', 'https://www.smyrnasrci.org/courses/', '面向华人教会的培训资料中心，提供影音和文字教材。', '官方网站介绍机构及教会培训事工，并提供课程与教材导航。', '/site-logos/smyrna-training-resources.png', '/site-images/smyrna-training-resources.webp', c.id, 30, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16, 17) WHERE sites.slug = 'smyrna-training-resources';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('smyrna-training-resources', 'zh-Hant', '士每拿培訓資料中心', '面向華人教會的培訓資料中心，提供影音和文字教材。', '官方網站介紹機構及教會培訓事工，並提供課程與教材導航。'),
('smyrna-training-resources', 'en', 'Smyrna Resource Center', 'A training resource center for Chinese-speaking churches.', 'The official website introduces the ministry and links to courses and teaching materials in video, audio, and print formats.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 199, 'ezra-encyclopedia-bible', '以斯拉百科圣经', 'Ezra Encyclopedia Bible', 'https://www.e2sbible.com/index_ch.html', '中文在线研经工具，提供译本对照和圣经人物、地点资料。', '可并读不同译本，查阅原文字词、注释和串珠，也可按人物和地点查找背景资料。', '/site-logos/ezra-encyclopedia-bible.png', '/site-images/ezra-encyclopedia-bible.webp', c.id, 16, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 13, 16) WHERE sites.slug = 'ezra-encyclopedia-bible';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('ezra-encyclopedia-bible', 'zh-Hant', '以斯拉百科聖經', '中文在線研經工具，提供譯本對照和聖經人物、地點資料。', '可並讀不同譯本，查閱原文字詞、註釋和串珠，也可按人物和地點查找背景資料。'),
('ezra-encyclopedia-bible', 'en', 'Ezra Encyclopedia Bible', 'A Chinese online Bible study tool with parallel translations and entries on biblical people and places.', 'Compare translations or look up vocabulary, notes, cross-references, and background material on people and places.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 200, 'chinese-treasures-digital-bible-society', '信仰宝库', 'Chinese Treasures', 'https://media.sabda.org/kios/DVD_Mandarin/CD--Chinese_Treasures_5.0/dbs/gb/libraries.htm', '数码圣经协会编制的华语基督教电子资料汇编。', '这是由 SABDA 保存的第 5 版书目入口，可按资料类别浏览圣经、注释和基督教书籍。', '/site-logos/chinese-treasures-digital-bible-society.png', '/site-images/chinese-treasures-digital-bible-society.webp', c.id, 31, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 17) WHERE sites.slug = 'chinese-treasures-digital-bible-society';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('chinese-treasures-digital-bible-society', 'zh-Hant', '信仰寶庫', '數碼聖經協會編制的華語基督教電子資料彙編。', '這是由 SABDA 保存的第 5 版書目入口，可按資料類別瀏覽聖經、註釋和基督教書籍。'),
('chinese-treasures-digital-bible-society', 'en', 'Chinese Treasures', 'A Chinese-language Christian digital library compiled by the Digital Bible Society.', 'This SABDA-hosted index for version 5 groups Bible texts, commentaries, and Christian books by collection.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 201, 'bible-powerpoint', '圣经简报站', 'BiblePoint', 'https://www.sjppt.net/', '以简报呈现经文与背景的中文查经资料站。', '可按经卷浏览圣经学习简报、录音和视频，可用于个人预习或小组查经。', '/site-logos/bible-powerpoint.png', '/site-images/bible-powerpoint.webp', c.id, 17, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16) WHERE sites.slug = 'bible-powerpoint';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('bible-powerpoint', 'zh-Hant', '聖經簡報站', '以簡報呈現經文與背景的中文查經資料站。', '可按經卷瀏覽聖經學習簡報、錄音和視頻，可用於個人預習或小組查經。'),
('bible-powerpoint', 'en', 'BiblePoint', 'A Chinese Bible study site offering presentations on passages and their background.', 'Browse presentations, recordings, and video by book of the Bible for personal preparation or group study.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 202, 'loveuno', '爱诺园', 'LoveUno', 'https://loveuno.com/', '中华基督教网络发展协会提供的基督徒交友平台。', '平台面向有交友需要的基督徒，注册和交流前可先查阅站方的服务与隐私说明。', '/site-logos/loveuno.png', '/site-images/loveuno.webp', c.id, 26, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'loveuno';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('loveuno', 'zh-Hant', '愛諾園', '中華基督教網絡發展協會提供的基督徒交友平臺。', '平臺面向有交友需要的基督徒，註冊和交流前可先查閱站方的服務與隱私說明。'),
('loveuno', 'en', 'LoveUno', 'A Christian dating platform operated by the Chinese Christian Internet Development Association.', 'The service helps Christians meet others. Review its service and privacy information before registering or sharing personal details.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 203, 'chinese-christian-studies', '汉语基督教研究网', 'Chinese Christian Studies Network', 'https://chinesecs.cn/', '汇集汉语基督教研究资讯与文献的学术网站。', '可查找基督教在华历史、期刊、学术活动和数字馆藏。学术资料可按研究主题查阅。', '/site-logos/chinese-christian-studies.png', '/site-images/chinese-christian-studies.webp', c.id, 32, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16, 17) WHERE sites.slug = 'chinese-christian-studies';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('chinese-christian-studies', 'zh-Hant', '漢語基督教研究網', '彙集漢語基督教研究資訊與文獻的學術網站。', '可查找基督教在華歷史、期刊、學術活動和數字館藏。學術資料可按研究主題查閱。'),
('chinese-christian-studies', 'en', 'Chinese Christian Studies Network', 'An academic website for Chinese Christian studies and related literature.', 'Find material on the history of Christianity in China, journals, academic events, and digital collections.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 204, 'christian-study-centre-chinese-religion-culture', '基督教中国宗教文化研究社', 'Christian Study Centre on Chinese Religion and Culture', 'https://www.csccrc.org/', '研究中国宗教文化与基督教的香港机构。', '官网介绍宗文社的历史与工作，可查阅研究出版物、通讯和相关活动。', '/site-logos/christian-study-centre-chinese-religion-culture.png', '/site-images/christian-study-centre-chinese-religion-culture.webp', c.id, 48, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'christian-study-centre-chinese-religion-culture';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('christian-study-centre-chinese-religion-culture', 'zh-Hant', '基督教中國宗教文化研究社', '研究中國宗教文化與基督教的香港機構。', '官網介紹宗文社的歷史與工作，可查閱研究出版物、通訊和相關活動。'),
('christian-study-centre-chinese-religion-culture', 'en', 'Christian Study Centre on Chinese Religion and Culture', 'A Hong Kong center studying Christianity, Chinese religions, and culture.', 'Its website introduces the center and provides access to publications, newsletters, and information on its activities.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 205, 'ifuyin', '福音影视网', 'Fuyin TV', 'https://www.fuyin.tv/', '华语基督教影音平台，收录讲道、见证、敬拜与课程。', '影音按主题组织，可浏览福音信息、婚姻家庭、初信学习、神学课程和诗歌。', '/site-logos/ifuyin.png', '/site-images/ifuyin.webp', c.id, 27, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16) WHERE sites.slug = 'ifuyin';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('ifuyin', 'zh-Hant', '福音影視網', '華語基督教影音平臺，收錄講道、見證、敬拜與課程。', '影音按主題組織，可瀏覽福音信息、婚姻家庭、初信學習、神學課程和詩歌。'),
('ifuyin', 'en', 'Fuyin TV', 'A Chinese Christian video site with sermons, testimonies, worship, and courses.', 'Browse media on evangelism, marriage and family, Christian foundations, theology, and worship music.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 206, 'christian-communications-canada', '加拿大恩福协会', 'Christian Communications Inc. of Canada', 'https://ccican.org/', '服务加拿大华人教会的基督教机构，提供培训和事工资讯。', '可查阅恩福协会的机构介绍、装备课程、教会合作及相关活动。', '/site-logos/christian-communications-canada.png', '/site-images/christian-communications-canada.webp', c.id, 49, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'christian-communications-canada';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('christian-communications-canada', 'zh-Hant', '加拿大恩福協會', '服務加拿大華人教會的基督教機構，提供培訓和事工資訊。', '可查閱恩福協會的機構介紹、裝備課程、教會合作及相關活動。'),
('christian-communications-canada', 'en', 'Christian Communications Inc. of Canada', 'A Christian organization serving Chinese churches in Canada.', 'Find information on the organization, training, church partnerships, and ministry events.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 207, 'chinese-christian-posters', '基督教海报', 'Chinese Christian Posters', 'https://ccposters.com/zh/pg/home/', '波士顿大学研究中心整理的中国基督教历史海报数字馆藏。', '可浏览近现代中国的基督教宣传画，并通过条目资料了解画作、馆藏来源及历史背景。网站提供中英文入口。', '/site-logos/chinese-christian-posters.png', '/site-images/chinese-christian-posters.webp', c.id, 33, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'chinese-christian-posters';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('chinese-christian-posters', 'zh-Hant', '基督教海報', '波士頓大學研究中心整理的中國基督教歷史海報數字館藏。', '可瀏覽近現代中國的基督教宣傳畫，並通過條目資料瞭解畫作、館藏來源及歷史背景。網站提供中英文入口。'),
('chinese-christian-posters', 'en', 'Chinese Christian Posters', 'A digital archive of historical Chinese Christian posters from a Boston University research center.', 'Browse posters and item records with historical information and holding institutions. The website has Chinese and English editions.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 208, 'canadian-chinese-alliance-churches', '加拿大华人宣道会联会', 'Canadian Chinese Alliance Churches Association', 'https://chinese.ccaca.org/', '加拿大华人宣道会的联会，提供成员堂会和宣教事工资讯。', '可从官网查阅联会介绍、堂会资料以及教会、植堂和宣教事工动态。', '/site-logos/canadian-chinese-alliance-churches.png', '/site-images/canadian-chinese-alliance-churches.webp', c.id, 50, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 16, 17) WHERE sites.slug = 'canadian-chinese-alliance-churches';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('canadian-chinese-alliance-churches', 'zh-Hant', '加拿大華人宣道會聯會', '加拿大華人宣道會的聯會，提供成員堂會和宣教事工資訊。', '可從官網查閱聯會介紹、堂會資料以及教會、植堂和宣教事工動態。'),
('canadian-chinese-alliance-churches', 'en', 'Canadian Chinese Alliance Churches Association', 'The association serving Chinese Alliance churches in Canada.', 'Its website introduces the association, member churches, church planting, and mission work.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 209, 'aihuimin', '爱回民·我们一起来', 'Love the Hui', 'https://www.aihuimin.org/', '面向华语基督徒的回族文化、跨文化关系和祷告资料。', '提供文化背景文章、学习材料、讲道和祷告指引，供希望了解回族邻舍与穆斯林社群的读者参考。', '/site-logos/aihuimin.png', '/site-images/aihuimin.webp', c.id, 34, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16) WHERE sites.slug = 'aihuimin';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('aihuimin', 'zh-Hant', '愛回民·我們一起來', '面向華語基督徒的回族文化、跨文化關係和禱告資料。', '提供文化背景文章、學習材料、講道和禱告指引，供希望瞭解回族鄰舍與穆斯林社群的讀者參考。'),
('aihuimin', 'en', 'Love the Hui', 'Chinese-language Christian resources on Hui culture, relationships, and prayer.', 'Browse cultural articles, study materials, sermons, and prayer guides for Christians seeking to better understand Hui and other Muslim neighbors.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 210, 'willingdon-church', '威灵顿教会', 'Willingdon Church', 'https://willingdon.org/zh/', '加拿大本拿比的教会，设中文网站与华语事工。', '中文页面提供聚会、活动和事工资料，英文主站可查阅教会详情。', '/site-logos/willingdon-church.png', '/site-images/willingdon-church.webp', c.id, 51, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'willingdon-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('willingdon-church', 'zh-Hant', '威靈頓教會', '加拿大本拿比的教會，設中文網站與華語事工。', '中文頁面提供聚會、活動和事工資料，英文主站可查閱教會詳情。'),
('willingdon-church', 'en', 'Willingdon Church', 'A church in Burnaby, Canada, with a Chinese-language website and ministry.', 'The Chinese section shares service and ministry information. The main site also has English church information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 211, 'burnaby-alliance-church', '本立比宣道会', 'Burnaby Alliance Church', 'https://www.bacfamily.org/', '加拿大本拿比的宣道会堂会，有国语、粤语和英语事工。', '可查看各语言崇拜、活动和教会事工，也可获取联络方式。', '/site-logos/burnaby-alliance-church.png', '/site-images/burnaby-alliance-church.webp', c.id, 52, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'burnaby-alliance-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('burnaby-alliance-church', 'zh-Hant', '本立比宣道會', '加拿大本拿比的宣道會堂會，有國語、粵語和英語事工。', '可查看各語言崇拜、活動和教會事工，也可獲取聯絡方式。'),
('burnaby-alliance-church', 'en', 'Burnaby Alliance Church', 'An Alliance church in Burnaby with Mandarin, Cantonese, and English ministries.', 'Find worship times, events, ministry information, and contact details by language.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 212, 'madison-chinese-christian-church', '麦城华人基督教会', 'Madison Chinese Christian Church', 'https://v4.madisonccc.org/', '美国威斯康星州麦迪逊的华人教会。', '官网有聚会安排、团契和教会介绍，可查询华语或英语相关事工。', '/site-logos/madison-chinese-christian-church.png', '/site-images/madison-chinese-christian-church.webp', c.id, 53, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'madison-chinese-christian-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('madison-chinese-christian-church', 'zh-Hant', '麥城華人基督教會', '美國威斯康星州麥迪遜的華人教會。', '官網有聚會安排、團契和教會介紹，可查詢華語或英語相關事工。'),
('madison-chinese-christian-church', 'en', 'Madison Chinese Christian Church', 'A Chinese church in Madison, Wisconsin.', 'The site has worship schedules, fellowship information, and details about its Chinese- and English-language ministries.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 213, 'christ-worship-centre', '基督敬拜中心', 'Christ Worship Centre', 'https://www.christworship.com/', '加拿大大温哥华地区的华人教会。', '可从官网查阅崇拜、讲道、团契和联络资料。', '/site-logos/christ-worship-centre.png', '/site-images/christ-worship-centre.webp', c.id, 54, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 16, 17) WHERE sites.slug = 'christ-worship-centre';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('christ-worship-centre', 'zh-Hant', '基督敬拜中心', '加拿大大溫哥華地區的華人教會。', '可從官網查閱崇拜、講道、團契和聯絡資料。'),
('christ-worship-centre', 'en', 'Christ Worship Centre', 'A Chinese church in the Metro Vancouver area, Canada.', 'The website provides worship, sermon, fellowship, and contact information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 214, 'marlboro-church', '玛波罗教会', 'Church in Marlboro', 'https://www.churchinmarlboro.org/Chinese%20index.html', '美国新泽西州玛波罗的教会，设华语和英文网页。', '华语网站提供教会介绍、聚会资料、信息与旧刊。安排有变动时请向教会核实。', '/site-logos/marlboro-church.png', '/site-images/marlboro-church.webp', c.id, 55, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'marlboro-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('marlboro-church', 'zh-Hant', '瑪波羅教會', '美國新澤西州瑪波羅的教會，設華語和英文網頁。', '華語網站提供教會介紹、聚會資料、信息與舊刊。安排有變動時請向教會核實。'),
('marlboro-church', 'en', 'Church in Marlboro', 'A church in Marlboro, New Jersey, with Chinese- and English-language pages.', 'The Chinese site provides church information, meeting details, messages, and archived newsletters. Contact the church for current schedules.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 215, 'winnipeg-chinese-alliance-church', '温城华人宣道会', 'Winnipeg Chinese Alliance Church', 'https://wcac-wpg.org/', '加拿大温尼伯的华人宣道会，提供多语种聚会入口。', '官网入口连接国语、粤语和英语事工，可查看各语言的聚会安排与联络信息。', '/site-logos/winnipeg-chinese-alliance-church.png', '/site-images/winnipeg-chinese-alliance-church.webp', c.id, 56, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'winnipeg-chinese-alliance-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('winnipeg-chinese-alliance-church', 'zh-Hant', '溫城華人宣道會', '加拿大溫尼伯的華人宣道會，提供多語種聚會入口。', '官網入口連接國語、粵語和英語事工，可查看各語言的聚會安排與聯絡信息。'),
('winnipeg-chinese-alliance-church', 'en', 'Winnipeg Chinese Alliance Church', 'A Chinese Alliance church in Winnipeg, Canada, with ministries in multiple languages.', 'Its main page links to Mandarin, Cantonese, and English ministries with service and contact information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 216, 'pacific-grace-mb-church', '基督教颂恩堂', 'Pacific Grace MB Church', 'https://pgmbc.com/zh-hans/', '加拿大温哥华的华人门诺弟兄会堂会。', '官网提供简体、繁体及英文页面。可查阅崇拜时间、证道、团契及教会活动。', '/site-logos/pacific-grace-mb-church.png', '/site-images/pacific-grace-mb-church.webp', c.id, 57, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'pacific-grace-mb-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('pacific-grace-mb-church', 'zh-Hant', '基督教頌恩堂', '加拿大溫哥華的華人門諾弟兄會堂會。', '官網提供簡體、繁體及英文頁面。可查閱崇拜時間、證道、團契及教會活動。'),
('pacific-grace-mb-church', 'en', 'Pacific Grace MB Church', 'A Chinese Mennonite Brethren church in Vancouver, Canada.', 'Its website has Simplified Chinese, Traditional Chinese, and English pages, with worship times, sermons, and group information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 217, 'pei-chinese-church', '基督教以勒教会', 'Providence Evangelical International Church', 'https://www.peichurch.org/', '加拿大爱德华王子岛的华人教会。', '官网介绍教会的植堂背景，并提供崇拜、查经与社区活动资讯。', '/site-logos/pei-chinese-church.png', '/site-images/pei-chinese-church.webp', c.id, 58, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'pei-chinese-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('pei-chinese-church', 'zh-Hant', '基督教以勒教會', '加拿大愛德華王子島的華人教會。', '官網介紹教會的植堂背景，並提供崇拜、查經與社區活動資訊。'),
('pei-chinese-church', 'en', 'Providence Evangelical International Church', 'A Chinese church on Prince Edward Island, Canada.', 'Its official site shares the church''s history along with worship, Bible study, and community information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 218, 'chinese-bible-church-greater-boston', '波士顿郊区华人圣经教会', 'Chinese Bible Church of Greater Boston', 'https://cm.cbcgb.org/cbcgb-hp', '美国大波士顿地区的华人教会，设国语及其他语言事工。', '国语事工网站提供主日崇拜、团契、小组、教会地址及联络入口。', '/site-logos/chinese-bible-church-greater-boston.png', '/site-images/chinese-bible-church-greater-boston.webp', c.id, 59, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'chinese-bible-church-greater-boston';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('chinese-bible-church-greater-boston', 'zh-Hant', '波士頓郊區華人聖經教會', '美國大波士頓地區的華人教會，設國語及其他語言事工。', '國語事工網站提供主日崇拜、團契、小組、教會地址及聯絡入口。'),
('chinese-bible-church-greater-boston', 'en', 'Chinese Bible Church of Greater Boston', 'A Chinese church in Greater Boston with Mandarin and other language ministries.', 'Its Mandarin site provides Sunday service information, fellowship and small group details, directions, and contact information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 219, 'irvine-canaan-christian-community-church', '尔湾迦南基督教会', 'Irvine Canaan Christian Community Church', 'https://www.icccc.org/', '美国加州尔湾的华人教会，提供证道与聚会资讯。', '官网可查阅主日证道、教会近况、同工介绍和各项事工。', '/site-logos/irvine-canaan-christian-community-church.png', '/site-images/irvine-canaan-christian-community-church.webp', c.id, 60, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 16, 17) WHERE sites.slug = 'irvine-canaan-christian-community-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('irvine-canaan-christian-community-church', 'zh-Hant', '爾灣迦南基督教會', '美國加州爾灣的華人教會，提供證道與聚會資訊。', '官網可查閱主日證道、教會近況、同工介紹和各項事工。'),
('irvine-canaan-christian-community-church', 'en', 'Irvine Canaan Christian Community Church', 'A Chinese church in Irvine, California, with sermon and worship information.', 'Browse Sunday sermons, church updates, staff introductions, and ministry information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 220, 'xindian-top-church', '基督教新店行道会', 'Top Church', 'https://topchurch.net/', '台湾新北市新店区的基督教会，提供聚会资讯和直播入口。', '官网汇集主日聚会时间、地址、线上直播和活动资讯。', '/site-logos/xindian-top-church.png', '/site-images/xindian-top-church.webp', c.id, 61, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'xindian-top-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('xindian-top-church', 'zh-Hant', '基督教新店行道會', '臺灣新北市新店區的基督教會，提供聚會資訊和直播入口。', '官網彙集主日聚會時間、地址、線上直播和活動資訊。'),
('xindian-top-church', 'en', 'Top Church', 'A Christian church in Xindian, New Taipei City, with services and livestreams.', 'Find Sunday service times, locations, livestreams, and church events.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 221, 'bread-of-life-taipei', '台北灵粮堂', 'Bread of Life Christian Church in Taipei', 'https://www.breadoflife.taipei/', '台湾台北的基督教会，提供崇拜直播、讲道及聚会资讯。', '台北灵粮堂官网可查阅聚会时间、地点、讲道、小组与各项教会事工。', '/site-logos/bread-of-life-taipei.png', '/site-images/bread-of-life-taipei.webp', c.id, 62, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'bread-of-life-taipei';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('bread-of-life-taipei', 'zh-Hant', '臺北靈糧堂', '臺灣台北的基督教會，提供崇拜直播、講道及聚會資訊。', '臺北靈糧堂官網可查閱聚會時間、地點、講道、小組與各項教會事工。'),
('bread-of-life-taipei', 'en', 'Bread of Life Christian Church in Taipei', 'A Taipei church with worship livestreams, sermons, and service information.', 'The official site lists service times, locations, sermons, groups, and ministries.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 222, 'reformed-church-in-america', '美国归正教会', 'Reformed Church in America', 'https://www.rca.org/', '源于荷兰改革宗传统的北美新教宗派。', '官网可查询成员教会、宗派历史、信仰传统及宣教和教会事工资源。', '/site-logos/reformed-church-in-america.png', '/site-images/reformed-church-in-america.webp', c.id, 63, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16, 17) WHERE sites.slug = 'reformed-church-in-america';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('reformed-church-in-america', 'zh-Hant', '美國歸正教會', '源於荷蘭改革宗傳統的北美新教宗派。', '官網可查詢成員教會、宗派歷史、信仰傳統及宣教和教會事工資源。'),
('reformed-church-in-america', 'en', 'Reformed Church in America', 'A North American Protestant denomination rooted in the Dutch Reformed tradition.', 'Its official site offers a church finder, denominational history, beliefs, and ministry and mission resources.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 223, 'tsuen-wan-alliance-church', '基督教宣道会荃湾堂', 'Tsuen Wan Alliance Church', 'https://www.twccma.org/', '香港荃湾的宣道会堂会，提供崇拜、讲道和团契资料。', '可从官网查看教会历史、聚会安排、网上信息和联络方式。', '/site-logos/tsuen-wan-alliance-church.png', '/site-images/tsuen-wan-alliance-church.webp', c.id, 64, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'tsuen-wan-alliance-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('tsuen-wan-alliance-church', 'zh-Hant', '基督教宣道會荃灣堂', '香港荃灣的宣道會堂會，提供崇拜、講道和團契資料。', '可從官網查看教會歷史、聚會安排、網上信息和聯絡方式。'),
('tsuen-wan-alliance-church', 'en', 'Tsuen Wan Alliance Church', 'An Alliance church in Tsuen Wan, Hong Kong, with worship, sermons, and fellowship resources.', 'The website provides church history, service schedules, online messages, and contact information.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 224, 'china-christian-times', '基督时报', 'China Christian Times', 'https://www.chinachristiantimes.com/', '面向中文读者的基督教资讯与报道平台。', '可浏览中国和海外基督教新闻、教会动态、社会文化报道与评论。', '/site-logos/china-christian-times.png', '/site-images/china-christian-times.webp', c.id, 28, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 6, 12, 16) WHERE sites.slug = 'china-christian-times';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('china-christian-times', 'zh-Hant', '基督時報', '面向中文讀者的基督教資訊與報道平臺。', '可瀏覽中國和海外基督教新聞、教會動態、社會文化報道與評論。'),
('china-christian-times', 'en', 'China Christian Times', 'A Chinese-language Christian news and reporting platform.', 'Browse Christian news, church updates, cultural reporting, and commentary from China and abroad.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 225, 'christian-times-hong-kong', '时代论坛', 'Christian Times Hong Kong', 'https://christiantimes.org.hk/Common/Reader/Version/Show.jsp?Pid=101&Version=0&Charset=gb2312', '香港基督教媒体，提供教会新闻、社会评论和专栏。', '网站可浏览教会与公共议题报道、评论和部分周报内容。订阅与阅读权限以站方说明为准。', '/site-logos/christian-times-hong-kong.png', '/site-images/christian-times-hong-kong.webp', c.id, 29, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'christian-times-hong-kong';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('christian-times-hong-kong', 'zh-Hant', '時代論壇', '香港基督教媒體，提供教會新聞、社會評論和專欄。', '網站可瀏覽教會與公共議題報道、評論和部分週報內容。訂閱與閱讀權限以站方說明為準。'),
('christian-times-hong-kong', 'en', 'Christian Times Hong Kong', 'A Hong Kong Christian publication covering churches, society, and public affairs.', 'Browse reporting, commentary, columns, and selected content from the weekly paper. Access varies by article.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 226, 'golden-lampstand', '金灯台活页刊', 'Golden Lampstand', 'https://chs.goldenlampstand.org/index.php', '金灯台出版社的中文基督教刊物，刊载释经、灵修及教会事工文章。', '网站提供历期文章与目录，也可继续查找相关书籍和研经材料。', '/site-logos/golden-lampstand.png', '/site-images/golden-lampstand.webp', c.id, 30, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'golden-lampstand';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('golden-lampstand', 'zh-Hant', '金燈臺活頁刊', '金燈臺出版社的中文基督教刊物，刊載釋經、靈脩及教會事工文章。', '網站提供歷期文章與目錄，也可繼續查找相關書籍和研經材料。'),
('golden-lampstand', 'en', 'Golden Lampstand', 'A Chinese Christian periodical from Golden Lampstand Publishing Society.', 'Browse back issues, Bible exposition, devotional articles, and material on church ministry.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 227, 'christian-daily-news-taiwan', '基督教今日报', 'Christian Daily News Taiwan', 'https://www.cdn-news.org/', '台湾华语基督教新闻网站，报道教会活动与信仰见证。', '可浏览台湾及海外教会新闻、专题报道、人物故事和其他信仰内容。', '/site-logos/christian-daily-news-taiwan.png', '/site-images/christian-daily-news-taiwan.webp', c.id, 31, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'christian-daily-news-taiwan';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('christian-daily-news-taiwan', 'zh-Hant', '基督教今日報', '臺灣華語基督教新聞網站，報道教會活動與信仰見證。', '可瀏覽臺灣及海外教會新聞、專題報道、人物故事和其他信仰內容。'),
('christian-daily-news-taiwan', 'en', 'Christian Daily News Taiwan', 'A Chinese-language Christian news site based in Taiwan.', 'Browse church news from Taiwan and abroad, features, profiles, and faith stories.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 228, 'truth-monthly', '真理报', 'Truth Monthly', 'https://truthmonthly.com/', '在加拿大创办的华语福音报刊，提供信仰与生活文章。', '可查阅网上文章和各期内容，主题涵盖信仰见证、家庭、生活和福音信息。', '/site-logos/truth-monthly.png', '/site-images/truth-monthly.webp', c.id, 32, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 16, 17) WHERE sites.slug = 'truth-monthly';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('truth-monthly', 'zh-Hant', '真理報', '在加拿大創辦的華語福音報刊，提供信仰與生活文章。', '可查閱網上文章和各期內容，主題涵蓋信仰見證、家庭、生活和福音信息。'),
('truth-monthly', 'en', 'Truth Monthly', 'A Chinese Christian periodical founded in Canada, with articles on faith and everyday life.', 'Browse issues and articles on Christian testimony, family, daily life, and the gospel.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 229, 'journal-research-christianity-china', '中国基督教研究', 'Journal of Research for Christianity in China', 'https://chinesecs.cn/jrcc', '研究中国基督教历史与现状的学术期刊。', '由汉语基督教研究网提供期刊入口，可浏览历期目录及以中国基督教为主题的研究文章。', '/site-logos/journal-research-christianity-china.png', '/site-images/journal-research-christianity-china.webp', c.id, 35, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16, 17) WHERE sites.slug = 'journal-research-christianity-china';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('journal-research-christianity-china', 'zh-Hant', '中國基督教研究', '研究中國基督教歷史與現狀的學術期刊。', '由漢語基督教研究網提供期刊入口，可瀏覽歷期目錄及以中國基督教為主題的研究文章。'),
('journal-research-christianity-china', 'en', 'Journal of Research for Christianity in China', 'An academic journal on the history and present-day study of Christianity in China.', 'Its page on the Chinese Christian Studies Network links to past issues and research articles.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 230, 'reformed-classics-press', '改革宗经典出版社', 'Reformed Classics Publishing', 'https://china-truth.com/', '华语改革宗神学出版社，提供出版书目与相关资源。', '官网可浏览释经、系统神学和教牧学等主题的图书资料。', '/site-logos/reformed-classics-press.png', '/site-images/reformed-classics-press.webp', c.id, 33, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16, 17) WHERE sites.slug = 'reformed-classics-press';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('reformed-classics-press', 'zh-Hant', '改革宗經典出版社', '華語改革宗神學出版社，提供出版書目與相關資源。', '官網可瀏覽釋經、系統神學和教牧學等主題的圖書資料。'),
('reformed-classics-press', 'en', 'Reformed Classics Publishing', 'A Chinese-language publisher of Reformed theology and related resources.', 'Browse books on biblical interpretation, systematic theology, and pastoral ministry.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 231, 'twr-seminary-on-the-air', '空中神学院', 'Seminary on the Air', 'https://www.kongshenwang.com/', '环球广播开办的华语线上圣经与神学培训。', '网站提供课程及学习资讯，帮助华语教会同工和信徒按自己的进度接受装备。', '/site-logos/twr-seminary-on-the-air.png', '/site-images/twr-seminary-on-the-air.webp', c.id, 36, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16, 17) WHERE sites.slug = 'twr-seminary-on-the-air';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('twr-seminary-on-the-air', 'zh-Hant', '空中神學院', '環球廣播開辦的華語線上聖經與神學培訓。', '網站提供課程及學習資訊，幫助華語教會同工和信徒按自己的進度接受裝備。'),
('twr-seminary-on-the-air', 'en', 'Seminary on the Air', 'Chinese Bible and theology training from Trans World Radio.', 'The site provides course and study information for Chinese-speaking church workers and learners studying at their own pace.')
ON CONFLICT (slug, locale) DO NOTHING;
