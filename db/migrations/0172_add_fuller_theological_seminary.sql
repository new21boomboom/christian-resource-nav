INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 326, 'fuller-theological-seminary','福乐神学院','Fuller Theological Seminary','https://fuller.edu/chinese-studies-center-zh-hans/','https://handbooks.fuller.edu/academic-catalog/schools-and-programs','从中华研究中心了解华语学生支持、双语讲座和神学院学位项目。','福乐神学院（又译富勒神学院）的中华研究中心为华语学生提供学业咨询，举办中文和中英双语讲座，也为线上学生安排交流活动。想比较道学硕士、宣教、心理学及婚姻家庭治疗等方向，可查阅[英文学位与课程目录](https://handbooks.fuller.edu/academic-catalog/schools-and-programs)。','/site-logos/fuller-theological-seminary-97cd7a652702.webp','/site-images/fuller-theological-seminary-2456adf97a56.webp','["/site-images/fuller-theological-seminary-2456adf97a56.webp"]','["/site-images/fuller-theological-seminary-en-4beb12b0b72c.webp"]', 4, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 4), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 4 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'fuller-theological-seminary' AND t.id IN (1, 3, 8, 12, 16);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('fuller-theological-seminary', 'zh-Hant', '福樂神學院', '從中華研究中心了解華語學生支援、雙語講座和神學院學位課程。', '福樂神學院（又譯富勒神學院）的中華研究中心為華語學生提供學業諮詢，舉辦中文和中英雙語講座，也為線上學生安排交流活動。想比較道學碩士、宣教、心理學及婚姻家庭治療等方向，可查閱[英文學位與課程目錄](https://handbooks.fuller.edu/academic-catalog/schools-and-programs)。'),
  ('fuller-theological-seminary', 'en', 'Fuller Theological Seminary', 'Explore Fuller’s degree programs and support for Chinese-speaking students.', 'Compare programs in ministry, theology, mission, psychology, and marriage and family therapy in Fuller’s academic catalog. The [Chinese Studies Center](https://fuller.edu/chinese-studies-center/) offers academic advising, bilingual lectures and gatherings for Chinese-speaking students.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
