INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'theology-of-work', '工作神学', 'Theology of Work Project', 'https://zh-hans.theologyofwork.org/', 'https://www.theologyofwork.org/',
  '按圣经书卷查找与工作、职业选择和同事关系有关的经文注释。', '工作只是为了谋生吗？在「圣经注释」里，可以从创世记读起，看看人为什么要工作；也可以翻到箴言，读一读关于勤劳、诚实和待人处事的教导。网站另有职场灵修和祷告材料。',
  '/site-logos/theology-of-work-9a0635764174.webp', '/site-images/theology-of-work-02a823d2929a.webp', '["/site-images/theology-of-work-02a823d2929a.webp"]', '["/site-images/theology-of-work-en-dd28d10c1572.webp"]', NULL, NULL, 1,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '圣经与查经' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 5, 11, 12, 17)
WHERE s.slug = 'theology-of-work' AND s.url = 'https://zh-hans.theologyofwork.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = '在线学习'
WHERE s.slug = 'theology-of-work' AND s.url = 'https://zh-hans.theologyofwork.org/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '工作神學', '按聖經書卷查找與工作、職業選擇和同事關係有關的經文註釋。', '工作只是為了謀生嗎？在「聖經註釋」裡，可以從創世記讀起，看看人為什麼要工作；也可以翻到箴言，讀一讀關於勤勞、誠實和待人處事的教導。網站另有職場靈修和禱告材料。'
FROM sites WHERE slug = 'theology-of-work' AND url = 'https://zh-hans.theologyofwork.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Theology of Work Project', 'Bible commentary, devotionals and small group studies about work.', 'Start with Genesis to explore why people work, or turn to Proverbs for guidance on honesty and everyday decisions. The commentary follows the books of the Bible, while the topic index lets you start with a question about your job.'
FROM sites WHERE slug = 'theology-of-work' AND url = 'https://zh-hans.theologyofwork.org/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'desiring-god', '渴慕神', 'Desiring God', 'https://www.desiringgod.org/solid-joys?lang=zh', 'https://www.desiringgod.org/',
  '阅读约翰·派博的每日灵修《纯全喜乐》，查找中文文章和信仰问答。', '中文入口按日期列出每天的经文和灵修短文。想找有关祷告、婚姻或门徒训练的文章，可以翻阅[简体中文资源](https://www.desiringgod.org/languages/chinese-simplified.html)。Solid Joys 应用提供英文阅读和朗读。',
  '/site-logos/desiring-god-673568c44a8a.webp', '/site-images/desiring-god-1a197f33b8e6.webp', '["/site-images/desiring-god-1a197f33b8e6.webp"]', '["/site-images/desiring-god-en-4d9bdd1271b8.webp"]', 'https://play.google.com/store/apps/details?id=org.desiringgod.app', 'https://apps.apple.com/us/app/desiring-god-ft-solid-joys/id6764369476', 1,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '在线学习' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 5, 8, 12, 14, 17)
WHERE s.slug = 'desiring-god' AND s.url = 'https://www.desiringgod.org/solid-joys?lang=zh' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = '媒体与社区'
WHERE s.slug = 'desiring-god' AND s.url = 'https://www.desiringgod.org/solid-joys?lang=zh' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '渴慕神', '閱讀約翰·派博的每日靈修《純全喜樂》，查找中文文章和信仰問答。', '中文入口按日期列出每天的經文和靈修短文。想找有關禱告、婚姻或門徒訓練的文章，可以翻閱[簡體中文資源](https://www.desiringgod.org/languages/chinese-simplified.html)。Solid Joys 應用程式提供英文閱讀和朗讀。'
FROM sites WHERE slug = 'desiring-god' AND url = 'https://www.desiringgod.org/solid-joys?lang=zh';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Desiring God', 'Daily readings by John Piper, sermons, books and answers to questions about faith.', 'Read or listen to a short devotional in Solid Joys, or browse Ask Pastor John for answers to questions from listeners. A selection of articles and messages is available in [Simplified Chinese](https://www.desiringgod.org/languages/chinese-simplified.html).'
FROM sites WHERE slug = 'desiring-god' AND url = 'https://www.desiringgod.org/solid-joys?lang=zh';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'reasonable-faith', '合理的信仰', 'Reasonable Faith', 'https://cn.reasonablefaith.org/', 'https://www.reasonablefaith.org/',
  '威廉·莱恩·克雷格的护教文章与问答，讨论神的存在、苦难和耶稣复活。', '如果神是良善的，为什么世上还有苦难？中文站把这个问题分成两部分，分别讨论逻辑和可能性。你也可以从「每周问答」读起，看看克雷格怎样回应读者的具体疑问。',
  '/site-logos/reasonable-faith-ceb3be964aae.webp', '/site-images/reasonable-faith-0a3aabe82bba.webp', '["/site-images/reasonable-faith-0a3aabe82bba.webp"]', '["/site-images/reasonable-faith-en-6b495d102d3c.webp"]', NULL, NULL, 1,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '在线学习' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 8, 12, 17)
WHERE s.slug = 'reasonable-faith' AND s.url = 'https://cn.reasonablefaith.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '合理的信仰', '威廉·萊恩·克雷格的護教文章與問答，討論神的存在、苦難和耶穌復活。', '如果神是良善的，為什麼世上還有苦難？中文站把這個問題分成兩部分，分別討論邏輯和可能性。你也可以從「每週問答」讀起，看看克雷格怎樣回應讀者的具體疑問。'
FROM sites WHERE slug = 'reasonable-faith' AND url = 'https://cn.reasonablefaith.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Reasonable Faith', 'William Lane Craig answers questions about God, suffering and the resurrection of Jesus.', 'Search the Question of the Week archive for a specific objection, or follow a longer argument in the articles. Topics include the problem of evil, the origin of the universe and the historical case for the resurrection.'
FROM sites WHERE slug = 'reasonable-faith' AND url = 'https://cn.reasonablefaith.org/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'hymns-of-life', '生命诗歌', 'Hymns of Life', 'https://shengmingshige.net/listing', NULL,
  '按编号、歌名或主题查找中文诗歌，查看歌词和音乐下载入口。', '知道诗歌编号，可以直接在下载总目录里查找。只记得歌名中的几个字，可以用页面搜索；也可以按敬拜、祷告、事奉等主题选歌。',
  '/site-logos/hymns-of-life-6c6c7f9a55bd.webp', '/site-images/hymns-of-life-80ee2df9618b.webp', '["/site-images/hymns-of-life-80ee2df9618b.webp"]', '["/site-images/hymns-of-life-80ee2df9618b.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '赞美诗歌' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 12)
WHERE s.slug = 'hymns-of-life' AND s.url = 'https://shengmingshige.net/listing' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '生命詩歌', '按編號、歌名或主題查找中文詩歌，查看歌詞和音樂下載入口。', '知道詩歌編號，可以直接在下載總目錄裡查找。只記得歌名中的幾個字，可以用頁面搜尋；也可以按敬拜、禱告、事奉等主題選歌。'
FROM sites WHERE slug = 'hymns-of-life' AND url = 'https://shengmingshige.net/listing';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Hymns of Life', 'A Chinese hymn index with separate links for lyrics and music.', 'Find a hymn by number or search the page for part of its Chinese title. The topic lists include bilingual headings to help you browse by theme.'
FROM sites WHERE slug = 'hymns-of-life' AND url = 'https://shengmingshige.net/listing';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'reformed-beginner', '改革宗初学者', 'Reformed Beginner', 'https://www.reformedbeginner.net/', NULL,
  '从信经、要理问答和专题文章入门，了解改革宗信仰。', '想弄清称义和成圣的区别，可以在「内容分类」中分别查找两个主题。网站也收录教会历史、家庭敬拜和读经方面的文章。阅读前可先了解作者群的[信仰告白](https://www.reformedbeginner.net/statement-of-faith/)。',
  '/site-logos/reformed-beginner-d08374e33a1a.webp', '/site-images/reformed-beginner-163e38676dca.webp', '["/site-images/reformed-beginner-163e38676dca.webp"]', '["/site-images/reformed-beginner-163e38676dca.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '在线学习' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 12)
WHERE s.slug = 'reformed-beginner' AND s.url = 'https://www.reformedbeginner.net/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '改革宗初學者', '從信經、要理問答和專題文章入門，了解改革宗信仰。', '想弄清稱義和成聖的區別，可以在「內容分類」中分別查找兩個主題。網站也收錄教會歷史、家庭敬拜和讀經方面的文章。閱讀前可先了解作者群的[信仰告白](https://www.reformedbeginner.net/statement-of-faith/)。'
FROM sites WHERE slug = 'reformed-beginner' AND url = 'https://www.reformedbeginner.net/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Reformed Beginner', 'Chinese introductions to Reformed theology, confessions and catechisms.', 'Browse by author or topic to compare teachings on justification and sanctification, or look for articles on church history and family worship. The editors explain their theological position in their [statement of faith](https://www.reformedbeginner.net/statement-of-faith/).'
FROM sites WHERE slug = 'reformed-beginner' AND url = 'https://www.reformedbeginner.net/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'kosmos-china', '《世代》历史与思想杂志', 'Kosmos: A Journal of History and Ideas', 'https://www.kosmoschina.org/', NULL,
  '阅读教会历史、基督教思想和中国近现代史专题，下载各期杂志 PDF。', '想了解一段历史，可以从相关的书评或新书圆桌讨论读起。网站也刊登教会史研究和人物文章。要读完整一期，可在「PDF下载」中按期号查找。',
  '/site-logos/kosmos-china-631942363955.webp', '/site-images/kosmos-china-7fb7fd39821f.webp', '["/site-images/kosmos-china-7fb7fd39821f.webp"]', '["/site-images/kosmos-china-7fb7fd39821f.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '媒体与社区' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 12)
WHERE s.slug = 'kosmos-china' AND s.url = 'https://www.kosmoschina.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '《世代》歷史與思想雜誌', '閱讀教會歷史、基督教思想和中國近現代史專題，下載各期雜誌 PDF。', '想了解一段歷史，可以從相關的書評或新書圓桌討論讀起。網站也刊登教會史研究和人物文章。要讀完整一期，可在「PDF下載」中按期號查找。'
FROM sites WHERE slug = 'kosmos-china' AND url = 'https://www.kosmoschina.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Kosmos: A Journal of History and Ideas', 'A Chinese journal covering church history, Christian thought and modern China.', 'Read individual essays, book reviews and roundtable discussions, or browse the PDF archive to download complete issues in Chinese.'
FROM sites WHERE slug = 'kosmos-china' AND url = 'https://www.kosmoschina.org/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'overseas-campus', '海外校园机构', 'Overseas Campus Ministries', 'https://blog.oc.org/', NULL,
  '面向华人学生和学者的福音读物、信仰见证与培训材料。', '在「资源中心」可以按信仰、科学、生活和见证等主题找福音单张，也能查阅《海外校园》丛书和培训材料。想读有关教会生活和牧养的文章，可以继续浏览[《举目》](https://behold.oc.org/)。',
  '/site-logos/overseas-campus-19204d821946.webp', '/site-images/overseas-campus-749bc0b2218f.webp', '["/site-images/overseas-campus-749bc0b2218f.webp"]', '["/site-images/overseas-campus-749bc0b2218f.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 8, 12, 17)
WHERE s.slug = 'overseas-campus' AND s.url = 'https://blog.oc.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = '媒体与社区'
WHERE s.slug = 'overseas-campus' AND s.url = 'https://blog.oc.org/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '海外校園機構', '面向華人學生和學者的福音讀物、信仰見證與培訓材料。', '在「資源中心」可以按信仰、科學、生活和見證等主題找福音單張，也能查閱《海外校園》叢書和培訓材料。想讀有關教會生活和牧養的文章，可以繼續瀏覽[《舉目》](https://behold.oc.org/)。'
FROM sites WHERE slug = 'overseas-campus' AND url = 'https://blog.oc.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Overseas Campus Ministries', 'Chinese outreach and training materials for students and scholars.', 'The resource center organizes gospel tracts by topics such as science, everyday life and personal testimony. It also lists books and training materials. For articles on church life and pastoral ministry, visit [Behold](https://behold.oc.org/).'
FROM sites WHERE slug = 'overseas-campus' AND url = 'https://blog.oc.org/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'china-evangelistic-mission', '中华福音使命团', 'China Evangelistic Mission', 'https://cemhk.org.hk/', NULL,
  '了解中福团各地宣教工场，查找短宣、实习和差传教育资源。', '中华福音使命团于 1975 年成立，源于在泰国北部的短期布道。想了解宣教士在当地做什么，可以按地区阅读工场介绍和代祷消息。有意参与服侍，可查看短宣队和神学生实习的安排。',
  '/site-logos/china-evangelistic-mission-f49724f518b5.webp', '/site-images/china-evangelistic-mission-32851579f0e3.webp', '["/site-images/china-evangelistic-mission-32851579f0e3.webp"]', '["/site-images/china-evangelistic-mission-32851579f0e3.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 7, 12, 17)
WHERE s.slug = 'china-evangelistic-mission' AND s.url = 'https://cemhk.org.hk/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '中華福音使命團', '了解中福團各地宣教工場，查找短宣、實習和差傳教育資源。', '中華福音使命團於 1975 年成立，源於在泰國北部的短期佈道。想了解宣教士在當地做什麼，可以按地區閱讀工場介紹和代禱消息。有意參與服侍，可查看短宣隊和神學生實習的安排。'
FROM sites WHERE slug = 'china-evangelistic-mission' AND url = 'https://cemhk.org.hk/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'China Evangelistic Mission', 'Field reports, prayer updates and mission opportunities from the Hong Kong office.', 'Founded in 1975 after an outreach trip to northern Thailand, this interdenominational Chinese mission publishes reports by region. Its Chinese website also lists short-term teams, internships for seminary students and resources for churches.'
FROM sites WHERE slug = 'china-evangelistic-mission' AND url = 'https://cemhk.org.hk/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'mlj-trust', '钟马田讲道资源库', 'MLJ Trust', 'https://www.mljtrust.org/', NULL,
  '按圣经书卷、经文或主题查找钟马田的英文讲道录音。', 'MLJ Trust 整理了钟马田（Martyn Lloyd-Jones）的讲道原声。查考一段经文时，可以先找到对应的讲章，阅读摘要，再收听完整录音。也可以用 MLJ Sermons 应用下载后离线收听。',
  '/site-logos/mlj-trust-232545337e49.webp', '/site-images/mlj-trust-d931c3f4b3e2.webp', '["/site-images/mlj-trust-d931c3f4b3e2.webp"]', '["/site-images/mlj-trust-d931c3f4b3e2.webp"]', 'https://play.google.com/store/apps/details?id=com.mljsermons.mljsermonsappnew', 'https://apps.apple.com/us/app/mlj-sermons-bible-teaching/id819555751', 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '圣经与查经' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (3, 12, 14, 17, 20)
WHERE s.slug = 'mlj-trust' AND s.url = 'https://www.mljtrust.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = '在线学习'
WHERE s.slug = 'mlj-trust' AND s.url = 'https://www.mljtrust.org/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '鍾馬田講道資源庫', '按聖經書卷、經文或主題查找鍾馬田的英文講道錄音。', 'MLJ Trust 整理了鍾馬田（Martyn Lloyd-Jones）的講道原聲。查考一段經文時，可以先找到對應的講章，閱讀摘要，再收聽完整錄音。也可以用 MLJ Sermons 應用程式下載後離線收聽。'
FROM sites WHERE slug = 'mlj-trust' AND url = 'https://www.mljtrust.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'MLJ Trust', 'Search the original audio sermons of Martyn Lloyd-Jones by Scripture or topic.', 'Choose a book of the Bible and a passage, then read the summary before listening to the full sermon. The MLJ Sermons app also lets you save recordings for offline listening.'
FROM sites WHERE slug = 'mlj-trust' AND url = 'https://www.mljtrust.org/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'best-commentaries', 'Best Commentaries 圣经注释书评', 'Best Commentaries', 'https://bestcommentaries.com/zh/?culture=zh', 'https://bestcommentaries.com/?culture=en',
  '按圣经书卷比较注释书的评分、书评和推荐书单。', '准备查考一卷书，却不知道该选哪本注释？先选旧约或新约，再点进书卷，比较不同作者和系列的评价。网站提供中文界面，书目和评论以英文为主，不提供整套注释书的免费全文。',
  '/site-logos/best-commentaries-71b074dce2c4.webp', '/site-images/best-commentaries-f741bc6ffe94.webp', '["/site-images/best-commentaries-f741bc6ffe94.webp"]', '["/site-images/best-commentaries-en-5ae26f244fa9.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '圣经与查经' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 12, 13)
WHERE s.slug = 'best-commentaries' AND s.url = 'https://bestcommentaries.com/zh/?culture=zh' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', 'Best Commentaries 聖經註釋書評', '按聖經書卷比較註釋書的評分、書評和推薦書單。', '準備查考一卷書，卻不知道該選哪本註釋？先選舊約或新約，再點進書卷，比較不同作者和系列的評價。網站提供中文介面，書目和評論以英文為主，不提供整套註釋書的免費全文。'
FROM sites WHERE slug = 'best-commentaries' AND url = 'https://bestcommentaries.com/zh/?culture=zh';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Best Commentaries', 'Compare Bible commentaries by book, series, author and review score.', 'Choose a biblical book to compare commentaries, then check the reviews and reading lists from scholars and seminaries. This is a guide to choosing books, not a library of free full-text commentaries.'
FROM sites WHERE slug = 'best-commentaries' AND url = 'https://bestcommentaries.com/zh/?culture=zh';
