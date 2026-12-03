-- The entities QuestNpc, ShopEmployee and ShopCustomer use IDENTITY, but the legacy schema (baseline V1)
-- has no AUTO_INCREMENT on their keys: every insert through the application failed (HTTP 500).
-- MySQL refuses to change a key column that a foreign key references while the checks are on
-- (shop_relations references both role tables); the type stays the same, so the references stay valid.
SET FOREIGN_KEY_CHECKS = 0;

ALTER TABLE quest_npc MODIFY quest_npc_id INT NOT NULL AUTO_INCREMENT;
ALTER TABLE shop_employee MODIFY shop_employee_ID INT NOT NULL AUTO_INCREMENT;
ALTER TABLE shop_customer MODIFY shop_customer_ID INT NOT NULL AUTO_INCREMENT;

SET FOREIGN_KEY_CHECKS = 1;

-- ShopCustomer.position is free text like ShopEmployee.position; the legacy ENUM refused any other value.
-- Existing values stay unchanged.
ALTER TABLE shop_customer MODIFY position VARCHAR(50) NULL;
