INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 325, 'puritans-books','清教徒书籍','Puritans Books','https://puritansbooks.com/',NULL,'按作者查找清教徒著作，阅读中英对照译稿或收听有声书。','初次阅读，可以从[精校译稿](https://puritansbooks.com/chinese-puritan)里的托马斯·曼顿《承受应许之人的确据》开始，对照中文译文和英文原文。想找某位作者的其他作品，可查[书籍总目](https://puritansbooks.com/books)，也可以到[听书](https://puritansbooks.com/audiobooks)按集收听。

部分参考资料是未经校对的机器译文，引用前请核对英文原文。',NULL,'/site-images/puritans-books-a7e56b886c2f.webp','["/site-images/puritans-books-a7e56b886c2f.webp"]','["/site-images/puritans-books-a7e56b886c2f.webp"]', 2, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'puritans-books' AND t.id IN (1, 3, 12, 20);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('puritans-books', 'zh-Hant', '清教徒書籍', '按作者查找清教徒著作，閱讀中英對照譯稿或收聽有聲書。', '初次閱讀，可以從[精校譯稿](https://puritansbooks.com/chinese-puritan)裡的托馬斯·曼頓《承受應許之人的確據》開始，對照中文譯文和英文原文。想找某位作者的其他作品，可查[書籍總目](https://puritansbooks.com/books)，也可以到[聽書](https://puritansbooks.com/audiobooks)按集收聽。

部分參考資料是未經校對的機器譯文，引用前請核對英文原文。'),
  ('puritans-books', 'en', 'Puritans Books', 'Read Chinese translations of Puritan writings alongside English originals, or listen to audiobooks in Chinese.', 'The [reviewed translations](https://puritansbooks.com/chinese-puritan) include Thomas Manton’s Assurance to All the Heirs of Promise, with a bilingual document and an English PDF. Browse the [catalog by author](https://puritansbooks.com/books) or listen to [Chinese audiobooks](https://puritansbooks.com/audiobooks).

The site has a Chinese interface. Some reference materials contain unreviewed machine translations. Check the English original before quoting.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
