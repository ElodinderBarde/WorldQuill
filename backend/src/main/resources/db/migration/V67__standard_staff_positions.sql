-- Standard staff of a shop type without own positions (MapPublication.STANDARD_POSITIONS): global positions
-- (owner_id NULL). V57 created "Verkäufer" and "Lehrling"; "Inhaber" is new. A position that exists stays as it is.
INSERT INTO shop_employee (position, owner_id)
SELECT 'Inhaber', NULL FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM shop_employee WHERE position = 'Inhaber' AND owner_id IS NULL);

INSERT INTO shop_employee (position, owner_id)
SELECT 'Verkäufer', NULL FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM shop_employee WHERE position = 'Verkäufer' AND owner_id IS NULL);

INSERT INTO shop_employee (position, owner_id)
SELECT 'Lehrling', NULL FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM shop_employee WHERE position = 'Lehrling' AND owner_id IS NULL);
