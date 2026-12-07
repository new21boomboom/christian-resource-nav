-- Add the verified Chinese-language entry for Southwestern Baptist Theological Seminary.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
                   category_id, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 124) THEN NULL ELSE 124 END,
       'southwestern-baptist-theological-seminary', '西南浸信会神学院', 'Southwestern Baptist Theological Seminary', 'https://swbts.edu/chinese/', '美国得克萨斯州沃思堡的浸信会神学院，中文部提供在线神学教育。', '西南浸信会神学院是美国美南浸信会（SBC）所属的神学院。简体中文官网介绍中文神学研究硕士（MTS）、道学硕士（M.Div.）及申请资讯。也可浏览[繁体中文官网](https://swbts.edu/chinese-traditional/)或[英文学院简介](https://swbts.edu/about/)。课程与报读要求以校方公布为准。', '/site-logos/southwestern-baptist-theological-seminary.png', '/site-images/southwestern-baptist-theological-seminary.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0)
FROM categories c WHERE c.name = '神学院校'
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'southwestern-baptist-theological-seminary' AND t.id IN (1, 3, 5, 8, 12, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
VALUES ('southwestern-baptist-theological-seminary', 'zh-Hant', '西南浸信會神學院', '美國德州沃斯堡的浸信會神學院，中文部提供線上神學教育。', '西南浸信會神學院是美國美南浸信會（SBC）所屬的神學院。簡體中文官網介紹中文神學研究碩士（MTS）、道學碩士（M.Div.）及申請資訊。也可瀏覽[繁體中文官網](https://swbts.edu/chinese-traditional/)或[英文學院簡介](https://swbts.edu/about/)。課程與報讀要求以校方公告為準。'),
       ('southwestern-baptist-theological-seminary', 'en', 'Southwestern Baptist Theological Seminary', 'A Baptist seminary in Fort Worth, Texas, with online theological education through its Chinese Language Programs.', 'Southwestern Baptist Theological Seminary is a seminary of the Southern Baptist Convention (SBC). The Simplified Chinese website covers the Chinese Master of Theological Studies (MTS), Master of Divinity (M.Div.), and admissions. See also the [Traditional Chinese website](https://swbts.edu/chinese-traditional/) and [English seminary overview](https://swbts.edu/about/). Check with the seminary for current offerings and requirements.')
ON CONFLICT (slug, locale) DO NOTHING;
