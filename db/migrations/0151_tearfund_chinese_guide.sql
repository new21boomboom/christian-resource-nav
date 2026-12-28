UPDATE sites
SET description = description || '可阅读[《在我们的社区减低灾难风险》（繁体中文 PDF）](https://learn.tearfund.org/-/media/learn/resources/series/roots/disaster-risk-reduction-roots-chin-version)。',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'tearfund' AND instr(description, 'https://learn.tearfund.org/-/media/learn/resources/series/roots/disaster-risk-reduction-roots-chin-version') = 0;

UPDATE site_translations
SET description = description || CASE locale
  WHEN 'zh-Hant' THEN '可閱讀[《在我們的社區減低災難風險》（繁體中文 PDF）](https://learn.tearfund.org/-/media/learn/resources/series/roots/disaster-risk-reduction-roots-chin-version)。'
  WHEN 'en' THEN ' Read [Reducing Risk of Disaster in Our Communities (Traditional Chinese PDF)](https://learn.tearfund.org/-/media/learn/resources/series/roots/disaster-risk-reduction-roots-chin-version).'
END
WHERE slug = 'tearfund' AND locale IN ('zh-Hant', 'en')
  AND instr(description, 'https://learn.tearfund.org/-/media/learn/resources/series/roots/disaster-risk-reduction-roots-chin-version') = 0;
