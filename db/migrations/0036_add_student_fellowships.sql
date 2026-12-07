-- Add the Hong Kong and Taiwan student fellowships to Church & Organizations.
WITH new_sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at) AS (
  VALUES
  (134, 'hong-kong-fellowship-of-evangelical-students', '香港基督徒学生福音团契', 'Fellowship of Evangelical Students (H.K.)', 'https://fes.org.hk/', '香港学生事工机构，提供大专团契、查经训练和基督教出版资讯。', '香港基督徒学生福音团契（FES）服务香港的学生及毕业生。官网可查阅[大专部事工](https://ic.fes.org.hk/)、学生团契活动和查经训练，也可通过[文字部](https://literature.fes.org.hk/)浏览出版资讯。', '/site-logos/hong-kong-fellowship-of-evangelical-students.png', '/site-images/hong-kong-fellowship-of-evangelical-students.webp', 3, 30, '2026-12-06 13:44:36', '2026-12-06 13:44:36'),
  (135, 'taiwan-campus-evangelical-fellowship', '台湾校园福音团契', 'Campus Evangelical Fellowship', 'https://www.cef.tw/', '台湾学生事工机构，提供校园团契资讯、查经营会和大专灵修班。', '校园福音团契（CEF）在台湾开展校园学生事工。官网可查阅各地校园团契、营会及事工消息，也可通过[大专灵修班](https://bible.cef.tw/)了解读经与门徒训练。团契的[机构介绍](https://www.cef.tw/program/page.php?id=135)载有其使命及历史。', '/site-logos/taiwan-campus-evangelical-fellowship.png', '/site-images/taiwan-campus-evangelical-fellowship.webp', 3, 31, '2026-12-06 13:44:36', '2026-12-06 13:44:36')
)
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at
FROM new_sites WHERE EXISTS (SELECT 1 FROM categories WHERE categories.id = new_sites.category_id)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug IN ('hong-kong-fellowship-of-evangelical-students', 'taiwan-campus-evangelical-fellowship') AND t.id IN (1, 7, 12, 17);

WITH copy (slug, locale, display_name, short_description, description) AS (
  VALUES
  ('hong-kong-fellowship-of-evangelical-students', 'zh-Hant', '香港基督徒學生福音團契', '香港學生事工機構，提供大專團契、研經訓練和基督教出版資訊。', '香港基督徒學生福音團契（FES）服務香港的學生及畢業生。官網可查閱[大專部事工](https://ic.fes.org.hk/)、學生團契活動和研經訓練，亦可透過[文字部](https://literature.fes.org.hk/)瀏覽出版資訊。'),
  ('hong-kong-fellowship-of-evangelical-students', 'en', 'Fellowship of Evangelical Students (Hong Kong)', 'A Hong Kong student ministry with campus fellowships, Bible study training, and Christian publications.', 'The Fellowship of Evangelical Students (FES) serves students and graduates in Hong Kong. Its Chinese-language site links to [tertiary student ministry](https://ic.fes.org.hk/), fellowship activities, Bible study training, and [publications](https://literature.fes.org.hk/).'),
  ('taiwan-campus-evangelical-fellowship', 'zh-Hant', '台灣校園福音團契', '台灣學生事工機構，提供校園團契資訊、查經營會和大專靈修班。', '校園福音團契（CEF）在台灣開展校園學生事工。官網可查閱各地校園團契、營會及事工消息，亦可透過[大專靈修班](https://bible.cef.tw/)了解讀經與門徒訓練。團契的[機構簡介](https://www.cef.tw/program/page.php?id=135)載有其使命及歷史。'),
  ('taiwan-campus-evangelical-fellowship', 'en', 'Campus Evangelical Fellowship (Taiwan)', 'A Taiwanese student ministry with campus fellowships, Bible study camps, and devotional training.', 'Campus Evangelical Fellowship (CEF) serves students across Taiwan. Its Chinese-language website lists campus fellowships and camps and links to [Bible reading and discipleship training](https://bible.cef.tw/). The [about page](https://www.cef.tw/program/page.php?id=135) explains its mission and history.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, locale, display_name, short_description, description
FROM copy WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = copy.slug)
ON CONFLICT (slug, locale) DO NOTHING;
