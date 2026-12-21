-- Add two verified Hong Kong seminary websites.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
                   category_id, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 125) THEN NULL ELSE 125 END,
       'bible-seminary-of-hong-kong', '香港神学院', 'Bible Seminary of Hong Kong', 'https://www.bshk.edu.hk/', '香港九龙塘的神学院，提供神学学位、公开旁听和延伸课程。', '香港神学院于 1952 年在香港创立，原名香港圣经学院。[校本部课程](https://www.bshk.edu.hk/course/maincourse/)列有道学硕士、基督教研究硕士和神学学士等，官网也提供公开旁听及延伸课程资讯。可查阅[学院历史](https://www.bshk.edu.hk/about/history/)及[信仰立场](https://www.bshk.edu.hk/about/belief/)，了解办学背景。', '/site-logos/bible-seminary-of-hong-kong.png', '/site-images/bible-seminary-of-hong-kong.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0)
FROM categories c WHERE c.name = '神学院校'
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'bible-seminary-of-hong-kong' AND t.id IN (1, 7, 12, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
VALUES ('bible-seminary-of-hong-kong', 'zh-Hant', '香港神學院', '香港九龍塘的神學院，提供神學學位、公開旁聽和延伸課程。', '香港神學院於 1952 年在香港創立，原名香港聖經學院。[校本部課程](https://www.bshk.edu.hk/course/maincourse/)列有道學碩士、基督教研究碩士和神學學士等，官網也提供公開旁聽及延伸課程資訊。可查閱[學院歷史](https://www.bshk.edu.hk/about/history/)及[信仰立場](https://www.bshk.edu.hk/about/belief/)，了解辦學背景。'),
       ('bible-seminary-of-hong-kong', 'en', 'Bible Seminary of Hong Kong', 'A seminary in Kowloon Tong offering theology degrees, public auditing, and extension courses.', 'Founded in Hong Kong in 1952, the seminary lists its Master of Divinity, Master of Christian Studies, and Bachelor of Theology on the [programmes page](https://www.bshk.edu.hk/course/maincourse/). The Chinese website also covers public auditing and extension courses. See the [seminary history](https://www.bshk.edu.hk/about/history/) and [statement of faith](https://www.bshk.edu.hk/about/belief/) for more about the institution.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
                   category_id, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 126) THEN NULL ELSE 126 END,
       'bethel-bible-seminary-hong-kong', '伯特利神学院', 'Bethel Bible Seminary', 'https://www.bethelhk.org/', '香港跨宗派神学院，提供牧职培育、辅导牧养及属灵塑造课程。', '伯特利神学院官网介绍牧职培育、辅导牧养、属灵塑造及城市转化与领导课程。[关于伯神](https://www.bethelhk.org/%E8%AA%8D%E8%AD%98%E4%BC%AF%E7%A5%9E/%E9%97%9C%E6%96%BC%E4%BC%AF%E7%A5%9E/)介绍学院宗旨与信仰立场；[入学申请](https://www.bethelhk.org/%E5%85%A5%E8%AE%80%E4%BC%AF%E7%A5%9E/)提供报读流程和所需资料。', '/site-logos/bethel-bible-seminary-hong-kong.png', '/site-images/bethel-bible-seminary-hong-kong.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0)
FROM categories c WHERE c.name = '神学院校'
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'bethel-bible-seminary-hong-kong' AND t.id IN (1, 7, 12, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
VALUES ('bethel-bible-seminary-hong-kong', 'zh-Hant', '伯特利神學院', '香港跨宗派神學院，提供牧職培育、輔導牧養及屬靈塑造課程。', '伯特利神學院官網介紹牧職培育、輔導牧養、屬靈塑造及城市轉化與領導課程。[關於伯神](https://www.bethelhk.org/%E8%AA%8D%E8%AD%98%E4%BC%AF%E7%A5%9E/%E9%97%9C%E6%96%BC%E4%BC%AF%E7%A5%9E/)介紹學院宗旨與信仰立場；[入學申請](https://www.bethelhk.org/%E5%85%A5%E8%AE%80%E4%BC%AF%E7%A5%9E/)提供報讀流程和所需資料。'),
       ('bethel-bible-seminary-hong-kong', 'en', 'Bethel Bible Seminary', 'An interdenominational Hong Kong seminary offering pastoral ministry, counselling, and spiritual formation programmes.', 'The Chinese website covers pastoral ministry, pastoral counselling, spiritual formation, and urban transformation and leadership. The [seminary overview](https://www.bethelhk.org/%E8%AA%8D%E8%AD%98%E4%BC%AF%E7%A5%9E/%E9%97%9C%E6%96%BC%E4%BC%AF%E7%A5%9E/) describes its mission and statement of faith. The [admissions page](https://www.bethelhk.org/%E5%85%A5%E8%AE%80%E4%BC%AF%E7%A5%9E/) explains how to apply and what documents are required.')
ON CONFLICT (slug, locale) DO NOTHING;
