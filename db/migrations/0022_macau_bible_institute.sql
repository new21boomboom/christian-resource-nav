-- Add the official Macau Bible Institute website.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
                   category_id, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 127) THEN NULL ELSE 127 END,
       'macau-bible-institute', '澳门圣经学院', 'Macau Bible Institute', 'https://www.macaubible.org/', '澳门不隶属宗派的神学院，提供牧职训练和信徒领袖培训。', '澳门圣经学院创办于 1982 年。[牧职训练课程](https://www.macaubible.org/%E5%AD%B8%E9%99%A2%E8%AA%B2%E7%A8%8B/%E7%89%A7%E8%81%B7%E8%A8%93%E7%B7%B4%E8%AA%B2%E7%A8%8B/)介绍道学硕士、神学学士及神学文凭等项目，官网也设有兼读的信徒领袖培训资讯。可查阅学院的[信仰立场](https://www.macaubible.org/%E6%AD%B7%E5%8F%B2%E7%B0%A1%E4%BB%8B/%E4%BF%A1%E4%BB%B0/)，或切换至[英文官网](https://www.macaubible.org/eng/)。', '/site-logos/macau-bible-institute.png', '/site-images/macau-bible-institute.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0)
FROM categories c WHERE c.name = '神学院校'
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'macau-bible-institute' AND t.id IN (1, 3, 7, 12, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
VALUES ('macau-bible-institute', 'zh-Hant', '澳門聖經學院', '澳門不隸屬宗派的神學院，提供牧職訓練和信徒領袖培訓。', '澳門聖經學院創辦於 1982 年。[牧職訓練課程](https://www.macaubible.org/%E5%AD%B8%E9%99%A2%E8%AA%B2%E7%A8%8B/%E7%89%A7%E8%81%B7%E8%A8%93%E7%B7%B4%E8%AA%B2%E7%A8%8B/)介紹道學碩士、神學學士及神學文憑等課程，官網也提供兼讀的信徒領袖培訓資訊。可查閱學院的[信仰立場](https://www.macaubible.org/%E6%AD%B7%E5%8F%B2%E7%B0%A1%E4%BB%8B/%E4%BF%A1%E4%BB%B0/)，或切換至[英文官網](https://www.macaubible.org/eng/)。'),
       ('macau-bible-institute', 'en', 'Macau Bible Institute', 'A nondenominational seminary in Macau offering pastoral training and programmes for lay leaders.', 'Founded in 1982, Macau Bible Institute lists Master of Divinity, Bachelor of Theology, and Diploma in Theology programmes on its [pastoral training page](https://www.macaubible.org/%E5%AD%B8%E9%99%A2%E8%AA%B2%E7%A8%8B/%E7%89%A7%E8%81%B7%E8%A8%93%E7%B7%B4%E8%AA%B2%E7%A8%8B/). It also offers part-time training for lay leaders. See the [statement of faith](https://www.macaubible.org/%E6%AD%B7%E5%8F%B2%E7%B0%A1%E4%BB%8B/%E4%BF%A1%E4%BB%B0/) or visit the [English website](https://www.macaubible.org/eng/).')
ON CONFLICT (slug, locale) DO NOTHING;
