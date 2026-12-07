UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'yale-divinity-library' AND published = 1;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
                   category_id, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 122) THEN NULL ELSE 122 END,
       'trinity-theological-college-singapore', '新加坡三一神学院', 'Trinity Theological College', 'https://www.ttc.edu.sg/chinese/', '新加坡神学院校，提供华文与英文神学教育。中文官网可查阅学位课程及入学资讯。', '新加坡三一神学院为教会和基督教事工培养人才。[课程页面](https://www.ttc.edu.sg/chinese/study-at-ttc/)列出基本学位、研究院学位和延伸课程；[学院使命与信仰宣言](https://www.ttc.edu.sg/chinese/about/mission/)介绍办学宗旨和信仰立场。申请条件和授课语言以各项目页面为准。', '/site-logos/trinity-theological-college-singapore.png', '/site-images/trinity-theological-college-singapore.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0)
FROM categories c WHERE c.name = '神学院校'
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'trinity-theological-college-singapore' AND t.id IN (1, 3, 10, 12, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
VALUES ('trinity-theological-college-singapore', 'zh-Hant', '新加坡三一神學院', '新加坡神學院校，提供華文與英文神學教育。中文官網可查閱學位課程及入學資訊。', '新加坡三一神學院為教會和基督教事工培育人才。[課程頁面](https://www.ttc.edu.sg/chinese/study-at-ttc/)列出基本學位、研究院學位和延伸課程；[學院使命與信仰宣言](https://www.ttc.edu.sg/chinese/about/mission/)介紹辦學宗旨和信仰立場。申請條件和授課語言以各課程頁面為準。'),
       ('trinity-theological-college-singapore', 'en', 'Trinity Theological College (Singapore)', 'A Singapore seminary offering theological education in Chinese and English. This link opens the Chinese website.', 'Trinity Theological College prepares people for church and Christian ministry. Its [programmes page](https://www.ttc.edu.sg/chinese/study-at-ttc/) lists basic and advanced degrees and extension courses. The [mission and statement of faith](https://www.ttc.edu.sg/chinese/about/mission/) describe the college’s purpose and beliefs. See each programme for admission requirements and language of instruction.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
                   category_id, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 123) THEN NULL ELSE 123 END,
       'singapore-bible-college', '新加坡神学院', 'Singapore Bible College', 'https://www.sbc.edu.sg/zh/', '新加坡跨宗派神学院，设有华文与英文神学系。中文官网提供课程和报读资讯。', '新加坡神学院是一所福音派、跨宗派神学院。[华文神学系](https://www.sbc.edu.sg/zh/academics/school-of-theology-chinese/)介绍华文神学课程，中文官网也提供辅导课程、入学要求和[网上申请](https://www.sbc.edu.sg/zh/admission/getting-started/online-application-forms/)等资讯。具体授课语言与要求以各课程页面为准。', '/site-logos/singapore-bible-college.png', '/site-images/singapore-bible-college.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0)
FROM categories c WHERE c.name = '神学院校'
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'singapore-bible-college' AND t.id IN (1, 3, 10, 12, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
VALUES ('singapore-bible-college', 'zh-Hant', '新加坡神學院', '新加坡跨宗派神學院，設有華文與英文神學系。中文官網提供課程和報讀資訊。', '新加坡神學院是一所福音派、跨宗派神學院。[華文神學系](https://www.sbc.edu.sg/zh/academics/school-of-theology-chinese/)介紹華文神學課程，中文官網也提供輔導課程、入學要求和[網上申請](https://www.sbc.edu.sg/zh/admission/getting-started/online-application-forms/)等資訊。實際授課語言與要求以各課程頁面為準。'),
       ('singapore-bible-college', 'en', 'Singapore Bible College', 'An interdenominational seminary in Singapore with Chinese- and English-language schools of theology. This link opens the Chinese website.', 'Singapore Bible College is an evangelical, interdenominational seminary. Its [School of Theology (Chinese)](https://www.sbc.edu.sg/zh/academics/school-of-theology-chinese/) describes the Chinese-language theological programmes. The Chinese site also provides counselling programme information, admission requirements, and [online application forms](https://www.sbc.edu.sg/zh/admission/getting-started/online-application-forms/). Check each programme for its language and requirements.')
ON CONFLICT (slug, locale) DO NOTHING;
