-- Render the related resource link using the detail page's supported URL format.
UPDATE sites
SET description = REPLACE(description, '](/sites/intoone)', '](https://gracemap.link/sites/intoone)')
WHERE slug = 'heavenly-spring-mission-foundation';

UPDATE site_translations
SET description = REPLACE(description, '](/' || locale || '/sites/intoone)', '](https://gracemap.link/sites/intoone)')
WHERE slug = 'heavenly-spring-mission-foundation' AND locale IN ('zh-Hant', 'en');
