-- Refresh the summaries used on cards and in search metadata.
UPDATE sites SET short_description = 'YouVersion 的网页版和圣经 App 提供中文等多语译本、读经计划及有声圣经。', updated_at = CURRENT_TIMESTAMP WHERE slug = 'youversion-bible';
UPDATE sites SET short_description = 'Logos 提供中文研经资源、圣经原文工具和注释，可在网页、电脑与手机上使用。', updated_at = CURRENT_TIMESTAMP WHERE slug = 'logos-bible-software';
UPDATE sites SET short_description = '微读圣经是华语读经 App，提供中文圣经译本、读经计划和音频。', updated_at = CURRENT_TIMESTAMP WHERE slug = 'wedevote-bible';
UPDATE site_translations SET short_description = 'YouVersion 的網頁版與聖經 App 提供中文等多語譯本、讀經計畫及有聲聖經。' WHERE slug = 'youversion-bible' AND locale = 'zh-Hant';
UPDATE site_translations SET short_description = 'Read and listen to the Bible in Chinese and other languages on YouVersion’s website or app, with reading plans.' WHERE slug = 'youversion-bible' AND locale = 'en';
UPDATE site_translations SET short_description = 'Logos 提供中文研經資源、聖經原文工具與註釋，可在網頁、電腦與手機上使用。' WHERE slug = 'logos-bible-software' AND locale = 'zh-Hant';
UPDATE site_translations SET short_description = 'Study the Bible on web, desktop, or mobile with Logos, using Chinese resources, original-language tools, and commentaries.' WHERE slug = 'logos-bible-software' AND locale = 'en';
UPDATE site_translations SET short_description = '微讀聖經是華語讀經 App，提供中文聖經譯本、讀經計畫與音訊。' WHERE slug = 'wedevote-bible' AND locale = 'zh-Hant';
UPDATE site_translations SET short_description = 'WeDevote is a Chinese Bible app with Chinese translations, reading plans, and Bible audio.' WHERE slug = 'wedevote-bible' AND locale = 'en';
