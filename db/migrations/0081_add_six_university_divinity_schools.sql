-- Add six divinity schools with university affiliations.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 190, 'wycliffe-college', '威克里夫学院', 'Wycliffe College', 'https://wycliffecollege.ca/', '福音派圣公会传统，提供道学硕士和神学研究课程。', '学院位于加拿大多伦多，是多伦多神学院联盟成员。官网可查阅道学硕士、神学研究硕士及申请资讯。', '/site-logos/wycliffe-college.png', '/site-images/wycliffe-college.webp', c.id, 50, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16, 17) WHERE sites.slug = 'wycliffe-college';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('wycliffe-college', 'zh-Hant', '威克里夫學院', '福音派聖公會傳統，提供道學碩士和神學研究課程。', '學院位於加拿大多倫多，是多倫多神學院聯盟成員。官網可查閱道學碩士、神學研究碩士及申請資訊。'),
('wycliffe-college', 'en', 'Wycliffe College', 'An evangelical Anglican college offering divinity degrees and theological studies.', 'Based in Toronto, Canada, Wycliffe is a member of the Toronto School of Theology. Its website lists Master of Divinity and Master of Theological Studies programs and admissions information.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 191, 'emory-candler-school-of-theology', '埃默里大学坎德勒神学院', 'Candler School of Theology, Emory University', 'https://candler.emory.edu/', '联合卫理公会背景，提供道学硕士及教牧训练。', '学院位于美国亚特兰大。官网介绍道学硕士、教牧实习、其他学位课程及招生资讯。', '/site-logos/emory-candler-school-of-theology.png', '/site-images/emory-candler-school-of-theology.webp', c.id, 51, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16, 17) WHERE sites.slug = 'emory-candler-school-of-theology';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('emory-candler-school-of-theology', 'zh-Hant', '埃默里大學坎德勒神學院', '聯合衛理公會背景，提供道學碩士及教牧訓練。', '學院位於美國亞特蘭大。官網介紹道學碩士、教牧實習、其他學位課程及招生資訊。'),
('emory-candler-school-of-theology', 'en', 'Candler School of Theology, Emory University', 'A United Methodist school of theology offering divinity degrees and ministry training.', 'Based in Atlanta, the school provides information on its Master of Divinity, supervised ministry, other degree programs, and admissions.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 192, 'boston-university-school-of-theology', '波士顿大学神学院', 'Boston University School of Theology', 'https://www.bu.edu/sth/', '联合卫理公会背景，提供道学硕士、教牧博士及研究学位。', '官网可查阅道学硕士（含线上选项）、教牧学博士、研究学位及招生资讯。', '/site-logos/boston-university-school-of-theology.png', '/site-images/boston-university-school-of-theology.webp', c.id, 52, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16, 17) WHERE sites.slug = 'boston-university-school-of-theology';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('boston-university-school-of-theology', 'zh-Hant', '波士頓大學神學院', '聯合衛理公會背景，提供道學碩士、教牧博士及研究學位。', '官網可查閱道學碩士（含線上選項）、教牧學博士、研究學位及招生資訊。'),
('boston-university-school-of-theology', 'en', 'Boston University School of Theology', 'A United Methodist school offering divinity, ministry, and research degrees.', 'The official site describes the Master of Divinity, including an online option, the Doctor of Ministry, research degrees, and admissions.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 193, 'st-andrews-school-of-divinity', '圣安德鲁斯大学神学院', 'School of Divinity, University of St Andrews', 'https://www.st-andrews.ac.uk/divinity/', '英国神学院，提供圣经研究及基督教神学课程。', '学院位于苏格兰圣安德鲁斯。官网可查阅神学学士、研究生课程及圣经研究和神学研究方向。', '/site-logos/st-andrews-school-of-divinity.png', '/site-images/st-andrews-school-of-divinity.webp', c.id, 53, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 9, 12, 16, 17) WHERE sites.slug = 'st-andrews-school-of-divinity';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('st-andrews-school-of-divinity', 'zh-Hant', '聖安德魯斯大學神學院', '英國神學院，提供聖經研究及基督教神學課程。', '學院位於蘇格蘭聖安德魯斯。官網可查閱神學學士、研究生課程及聖經研究和神學研究方向。'),
('st-andrews-school-of-divinity', 'en', 'School of Divinity, University of St Andrews', 'A UK school offering biblical studies and Christian theology programs.', 'Based in St Andrews, Scotland, the school publishes information on its Bachelor of Divinity, postgraduate programs, and research in biblical studies and theology.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 194, 'vanderbilt-divinity-school', '范德堡大学神学院', 'Vanderbilt Divinity School', 'https://divinity.vanderbilt.edu/', '跨宗派神学院，提供道学硕士、神学研究硕士及教牧学博士。', '学院位于美国纳什维尔，承袭自由派新教传统。官网介绍各学位的课程、实践学习及招生。', '/site-logos/vanderbilt-divinity-school.png', '/site-images/vanderbilt-divinity-school.webp', c.id, 54, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16, 17) WHERE sites.slug = 'vanderbilt-divinity-school';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('vanderbilt-divinity-school', 'zh-Hant', '范德堡大學神學院', '跨宗派神學院，提供道學碩士、神學研究碩士及教牧學博士。', '學院位於美國納許維爾，承襲自由派新教傳統。官網介紹各學位的課程、實踐學習及招生。'),
('vanderbilt-divinity-school', 'en', 'Vanderbilt Divinity School', 'An interdenominational divinity school offering MDiv, MTS, and DMin programs.', 'Based in Nashville, the school traces its roots to liberal Protestantism. Its website provides degree requirements, practical learning opportunities, and admissions details.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 195, 'union-theological-seminary-new-york', '纽约协和神学院', 'Union Theological Seminary', 'https://utsnyc.edu/', '纽约的跨宗派神学院，与哥伦比亚大学合作，提供道学硕士和跨宗教研习。', '纽约协和神学院独立办学，与哥伦比亚大学有合作。官网可查阅道学硕士、跨宗教研习、招生资讯，以及与哥伦比亚大学社会工作学院合作的道学与社会工作双学位。', '/site-logos/union-theological-seminary-new-york.png', '/site-images/union-theological-seminary-new-york.webp', c.id, 55, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16, 17) WHERE sites.slug = 'union-theological-seminary-new-york';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('union-theological-seminary-new-york', 'zh-Hant', '紐約協和神學院', '紐約的跨宗派神學院，與哥倫比亞大學合作，提供道學碩士和跨宗教研習。', '紐約協和神學院獨立辦學，與哥倫比亞大學有合作。官網可查閱道學碩士、跨宗教研習、招生資訊，以及與哥倫比亞大學社會工作學院合作的道學與社會工作雙學位。'),
('union-theological-seminary-new-york', 'en', 'Union Theological Seminary', 'An interdenominational seminary in New York with Columbia University partnerships, divinity degrees, and interreligious studies.', 'Union is an independent seminary in New York City and a partner of Columbia University. Its website describes admissions, the Master of Divinity, interreligious studies, and the dual degree in divinity and social work with Columbia School of Social Work.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
