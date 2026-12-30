UPDATE sites
SET google_play_url = 'https://play.google.com/store/apps/details?id=com.cm.ystx',
    app_store_url = 'https://apps.apple.com/us/app/id6747029760',
    description = replace(description, ' · [Google Play](https://play.google.com/store/apps/details?id=com.cm.ystx) · [App Store](https://apps.apple.com/us/app/id6747029760)', ''),
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'yousheng-tongxing' AND instr(description, ' · [Google Play](https://play.google.com/store/apps/details?id=com.cm.ystx) · [App Store](https://apps.apple.com/us/app/id6747029760)') > 0;

UPDATE site_translations
SET description = replace(description, ' · [Google Play](https://play.google.com/store/apps/details?id=com.cm.ystx) · [App Store](https://apps.apple.com/us/app/id6747029760)', '')
WHERE slug = 'yousheng-tongxing' AND locale IN ('zh-Hant', 'en');
