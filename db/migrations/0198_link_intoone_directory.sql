UPDATE sites SET description = replace(description, '华语基督教资源目录', '[华语基督教资源导航](https://www.intoone.org/christ.php)'), updated_at = CURRENT_TIMESTAMP
WHERE slug = 'intoone' AND instr(description, '华语基督教资源目录') > 0 AND instr(description, 'intoone.org/christ.php') = 0;

UPDATE site_translations SET description = replace(description, '華語基督教資源目錄', '[華語基督教資源導航](https://www.intoone.org/christ.php)')
WHERE slug = 'intoone' AND locale = 'zh-Hant' AND instr(description, 'intoone.org/christ.php') = 0;

UPDATE site_translations SET description = replace(description, 'directory of Christian resources', '[directory of Chinese-language Christian resources](https://www.intoone.org/christ.php)')
WHERE slug = 'intoone' AND locale = 'en' AND instr(description, 'intoone.org/christ.php') = 0;
