UPDATE site_settings
SET site_name = '恩典导航',
    about_text = REPLACE(REPLACE(about_text, 'AiFamily-爱之家', '恩典导航'), '爱之家', '恩典导航'),
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1 AND site_name IN ('爱之家', 'AiFamily-爱之家', '基督资源导航');
