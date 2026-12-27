-- Own currency per world (feedback 2026-12-24): CUSTOM shows prices in units the game master defines.
-- currency_units: JSON array [{"code":"KR","name":"Krone","copper":100}, ...]. Every unit has a value in copper
-- pieces, so all stored prices (items, shops, quest rewards) stay in copper and keep their meaning.
-- The definition stays when the world switches back to COINS or GOLD_ONLY.
ALTER TABLE campaign DROP CHECK ck_campaign_currency_mode;
ALTER TABLE campaign
    ADD COLUMN currency_units TEXT NULL,
    ADD CONSTRAINT ck_campaign_currency_mode CHECK (currency_mode IN ('COINS', 'GOLD_ONLY', 'CUSTOM'));

-- Coins of the own units in a purse: JSON object {"KR": 3, "HE": 12}. The D&D coins stay in their columns.
ALTER TABLE player_character ADD COLUMN custom_coins TEXT NULL;
ALTER TABLE party ADD COLUMN custom_coins TEXT NULL;
