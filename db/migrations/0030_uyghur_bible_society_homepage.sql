-- Use the association's official homepage and clarify the scope of the published translation.
UPDATE sites
SET url = 'https://cn.umkj.org/',
    short_description = '维吾尔语圣经协会官网，介绍现代维吾尔语圣经翻译项目，提供新约和部分旧约经文。',
    description = '维吾尔语圣经协会致力于将圣经翻译成现代维吾尔语。可从[协会介绍](https://cn.umkj.org/guanyu_women/)了解翻译背景，也可在线阅读或[下载](https://cn.umkj.org/shengjing/xiazai/)协会发布的新约和部分旧约经文。YouVersion 提供[现代维吾尔语译本 HZUT](https://www.bible.com/languages/uig)（部分章节有音频）和[西里尔字母版 HZUTCYR](https://www.bible.com/languages/uig_cyr)。协会另设[英文官网](https://en.umkj.org/)。',
    updated_at = '2026-12-06 07:34:50'
WHERE slug = 'uyghur-bible-society' AND url = 'https://cn.umkj.org/shengjing/';

WITH copy (locale, short_description, description) AS (
  VALUES
  ('zh-Hant', '維吾爾語聖經協會官網，介紹現代維吾爾語聖經翻譯計劃，提供新約及部分舊約經文。', '維吾爾語聖經協會致力於將聖經翻譯成現代維吾爾語。可從[協會簡介](https://cn.umkj.org/guanyu_women/)了解翻譯背景，也可線上閱讀或[下載](https://cn.umkj.org/shengjing/xiazai/)協會發佈的新約及部分舊約經文。YouVersion 提供[現代維吾爾語譯本 HZUT](https://www.bible.com/languages/uig)（部分章節有音訊）及[西里爾字母版 HZUTCYR](https://www.bible.com/languages/uig_cyr)。協會亦設有[英文官網](https://en.umkj.org/)。'),
  ('en', 'Official website of the Uyghur Bible Society, with the New Testament and portions of the Old Testament.', 'The Uyghur Bible Society translates Scripture into modern Uyghur. Read about its [translation work](https://cn.umkj.org/guanyu_women/) and read or [download](https://cn.umkj.org/shengjing/xiazai/) the New Testament and portions of the Old Testament. YouVersion offers the [modern Uyghur translation (HZUT)](https://www.bible.com/languages/uig), with audio for selected chapters, and a [Cyrillic edition (HZUTCYR)](https://www.bible.com/languages/uig_cyr). The society also has an [English website](https://en.umkj.org/).')
)
UPDATE site_translations
SET short_description = (SELECT short_description FROM copy WHERE copy.locale = site_translations.locale),
    description = (SELECT description FROM copy WHERE copy.locale = site_translations.locale)
WHERE slug = 'uyghur-bible-society' AND locale IN (SELECT locale FROM copy);
