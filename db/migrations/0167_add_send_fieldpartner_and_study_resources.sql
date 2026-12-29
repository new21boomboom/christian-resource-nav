INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 316, 'send-international','SEND 国际差传协会',NULL,'https://www.send.org/taiwan','https://www.send.org/','了解跨文化宣教、门徒训练和植堂，查找参与机会和代祷资料。','SEND 国际差传协会与各地教会合作，差派宣教士到较少有机会接触福音的群体中，开展门徒训练并建立教会。中文入口为台湾办公室，可先阅读[华人事工的异象与使命](https://www.send.org/send-taiwan--about)，或查看[宣教代祷](https://www.send.org/pray-taiwan)。','/site-logos/send-international-a28d187b5ee3.webp','/site-images/send-international-6a8555e05a34.webp','["/site-images/send-international-6a8555e05a34.webp"]','["/site-images/send-international-en-309dfafde148.webp"]', 3, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 317, 'fieldpartner','禾场伙伴网络宣教学院','FieldPartner International','https://fpinter.org/','https://fieldpartner.org/','从出发前的预备到返国适应，按宣教阶段选课，查找代祷资料。','禾场伙伴邀请有跨文化经验的宣教士分享实际经历。[中文课程](https://fpinter.org/courses/)按预备期、禾场期和返国期整理，也有给差会和教会的材料。小组安排宣教祷告会时，可以从[全球祷告地图](https://fpinter.org/prayer-maps/)选一个国家，了解当地需要。','/site-logos/fieldpartner-8be79218e71d.webp','/site-images/fieldpartner-f9d356f0b1c7.webp','["/site-images/fieldpartner-f9d356f0b1c7.webp"]','["/site-images/fieldpartner-en-387f3ff7fbe6.webp"]', 2, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 318, 'bible-study-downloads','圣经研读课件下载','Bible Study Downloads','https://biblestudydownloads.org/languages/chinese/','https://biblestudydownloads.org/','按圣经书卷和主题下载中文查经讲义、PDF 和可编辑的 PowerPoint 课件。','准备查经或主日学时，可以从中文页面按书卷和主题找课件。《圣经的常见主题》按创世记到启示录的顺序整理了五百多张幻灯片。大部分资料由 Rick Griffith 博士编写。官网说明部分译文使用了人工智能，备课时请对照经文核实。','/site-logos/bible-study-downloads-b402455d2f28.webp','/site-images/bible-study-downloads-3f3ad7822908.webp','["/site-images/bible-study-downloads-3f3ad7822908.webp"]','["/site-images/bible-study-downloads-en-d138ba85865a.webp"]', 1, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 319, 'everystudent-taiwan','EveryStudent 台湾大学生信仰问答',NULL,'https://everystudent.com.tw/',NULL,'从孤单、苦难和人际关系谈起，回应大学生对上帝和耶稣的疑问。','台湾学园传道会数字策略团队为大学生整理的信仰探索网站。可以从「生命话题」阅读与父母相处、面对孤单等文章，也可以从[耶稣是谁？](https://everystudent.com.tw/content/WhoIsHe/faith201/)开始了解基督教信仰。','/site-logos/everystudent-taiwan-83a1d2da570c.webp','/site-images/everystudent-taiwan-d64cf7c20476.webp','["/site-images/everystudent-taiwan-d64cf7c20476.webp"]','["/site-images/everystudent-taiwan-d64cf7c20476.webp"]', 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'send-international' AND t.id IN (1, 3, 11, 12, 17, 24)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'fieldpartner' AND t.id IN (1, 3, 11, 12, 17, 21)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'bible-study-downloads' AND t.id IN (1, 3, 5, 11, 12, 20)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'everystudent-taiwan' AND t.id IN (1, 7, 12, 17, 20);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('send-international', 'zh-Hant', 'SEND 國際差傳協會', '了解跨文化宣教、門徒訓練和植堂，查找參與機會和代禱資料。', 'SEND 國際差傳協會與各地教會合作，差派宣教士到較少有機會接觸福音的群體中，開展門徒訓練並建立教會。中文入口為台灣辦公室，可先閱讀[華人事工的異象與使命](https://www.send.org/send-taiwan--about)，或查看[宣教代禱](https://www.send.org/pray-taiwan)。'),
  ('send-international', 'en', 'SEND International', 'Explore cross-cultural missions, church planting and ways to pray or serve with SEND.', 'SEND partners with churches to train disciples and plant churches among people with little access to the gospel. Explore service opportunities or read about [SEND’s approach](https://www.send.org/unitedstates/aboutus). The [Taiwan office](https://www.send.org/taiwan) offers information for Chinese speakers.'),
  ('fieldpartner', 'zh-Hant', '禾場伙伴網路宣教學院', '從出發前的預備到返國適應，按宣教階段選課，查找代禱資料。', '禾場伙伴邀請有跨文化經驗的宣教士分享實際經歷。[中文課程](https://fpinter.org/courses/)按預備期、禾場期和返國期整理，也有給差會和教會的材料。小組安排宣教禱告會時，可以從[全球禱告地圖](https://fpinter.org/prayer-maps/)選一個國家，了解當地需要。'),
  ('fieldpartner', 'en', 'FieldPartner International', 'Find cross-cultural missions training for preparation, life on the field and the transition home.', 'FieldPartner’s [courses](https://fieldpartner.org/courses/) draw on missionaries’ experiences before departure, on the field and after returning home. Sending churches can also find training materials. The [Chinese site](https://fpinter.org/) includes country prayer guides.'),
  ('bible-study-downloads', 'zh-Hant', '聖經研讀課件下載', '按聖經書卷和主題下載中文查經講義、PDF 和可編輯的 PowerPoint 課件。', '準備查經或主日學時，可以從中文頁面按書卷和主題找課件。《聖經的常見主題》按創世記到啟示錄的順序整理了五百多張投影片。大部分資料由 Rick Griffith 博士編寫。官網說明部分譯文使用了人工智慧，備課時請對照經文核實。'),
  ('bible-study-downloads', 'en', 'Bible Study Downloads', 'Download free Bible study notes, PDFs and editable slides by book, topic or language.', 'Browse courses from Genesis to Revelation and adapt slides for a class or study group. Most materials were written by Dr. Rick Griffith. The site notes that some translations used AI. See the [Chinese collection](https://biblestudydownloads.org/languages/chinese/) for translated teaching materials.'),
  ('everystudent-taiwan', 'zh-Hant', 'EveryStudent 台灣大學生信仰問答', '從孤單、苦難和人際關係談起，回應大學生對上帝和耶穌的疑問。', '台灣學園傳道會數位策略團隊為大學生整理的信仰探索網站。可以從「生命話題」閱讀與父母相處、面對孤單等文章，也可以從[耶穌是誰？](https://everystudent.com.tw/content/WhoIsHe/faith201/)開始了解基督教信仰。'),
  ('everystudent-taiwan', 'en', 'EveryStudent Taiwan', 'Chinese-language articles for students exploring faith, suffering, loneliness and relationships.', 'The digital team at Taiwan Campus Crusade for Christ publishes articles in Traditional Chinese for university students. Explore questions about loneliness and family relationships or start with [Who is Jesus?](https://everystudent.com.tw/content/WhoIsHe/faith201/).')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
