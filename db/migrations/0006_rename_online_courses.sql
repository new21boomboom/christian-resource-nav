UPDATE categories
SET name = '在线课程', updated_at = CURRENT_TIMESTAMP
WHERE name = '课程与神学'
  AND NOT EXISTS (SELECT 1 FROM categories WHERE name = '在线课程');
