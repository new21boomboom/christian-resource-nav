DELETE FROM site_check_leases WHERE site_id IN (
  SELECT id FROM sites WHERE slug = 'zanmei-ipraise' AND url = 'https://www.zanmei.cc/'
);

UPDATE sites
SET url = 'https://www.zanmeishige.net/', short_description = '福音音乐 App，可在线收听原创诗歌，并下载手机或电脑客户端。', description = '「赞！」为福音音乐创作者提供发布作品的渠道，也提供在线收听功能。[手机 App 下载页面](https://js.zanplayer.com/)提供安卓和 iPhone 安装方式，也列有平板和电脑客户端。',
    mainland_access_manual = 0, mainland_access_status = 'UNTESTED',
    availability_status = 'UNTESTED', availability_checked_at = NULL, availability_note = '',
    health_status = 'UNKNOWN', health_checked_at = NULL, health_last_success_at = NULL,
    health_consecutive_failures = 0, health_auto_http_status = NULL,
    health_manual_status = NULL, health_manual_at = NULL, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'zanmei-ipraise' AND url = 'https://www.zanmei.cc/';

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('zanmei-ipraise', 'zh-Hant', '贊！讚美詩歌', '福音音樂 App，可線上收聽原創詩歌，並下載手機或電腦用戶端。', '「贊！」為福音音樂創作者提供發布作品的管道，也提供線上收聽功能。[手機 App 下載頁面](https://js.zanplayer.com/)提供 Android 和 iPhone 安裝方式，也列有平板和電腦用戶端。'),
  ('zanmei-ipraise', 'en', 'iPraise', 'A gospel music app with original songs and mobile and desktop downloads.', 'iPraise gives gospel musicians a place to share their work and visitors a place to listen. The [mobile app download page](https://js.zanplayer.com/) offers Android and iPhone installation options, along with tablet and desktop downloads.')
ON CONFLICT(slug, locale) DO UPDATE SET
  short_description = excluded.short_description, description = excluded.description;
