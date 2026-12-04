-- Item prices in copper pieces (1 GM = 100 KM), the unit of the official rules. A price in gold cannot hold
-- 5 KM (0.05 GM) as an integer. The old column price held whole gold pieces; 0 meant "no price" and becomes NULL.
ALTER TABLE items ADD COLUMN price_copper INT NULL AFTER item_name;
UPDATE items SET price_copper = NULLIF(price, 0) * 100;
ALTER TABLE items
    DROP COLUMN price,
    ADD CONSTRAINT chk_items_price_copper CHECK (price_copper >= 0);

-- Own price of a user for a catalog item. The catalog is shared; every user may set his own prices.
-- Without a row the catalog price applies; deleting the row restores it.
CREATE TABLE user_item_price (
    id           BIGINT NOT NULL AUTO_INCREMENT,
    owner_id     BIGINT NOT NULL,
    item_id      INT    NOT NULL,
    price_copper INT    NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_item_price (owner_id, item_id),
    CONSTRAINT fk_user_item_price_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_user_item_price_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE,
    CONSTRAINT chk_user_item_price_copper CHECK (price_copper >= 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- How a world shows prices: COINS = copper to platinum ("2 GM 5 SM"), GOLD_ONLY = gold with decimals ("2,5 GM").
-- The stored value stays copper. The world "Aurelia" of the first user uses gold only (wish of the user); the name
-- check prevents that a world with id 1 on another installation changes.
ALTER TABLE campaign
    ADD COLUMN currency_mode VARCHAR(10) NOT NULL DEFAULT 'COINS',
    ADD CONSTRAINT ck_campaign_currency_mode CHECK (currency_mode IN ('COINS', 'GOLD_ONLY'));
UPDATE campaign SET currency_mode = 'GOLD_ONLY' WHERE campaign_ID = 1 AND campaign_name = 'Aurelia';
