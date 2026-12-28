INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 295, 'ccra', '中华基督教救助协会', 'Chinese Christian Relief Association', 'https://www.ccra.org.tw/', 'https://1919.org.tw/2021/e-ccra/index.html',
  '台湾基督教公益机构，提供食物援助、儿童陪读、家庭急难救助和灾害救援。',
  '中华基督教救助协会（CCRA）通过台湾各地的教会和社区服务家庭。官网介绍 1919 食物银行、陪读计划、急难家庭与重灾救助等服务，也可查阅各地的服务故事和财务报告。',
  '/site-logos/ccra-6e491f4ea7a4.webp', '/site-images/ccra-849076fd9227.webp',
  json_array('/site-images/ccra-849076fd9227.webp'), json_array('/site-images/ccra-en-eb307ed7c0bf.webp'),
  3, '2026-12-28 02:23:23', '2026-12-28 02:23:23', COALESCE(MAX(position), -1) + 1
FROM sites WHERE category_id = 3
HAVING EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'ccra' AND t.id IN (1, 3, 7, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('ccra', 'zh-Hant', '中華基督教救助協會', '台灣基督教公益機構，提供食物援助、兒童陪讀、家庭急難救助和災害救援。', '中華基督教救助協會（CCRA）透過台灣各地的教會和社區服務家庭。官網介紹 1919 食物銀行、陪讀計畫、急難家庭與重災救助等服務，也可查閱各地的服務故事和財務報告。'),
  ('ccra', 'en', 'Chinese Christian Relief Association', 'A Christian charity in Taiwan providing food assistance, tutoring, emergency aid and disaster relief.', 'The Chinese Christian Relief Association (CCRA) works with local churches in Taiwan to support families in need. Its English website introduces the 1919 Food Bank, tutoring for children, emergency assistance and disaster relief.')
ON CONFLICT (slug, locale) DO NOTHING;
