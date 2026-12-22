INSERT INTO sites (slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, category_id, created_at, updated_at, position)
SELECT 'shepherds-global-classroom', 'Shepherds Global Classroom（SGC）', 'Shepherds Global Classroom', 'https://shepherdsglobal.org/zh-hans/', '免费圣经与门徒训练课程，可阅读简繁中文教材，并选听音频。', 'SGC 提供免费的在线神学与门徒训练课程，涵盖旧约、新约、基督教信仰和灵命塑造。可浏览[简体中文课程](https://courses.shepherdsglobal.org/simplified-chinese/)、[繁体中文课程](https://courses.shepherdsglobal.org/traditional-chinese/)，或试读[《旧约探索》第 2 课：创世记](https://courses.shepherdsglobal.org/simplified-chinese/exploring-the-old-testament/lesson/2-%E5%88%9B%E4%B8%96%E8%AE%B0)。部分课程提供音频；纸本教材另售。', '/site-logos/shepherds-global-classroom-10029222ff7d.webp', '/site-images/shepherds-global-classroom-340ba1f3825a.webp', '["/site-images/shepherds-global-classroom-340ba1f3825a.webp"]', 2, '2026-12-22 13:18:27', '2026-12-22 13:18:27',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'shepherds-global-classroom' AND t.id IN (1, 3, 5, 11, 12, 16, 17, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('shepherds-global-classroom', 'zh-Hant', 'Shepherds Global Classroom（SGC）', '免費聖經與門徒訓練課程，可閱讀繁簡中文教材，並選聽音訊。', 'SGC 提供免費的線上神學與門徒訓練課程，涵蓋舊約、新約、基督教信仰和靈命塑造。可瀏覽[繁體中文課程](https://courses.shepherdsglobal.org/traditional-chinese/)、[簡體中文課程](https://courses.shepherdsglobal.org/simplified-chinese/)，或試讀[簡體版《舊約探索》第 2 課：創世記](https://courses.shepherdsglobal.org/simplified-chinese/exploring-the-old-testament/lesson/2-%E5%88%9B%E4%B8%96%E8%AE%B0)。部分課程提供音訊；紙本教材另售。'),
  ('shepherds-global-classroom', 'en', 'Shepherds Global Classroom (SGC)', 'Free biblical studies and discipleship courses, with Chinese text lessons and selected audio.', 'SGC offers free online courses on the Old and New Testaments, Christian beliefs, and spiritual formation. Explore the [Simplified Chinese courses](https://courses.shepherdsglobal.org/simplified-chinese/) and [Traditional Chinese courses](https://courses.shepherdsglobal.org/traditional-chinese/), or read the [sample Genesis lesson in Simplified Chinese](https://courses.shepherdsglobal.org/simplified-chinese/exploring-the-old-testament/lesson/2-%E5%88%9B%E4%B8%96%E8%AE%B0). Audio is available for selected courses; print editions are sold separately.')
ON CONFLICT (slug, locale) DO NOTHING;
