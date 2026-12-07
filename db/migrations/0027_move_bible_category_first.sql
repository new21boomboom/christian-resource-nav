WITH ordered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY CASE WHEN id = 1 THEN 0 ELSE 1 END, position, id) - 1 AS new_position
  FROM categories
)
UPDATE categories
SET position = ordered.new_position, updated_at = CURRENT_TIMESTAMP
FROM ordered
WHERE categories.id = ordered.id AND categories.position <> ordered.new_position;
