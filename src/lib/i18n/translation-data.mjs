export function translationRows(data) {
  return Object.entries(data).flatMap(([slug, byLocale]) => {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug) || Object.keys(byLocale).sort().join(',') !== 'en,zh-Hant') {
      throw new Error(`Invalid translation locales for ${slug}`);
    }
    return Object.entries(byLocale).map(([locale, copy]) => {
      const fields = [copy.name, copy.shortDescription, copy.description];
      if (!fields.every((text) => typeof text === 'string' && text.trim() && !text.includes('\0'))) {
        throw new Error(`Incomplete ${locale} translation for ${slug}`);
      }
      return [slug, locale, ...fields];
    });
  });
}

// The table contains only repository-managed copy. No settings, health, or editorial state are changed.
export function translationsSql(rows) {
  const literal = (text) => `'${text.replaceAll("'", "''")}'`;
  const statements = ['DELETE FROM site_translations;'];
  for (let offset = 0; offset < rows.length; offset += 40) {
    const values = rows.slice(offset, offset + 40).map((row) => `(${row.map(literal).join(', ')})`);
    statements.push(`INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES\n${values.join(',\n')};`);
  }
  return statements.join('\n') + '\n';
}
