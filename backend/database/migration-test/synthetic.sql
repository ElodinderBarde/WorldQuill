-- Synthetic test rows (no real data). Loaded after the schema; covers campaign without owner, city, village, clan, shop.
SET FOREIGN_KEY_CHECKS=0;
INSERT INTO campaign (campaign_Id, campaign_name, user_id, app_user_id) VALUES (1, 'Testwelt', 1, NULL);
INSERT INTO city (city_ID, city_name, citymap, notes) VALUES (1, 'Teststadt', '', 'Stadtnotiz');
INSERT INTO village (village_ID, village_name, notes) VALUES (1, 'Testdorf', 'Dorfnotiz');
INSERT INTO location (id, city_id, campaign_id) VALUES (1, 1, 1);
INSERT INTO location (id, village_id, campaign_id) VALUES (2, 1, 1);
INSERT INTO npc_clan (id, clan_name, location_id, member_count, notes, campaign_id) VALUES (1, 'Testclan', 1, 0, 'Clannotiz', 1);
INSERT INTO shop (shop_ID, name, location_ID, notes, campaign_id) VALUES (1, 'Testshop', 1, 'Shopnotiz', 1);
SET FOREIGN_KEY_CHECKS=1;
