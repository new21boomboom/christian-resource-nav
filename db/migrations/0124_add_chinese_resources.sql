INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, category_id, position)
SELECT 263, 'afcspace', '使者书房', 'AFC Space', 'https://www.afcspace.org/', '提供华语电子书、有声书、圣经课程和查经资料。', '使者书房的线上内容平台提供电子书和有声书，也整理圣经课程、查经和福音资料，可按主题浏览阅读与收听内容。', '/site-logos/afcspace-5856f3e0b925.webp', 2, (SELECT COALESCE(MAX(position), -1) + 1 FROM sites WHERE category_id = 2)
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) SELECT id, 6 FROM sites WHERE slug = 'afcspace' AND EXISTS (SELECT 1 FROM categories WHERE id = 6);

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 17) WHERE sites.slug = 'afcspace';

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('afcspace', 'zh-Hant', '使者書房', '提供華語電子書、有聲書、聖經課程和查經資料。', '使者書房的線上內容平台提供電子書和有聲書，也整理聖經課程、查經和福音資料，可按主題瀏覽閱讀與收聽內容。'),
  ('afcspace', 'en', 'AFC Space', 'Chinese Christian ebooks, audiobooks, Bible courses, and study materials.', 'AFC Space offers ebooks and audiobooks alongside Bible courses, study materials, and evangelism resources. Readers can browse the collection by topic.') ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, category_id, position)
SELECT 264, 'dao-voices', '道声', NULL, 'https://www.daovoices.com/', '收录华语讲道录音、查经和研经文字资料。', '道声是一个华语查经与讲道资料库。可按圣经书卷或专题浏览查经文章，也可在线收听讲道录音。', '/site-logos/dao-voices-1e797068b77f.webp', 6, (SELECT COALESCE(MAX(position), -1) + 1 FROM sites WHERE category_id = 6)
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) SELECT id, 2 FROM sites WHERE slug = 'dao-voices' AND EXISTS (SELECT 1 FROM categories WHERE id = 2);

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12) WHERE sites.slug = 'dao-voices';

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('dao-voices', 'zh-Hant', '道聲', '收錄華語講道錄音、查經和研經文字資料。', '道聲是一個華語查經與講道資料庫。可按聖經書卷或專題瀏覽查經文章，也可線上收聽講道錄音。'),
  ('dao-voices', 'en', 'Dao Voices', 'Chinese sermon recordings, Bible studies, and written study materials.', 'Dao Voices is a Chinese-language Bible study and sermon library. Browse articles by Bible book or topic, or listen to sermon recordings online.') ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, category_id, position)
SELECT 265, 'fenzhi-bible-study', '华恩圣经研究网', 'China Grace Mission', 'https://fenzhi.org/', '提供中文圣经研读、救恩专题、图解和教义资料。', '华恩圣经研究网整理救恩、圣经难题及教义等专题，也提供圣经图解、儿童圣经故事和国语录音。', '/site-logos/fenzhi-bible-study-38149526a9b2.webp', 1, (SELECT COALESCE(MAX(position), -1) + 1 FROM sites WHERE category_id = 1)
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12) WHERE sites.slug = 'fenzhi-bible-study';

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('fenzhi-bible-study', 'zh-Hant', '華恩聖經研究網', '提供中文聖經研讀、救恩專題、圖解和教義資料。', '華恩聖經研究網整理救恩、聖經難題及教義等專題，也提供聖經圖解、兒童聖經故事和國語錄音。'),
  ('fenzhi-bible-study', 'en', 'China Grace Mission', 'Chinese Bible studies, resources on salvation and doctrine, and illustrated guides.', 'China Grace Mission collects Chinese Bible study materials on salvation, difficult Bible passages, and doctrine, along with illustrated guides, Bible stories for children, and Mandarin audio recordings.') ON CONFLICT (slug, locale) DO NOTHING;
