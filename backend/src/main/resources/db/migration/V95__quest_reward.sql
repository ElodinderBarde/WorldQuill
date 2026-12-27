-- Quest reward in copper pieces (feedback 2026-12-24): the old column price_gold held whole gold pieces only, so a
-- reward of 5 SM or a reward in an own currency (V94) was not possible. 0 meant "no reward" and becomes NULL.
ALTER TABLE quest ADD COLUMN reward_copper INT NULL AFTER price_gold;
UPDATE quest SET reward_copper = NULLIF(price_gold, 0) * 100;
ALTER TABLE quest
    DROP COLUMN price_gold,
    ADD CONSTRAINT chk_quest_reward_copper CHECK (reward_copper >= 0);

-- Item of the catalog as reward. price_item stays as free text for everything else ("Gunst des Grafen").
ALTER TABLE quest
    ADD COLUMN reward_item_id INT NULL AFTER reward_copper,
    ADD CONSTRAINT fk_quest_reward_item FOREIGN KEY (reward_item_id) REFERENCES items (id) ON DELETE SET NULL;
