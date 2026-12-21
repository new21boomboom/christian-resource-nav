-- Point the Pengyou Lingting download link to the new official mobile download page.
UPDATE sites
SET description = replace(replace(description, 'https://lysh.azureedge.net/lysh/share/share.html', 'https://fsap.azureedge.net/pylt.html?t=1789105448684'), '列出 Android、iOS、Windows 和 macOS 的安装入口。', '提供 Android 和 iOS 的下载入口。'),
    updated_at = '2026-12-06 09:27:13'
WHERE slug = 'pengyou-lingting' AND instr(description, 'https://lysh.azureedge.net/lysh/share/share.html') > 0;

UPDATE site_translations
SET description = CASE locale
  WHEN 'zh-Hant' THEN replace(replace(description, 'https://lysh.azureedge.net/lysh/share/share.html', 'https://fsap.azureedge.net/pylt.html?t=1789105448684'), '列出 Android、iOS、Windows 和 macOS 的安裝入口。', '提供 Android 和 iOS 的下載入口。')
  WHEN 'en' THEN replace(replace(description, 'https://lysh.azureedge.net/lysh/share/share.html', 'https://fsap.azureedge.net/pylt.html?t=1789105448684'), 'lists installers for Android, iOS, Windows, and macOS.', 'provides downloads for Android and iOS.')
END
WHERE slug = 'pengyou-lingting' AND locale IN ('zh-Hant', 'en') AND instr(description, 'https://lysh.azureedge.net/lysh/share/share.html') > 0;
