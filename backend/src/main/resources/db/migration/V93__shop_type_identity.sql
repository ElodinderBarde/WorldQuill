-- The admin page inserts a shop type with its name only (JdbcShopTypeAdminGateway), and the entity ShopType uses
-- IDENTITY, but the legacy schema (baseline V1) has no AUTO_INCREMENT on shop_type.shop_type_ID: every new shop type
-- failed with "Field 'shop_type_ID' doesn't have a default value" (HTTP 500).
-- MySQL refuses to change a key column that a foreign key references while the checks are on (shop,
-- shop_type_position, shop_type_job_position, day_routine_rule); the type stays INT, so the references stay valid.
-- NO_AUTO_VALUE_ON_ZERO: a row with id 0 keeps its id instead of getting a new one (its references would break).
SET @rq_old_sql_mode = @@SESSION.sql_mode;
SET SESSION sql_mode = CONCAT(@@SESSION.sql_mode, ',NO_AUTO_VALUE_ON_ZERO');
SET FOREIGN_KEY_CHECKS = 0;

ALTER TABLE shop_type MODIFY shop_type_ID INT NOT NULL AUTO_INCREMENT;

SET FOREIGN_KEY_CHECKS = 1;
SET SESSION sql_mode = @rq_old_sql_mode;
