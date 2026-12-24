UPDATE site_settings
SET about_text = REPLACE(about_text, '也把所领受的鼓励分享给别人。', '也把所领受的鼓励分享给别人。愿主与我们同在。'),
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1
  AND INSTR(about_text, '也把所领受的鼓励分享给别人。') > 0
  AND INSTR(about_text, '也把所领受的鼓励分享给别人。愿主与我们同在。') = 0;
