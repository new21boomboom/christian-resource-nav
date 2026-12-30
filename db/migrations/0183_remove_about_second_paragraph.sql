UPDATE site_settings
SET about_text = rtrim(substr(about_text, 1, instr(about_text, '也许你只是想读一段经文') - 1), char(13) || char(10)),
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1
  AND substr(about_text, instr(about_text, '也许你只是想读一段经文')) = '也许你只是想读一段经文，也许你正为家人或小组寻找材料。愿这份小小的目录让你少花一点时间找链接，多留一点时间读神的话，也把所领受的鼓励分享给别人。愿主与我们同在。';
