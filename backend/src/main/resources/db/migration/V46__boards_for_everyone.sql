-- Itemboard and Monster are open to every user again. What a user sees there is limited by the source books
-- (source-access.json): own entries (source "Eigene" or empty) are shared, the official books only with a grant.
UPDATE feature_flag
SET everyone = TRUE, updated_at = NOW(6)
WHERE feature IN ('ITEM_BOARD', 'MONSTER_BOARD');
