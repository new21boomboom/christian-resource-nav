UPDATE site_translations
SET short_description = replace(short_description, ' The app cannot be accessed directly in mainland China.', ''),
    description = replace(description, 'The Bible Chat app cannot be accessed directly in mainland China. ', '')
WHERE slug = 'bible-chat' AND locale = 'en';
