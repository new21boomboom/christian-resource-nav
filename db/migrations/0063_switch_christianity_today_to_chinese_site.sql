UPDATE sites SET url = 'https://zh.christianitytoday.com/',
  mainland_access_status = 'UNTESTED', availability_status = 'UNTESTED',
  availability_note = '', availability_checked_at = NULL,
  mainland_access_manual = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'christianity-today';
