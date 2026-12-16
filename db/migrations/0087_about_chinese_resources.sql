UPDATE site_settings
SET about_text = REPLACE(about_text, '各处的基督教资源', '各处的中文基督教资源'),
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1 AND INSTR(about_text, '各处的基督教资源') > 0;
