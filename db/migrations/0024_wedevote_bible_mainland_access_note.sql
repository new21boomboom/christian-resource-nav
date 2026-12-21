UPDATE sites
SET description = '微读圣经的官方应用入口。可用译本、读经计划和音频内容可在产品官网或应用商店查看。

中国大陆用户无法直接访问微读圣经官网。

大陆可用安卓APP官方下载地址 v7.8.2：[安卓安装包](https://d.abideapp.com/apk/wdbiblehd_website_7_8_2.apk)', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'wedevote-bible';

UPDATE site_translations
SET description = '微讀聖經的官方應用入口。可用譯本、讀經計劃和音訊內容可在產品官網或應用商店檢視。

中國大陸使用者無法直接造訪微讀聖經官網。

大陸可用安卓APP官方下載地址 v7.8.2：[安卓安裝包](https://d.abideapp.com/apk/wdbiblehd_website_7_8_2.apk)'
WHERE slug = 'wedevote-bible' AND locale = 'zh-Hant';

UPDATE site_translations
SET description = 'Check the product site or app store for translations, plans, and audio.

Users in mainland China cannot access the WeDevote Bible website directly.

Official Android download for mainland China (v7.8.2): [Android installer](https://d.abideapp.com/apk/wdbiblehd_website_7_8_2.apk).'
WHERE slug = 'wedevote-bible' AND locale = 'en';
