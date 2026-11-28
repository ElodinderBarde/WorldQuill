-- DnD-Tool: Datenbankschema Version 14 (dnd_3)
-- Erzeugt am 2026-11-27 aus einer Testdatenbank: Stand dnd_2.sql/worldquill.sql + Flyway-Migrationen V2 bis V14.
-- Nur Struktur, keine Daten. Archivtabellen (zz_archiv_*) sind nicht enthalten.
-- Neue Installation: leere Datenbank anlegen, diese Datei einspielen, Backend starten.
-- Flyway erkennt ueber flyway_schema_history, dass V1 bis V14 bereits angewendet sind.
-- Die Kataloge (NPC-Attribute, Rassen, Items, Monster) sind leer; fuer Spieldaten eine bestehende Datenbank
-- migrieren statt diese Datei zu verwenden.


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `app_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `app_users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `version` bigint NOT NULL DEFAULT '0',
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('USER','ADMIN') NOT NULL DEFAULT 'USER',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `UKspsnwr241e9k9c8p5xl4k45ih` (`username`),
  UNIQUE KEY `UK4vj92ux8a2eehds1mdvmks473` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Zentrale User-Tabelle. Kompatibel mit NotesHandler AppUser Entity.';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `campaign`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campaign` (
  `campaign_Id` int NOT NULL AUTO_INCREMENT,
  `campaign_name` varchar(50) NOT NULL,
  `app_user_id` bigint NOT NULL,
  PRIMARY KEY (`campaign_Id`),
  KEY `fk_campaign_app_user` (`app_user_id`),
  CONSTRAINT `fk_campaign_app_user` FOREIGN KEY (`app_user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Dies ist die Welt, in der die Daten gespeichert werden, die einmallig sind, wie städte, npc, shops uÄ';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chat_message`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_message` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `session_id` bigint NOT NULL,
  `sender_id` bigint NOT NULL,
  `text` varchar(2000) DEFAULT NULL,
  `image_key` varchar(100) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_chat_message_session` (`session_id`,`id`),
  KEY `fk_chat_message_sender` (`sender_id`),
  CONSTRAINT `fk_chat_message_sender` FOREIGN KEY (`sender_id`) REFERENCES `chat_participant` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_chat_message_session` FOREIGN KEY (`session_id`) REFERENCES `chat_session` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_chat_message_content` CHECK (((`text` is not null) or (`image_key` is not null)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chat_message_recipient`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_message_recipient` (
  `message_id` bigint NOT NULL,
  `participant_id` bigint NOT NULL,
  PRIMARY KEY (`message_id`,`participant_id`),
  KEY `fk_chat_recipient_participant` (`participant_id`),
  CONSTRAINT `fk_chat_recipient_message` FOREIGN KEY (`message_id`) REFERENCES `chat_message` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_chat_recipient_participant` FOREIGN KEY (`participant_id`) REFERENCES `chat_participant` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chat_participant`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_participant` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `session_id` bigint NOT NULL,
  `name` varchar(40) NOT NULL,
  `token_hash` char(64) NOT NULL,
  `game_master` tinyint(1) NOT NULL DEFAULT '0',
  `joined_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_chat_participant_token` (`token_hash`),
  UNIQUE KEY `uq_chat_participant_name` (`session_id`,`name`),
  CONSTRAINT `fk_chat_participant_session` FOREIGN KEY (`session_id`) REFERENCES `chat_session` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chat_session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_session` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `name` varchar(100) NOT NULL,
  `join_code` varchar(12) NOT NULL,
  `closed` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_chat_session_code` (`join_code`),
  KEY `fk_chat_session_owner` (`owner_id`),
  CONSTRAINT `fk_chat_session_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `city`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `city` (
  `city_ID` int NOT NULL AUTO_INCREMENT,
  `city_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `citymap` varchar(500) NOT NULL DEFAULT '',
  `note_id` bigint DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`city_ID`),
  UNIQUE KEY `uq_city_owner_name` (`owner_id`,`city_name`),
  UNIQUE KEY `uq_city_note` (`note_id`),
  CONSTRAINT `fk_city_note` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_city_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `government_type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `government_type` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` enum('Frei','Kommune','Konföderation','Monarchie') DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKfcnm4jd4pow1fh71q3l5rwesi` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `inventory_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `player_character_id` bigint DEFAULT NULL,
  `party_id` bigint DEFAULT NULL,
  `item_id` int DEFAULT NULL,
  `custom_name` varchar(100) DEFAULT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `note` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_inventory_item_owner` (`owner_id`),
  KEY `fk_inventory_item_character` (`player_character_id`),
  KEY `fk_inventory_item_party` (`party_id`),
  KEY `fk_inventory_item_item` (`item_id`),
  CONSTRAINT `fk_inventory_item_character` FOREIGN KEY (`player_character_id`) REFERENCES `player_character` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_inventory_item_item` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`),
  CONSTRAINT `fk_inventory_item_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_inventory_item_party` FOREIGN KEY (`party_id`) REFERENCES `party` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_inventory_item_content` CHECK (((`item_id` is not null) or (`custom_name` is not null))),
  CONSTRAINT `ck_inventory_item_holder` CHECK (((`player_character_id` is null) <> (`party_id` is null))),
  CONSTRAINT `ck_inventory_item_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `item_name` varchar(150) DEFAULT NULL,
  `price` int NOT NULL DEFAULT '0',
  `item_type` varchar(50) DEFAULT NULL,
  `rarity` varchar(50) DEFAULT NULL,
  `source_book` varchar(50) DEFAULT NULL,
  `page_1` int DEFAULT NULL,
  `page_2` int DEFAULT NULL,
  `page_3` int DEFAULT NULL,
  `attunement` varchar(1) DEFAULT NULL,
  `description` varchar(3000) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `location`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `location` (
  `id` int NOT NULL AUTO_INCREMENT,
  `government_type_id` int DEFAULT NULL,
  `ortschaft_ruf` int DEFAULT '100',
  `city_id` int DEFAULT NULL,
  `village_id` int DEFAULT NULL,
  `campaign_id` int DEFAULT NULL,
  `location_map` varchar(500) DEFAULT NULL,
  `settlement_reputation` int DEFAULT '100',
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK44pj3o451100mjroblc8v7vqf` (`city_id`),
  UNIQUE KEY `UKb3dhf0xctseqnnkpnnoybcj1g` (`village_id`),
  KEY `fk_location_city` (`city_id`),
  KEY `fk_location_village` (`village_id`),
  KEY `campaign` (`campaign_id`) USING BTREE,
  KEY `regierungsformID` (`government_type_id`) USING BTREE,
  KEY `idx_location_owner` (`owner_id`),
  CONSTRAINT `campaign` FOREIGN KEY (`campaign_id`) REFERENCES `campaign` (`campaign_Id`),
  CONSTRAINT `fk_location_city` FOREIGN KEY (`city_id`) REFERENCES `city` (`city_ID`),
  CONSTRAINT `fk_location_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_location_village` FOREIGN KEY (`village_id`) REFERENCES `village` (`village_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `monster`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `monster` (
  `challenge_rating` double DEFAULT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  `is_favorite` int DEFAULT NULL,
  `is_shiftable` int DEFAULT NULL,
  `monster_index` int DEFAULT NULL,
  `page_1` int DEFAULT NULL,
  `page_2` int DEFAULT NULL,
  `page_3` int DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `keyword` varchar(255) DEFAULT NULL,
  `monster_name` varchar(255) DEFAULT NULL,
  `source_book` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `notes_trash_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notes_trash_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `item_type` varchar(10) NOT NULL,
  `title` varchar(255) NOT NULL,
  `note_count` int NOT NULL DEFAULT '0',
  `parent_folder_id` bigint DEFAULT NULL,
  `payload` mediumtext NOT NULL,
  `deleted_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_notes_trash_user_deleted` (`user_id`,`deleted_at`),
  CONSTRAINT `fk_notes_trash_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name_id` int DEFAULT NULL,
  `last_name_id` int DEFAULT NULL,
  `shop_relations_id` int DEFAULT NULL,
  `gender_id` int DEFAULT NULL,
  `clan_id` int DEFAULT NULL,
  `clan_position` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `npc_age` int DEFAULT NULL,
  `family_group_id` int DEFAULT NULL,
  `race_ID` int DEFAULT NULL,
  `beard_style_id` int DEFAULT NULL,
  `accent_id` int DEFAULT NULL,
  `class_id` int DEFAULT NULL,
  `subclass_id` int DEFAULT NULL,
  `dislike_id` int DEFAULT NULL,
  `hair_color_id` int DEFAULT NULL,
  `hair_style_id` int DEFAULT NULL,
  `ideal_id` int DEFAULT NULL,
  `top_id` int DEFAULT NULL,
  `jewellery_id` int DEFAULT NULL,
  `like_id` int DEFAULT NULL,
  `bottom_id` int DEFAULT NULL,
  `picture_id` int DEFAULT NULL,
  `personality_id` int DEFAULT NULL,
  `flaw_id` int DEFAULT NULL,
  `clothing_quality_id` int DEFAULT NULL,
  `talking_style_id` int DEFAULT NULL,
  `description_id` int DEFAULT NULL,
  `background_id` int DEFAULT NULL,
  `level_id` int DEFAULT NULL,
  `armor_id` int DEFAULT NULL,
  `symbol` enum('a','b','c','d','e','f','g','h','i','j') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `campaign_id` int DEFAULT NULL,
  `note_id` bigint DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_npc_note` (`note_id`),
  UNIQUE KEY `uq_npc_owner_name` (`owner_id`,`first_name_id`,`last_name_id`),
  KEY `fk_npc_beardstyle` (`beard_style_id`),
  KEY `fk_npc_betonung` (`accent_id`),
  KEY `fk_npc_class` (`class_id`),
  KEY `fk_npc_dislikes` (`dislike_id`),
  KEY `fk_npc_family` (`family_group_id`),
  KEY `fk_npc_gender` (`gender_id`),
  KEY `fk_npc_haircolor` (`hair_color_id`),
  KEY `fk_npc_hairstyle` (`hair_style_id`),
  KEY `fk_npc_ideals` (`ideal_id`),
  KEY `fk_npc_jackets` (`top_id`),
  KEY `fk_npc_likes` (`like_id`),
  KEY `fk_npc_picture` (`picture_id`),
  KEY `fk_npc_subclass` (`subclass_id`),
  KEY `fk_npc_trousers` (`bottom_id`),
  KEY `fk_race` (`race_ID`),
  KEY `fk_npc_jewellery` (`jewellery_id`),
  KEY `shop_relations_ID` (`shop_relations_id`),
  KEY `npc_personality_ID` (`personality_id`),
  KEY `npc_flaw_ID` (`flaw_id`),
  KEY `npc_kleidungsqualität_ID` (`clothing_quality_id`),
  KEY `npc_other_description_ID` (`description_id`),
  KEY `npc_background_ID` (`background_id`),
  KEY `npc_talkingstyle_ID` (`talking_style_id`),
  KEY `FK_npc_dnd.npc_clan` (`clan_id`),
  KEY `FK_npc_npc_lastname` (`last_name_id`),
  KEY `npc_armorclass_id` (`armor_id`),
  KEY `npc_level_ID_idx` (`level_id`),
  KEY `campaing` (`campaign_id`) USING BTREE,
  KEY `idx_npc_first_name` (`first_name_id`),
  CONSTRAINT `campaing` FOREIGN KEY (`campaign_id`) REFERENCES `campaign` (`campaign_Id`),
  CONSTRAINT `FK5qy6enjitue4pymhv9lktwkb6` FOREIGN KEY (`shop_relations_id`) REFERENCES `shop_relations` (`shop_relations_ID`),
  CONSTRAINT `FK6112nvfo0out6gngcdgv2mlcl` FOREIGN KEY (`race_ID`) REFERENCES `race` (`race_ID`),
  CONSTRAINT `fk_npc_accent` FOREIGN KEY (`accent_id`) REFERENCES `npc_accent` (`id`),
  CONSTRAINT `fk_npc_armor` FOREIGN KEY (`armor_id`) REFERENCES `npc_armor` (`id`),
  CONSTRAINT `fk_npc_beard_style` FOREIGN KEY (`beard_style_id`) REFERENCES `npc_beard_style` (`id`),
  CONSTRAINT `fk_npc_bottom` FOREIGN KEY (`bottom_id`) REFERENCES `npc_bottom` (`id`),
  CONSTRAINT `fk_npc_class_new` FOREIGN KEY (`class_id`) REFERENCES `npc_class` (`id`),
  CONSTRAINT `fk_npc_clothing_quality` FOREIGN KEY (`clothing_quality_id`) REFERENCES `npc_clothing_quality` (`id`),
  CONSTRAINT `fk_npc_description` FOREIGN KEY (`description_id`) REFERENCES `npc_description` (`id`),
  CONSTRAINT `fk_npc_dislike` FOREIGN KEY (`dislike_id`) REFERENCES `npc_dislike` (`id`),
  CONSTRAINT `FK_npc_dnd.npc_clan` FOREIGN KEY (`clan_id`) REFERENCES `npc_clan` (`id`),
  CONSTRAINT `fk_npc_family_group` FOREIGN KEY (`family_group_id`) REFERENCES `npc_family_group` (`id`),
  CONSTRAINT `fk_npc_first_name` FOREIGN KEY (`first_name_id`) REFERENCES `npc_first_name` (`id`),
  CONSTRAINT `fk_npc_gender` FOREIGN KEY (`gender_id`) REFERENCES `npc_gender` (`id`),
  CONSTRAINT `fk_npc_hair_color` FOREIGN KEY (`hair_color_id`) REFERENCES `npc_hair_color` (`id`),
  CONSTRAINT `fk_npc_hair_style` FOREIGN KEY (`hair_style_id`) REFERENCES `npc_hair_style` (`id`),
  CONSTRAINT `fk_npc_ideal` FOREIGN KEY (`ideal_id`) REFERENCES `npc_ideal` (`id`),
  CONSTRAINT `fk_npc_jewellery_new` FOREIGN KEY (`jewellery_id`) REFERENCES `npc_jewellery` (`id`),
  CONSTRAINT `fk_npc_last_name` FOREIGN KEY (`last_name_id`) REFERENCES `npc_last_name` (`id`),
  CONSTRAINT `fk_npc_level` FOREIGN KEY (`level_id`) REFERENCES `npc_level` (`id`),
  CONSTRAINT `fk_npc_like` FOREIGN KEY (`like_id`) REFERENCES `npc_like` (`id`),
  CONSTRAINT `fk_npc_note` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_npc_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_npc_personality` FOREIGN KEY (`personality_id`) REFERENCES `npc_personality` (`id`),
  CONSTRAINT `fk_npc_picture` FOREIGN KEY (`picture_id`) REFERENCES `npc_picture` (`id`),
  CONSTRAINT `fk_npc_talking_style` FOREIGN KEY (`talking_style_id`) REFERENCES `npc_talking_style` (`id`),
  CONSTRAINT `fk_npc_top` FOREIGN KEY (`top_id`) REFERENCES `npc_top` (`id`),
  CONSTRAINT `npc_background_ID` FOREIGN KEY (`background_id`) REFERENCES `npc_background` (`id`),
  CONSTRAINT `npc_flaw_ID` FOREIGN KEY (`flaw_id`) REFERENCES `npc_flaw` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_accent`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_accent` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKcvu2bx14c2llxjt59fmogh6v0` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_armor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_armor` (
  `acvalue` int DEFAULT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_background`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_background` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_beard_style`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_beard_style` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK5dj45ifpml0ryxcgtkldegcbm` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_bottom`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_bottom` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `gender` enum('Female','Male','Unisex') DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK4a56lgb1djqun6m1gc8m82qkr` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_clan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_clan` (
  `id` int NOT NULL AUTO_INCREMENT,
  `clan_name` varchar(60) DEFAULT NULL,
  `location_id` int DEFAULT NULL,
  `is_family_clan` varchar(1) DEFAULT NULL,
  `rufkonflikt` int DEFAULT NULL,
  `rufkonflikttarget` int DEFAULT NULL,
  `campaign_id` int DEFAULT NULL,
  `note_id` bigint DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rufkonflikt` (`rufkonflikt`),
  UNIQUE KEY `rufkonflikttarget` (`rufkonflikttarget`),
  UNIQUE KEY `uq_npc_clan_note` (`note_id`),
  KEY `location_ID` (`location_id`),
  KEY `fk_campaign_Id` (`campaign_id`) USING BTREE,
  KEY `idx_npc_clan_owner` (`owner_id`),
  CONSTRAINT `FK55v3l0tgd2qmxkhmtxbnnx3l7` FOREIGN KEY (`campaign_id`) REFERENCES `campaign` (`campaign_Id`),
  CONSTRAINT `fk_npc_clan_location` FOREIGN KEY (`location_id`) REFERENCES `location` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_npc_clan_note` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_npc_clan_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_class`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_class` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKjrbrms67r4w0p8i631fmle66a` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_clothing_quality`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_clothing_quality` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKdeugrs3wyu9mt1ufhgepe0x52` (`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_description`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_description` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKt8tnmb6b65jvtm464yswe7eeb` (`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_dislike`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_dislike` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKoypeoeh9a9sf78ut58rsbd9cy` (`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_family_group`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_family_group` (
  `id` int NOT NULL AUTO_INCREMENT,
  `family_name` varchar(255) DEFAULT NULL,
  `position` varchar(255) DEFAULT NULL,
  `is_family_clan` enum('Y','N') DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_family_relation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_family_relation` (
  `related_npc_id` int NOT NULL,
  `source_npc_id` int NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `relation_type` enum('CHILD','CHILD_IN_LAW','GRANDCHILD','GRANDPARENT','PARENT','PARENT_IN_LAW','PARTNER','SIBLING','SIBLING_IN_LAW') NOT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKlh0h14tbyaa21r8w6dcbd4fxn` (`source_npc_id`,`related_npc_id`,`relation_type`),
  KEY `idx_npc_family_relation_owner` (`owner_id`),
  CONSTRAINT `fk_npc_family_relation_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_first_name`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_first_name` (
  `gender_id` int DEFAULT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  `race_id` int DEFAULT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKmm1yyeouc19c6ap2u9nw02p8g` (`first_name`),
  KEY `FKc0xejufn0u89i67ts8eoawc17` (`race_id`),
  CONSTRAINT `FKc0xejufn0u89i67ts8eoawc17` FOREIGN KEY (`race_id`) REFERENCES `race` (`race_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_flaw`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_flaw` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) DEFAULT NULL,
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_gender`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_gender` (
  `id` int NOT NULL AUTO_INCREMENT,
  `npc_gender` enum('Male','Female','Other') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `gender` (`npc_gender`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_hair_color`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_hair_color` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKk65edky5j089s18fcwp9i4g5p` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_hair_style`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_hair_style` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `gender` enum('Female','Male','Unisex') DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK8v6fhx6our6m1gjbpl87rn2cb` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_ideal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_ideal` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKbicmr0j6pw1fax9vy8t1gsaju` (`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_jewellery`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_jewellery` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `UKcq4q38p9hq6p614b6y74td1e1` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_last_name`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_last_name` (
  `id` int NOT NULL AUTO_INCREMENT,
  `race_id` int DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKh0mg0ou0j4u6i83ymhqu6t3tm` (`last_name`),
  KEY `FKlt5pylyt2a5b5nha19bn82kjx` (`race_id`),
  CONSTRAINT `FKlt5pylyt2a5b5nha19bn82kjx` FOREIGN KEY (`race_id`) REFERENCES `race` (`race_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_level`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_level` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lvl_value` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKtptnuvw7iuc1lschm3018d04w` (`lvl_value`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_like`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_like` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK8ibelmnb02b3jgiwrq5mtf8l7` (`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_personality`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_personality` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_picture`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_picture` (
  `id` int NOT NULL AUTO_INCREMENT,
  `picture` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_stats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_stats` (
  `charisma` int DEFAULT NULL,
  `constitution` int DEFAULT NULL,
  `dexterity` int DEFAULT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  `intelligence` int DEFAULT NULL,
  `npc_id` int DEFAULT NULL,
  `strength` int DEFAULT NULL,
  `wisdom` int DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKd8lohkc76p6bhdwsqqfjbfh4f` (`npc_id`),
  KEY `idx_npc_stats_owner` (`owner_id`),
  CONSTRAINT `fk_npc_stats_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_subclass`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_subclass` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL DEFAULT '0',
  `class_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_npc_subclass_npc_class` (`class_id`) USING BTREE,
  CONSTRAINT `fk_subclass_class` FOREIGN KEY (`class_id`) REFERENCES `npc_class` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_talking_style`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_talking_style` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKbflsi8vlywjnv36b38xlyuvye` (`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `npc_top`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `npc_top` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `gender` enum('Female','Male','Unisex') DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKlibl06yl1m7ccmbvg6nhs8hti` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `party`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `party` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `name` varchar(100) NOT NULL,
  `copper` int NOT NULL DEFAULT '0',
  `silver` int NOT NULL DEFAULT '0',
  `electrum` int NOT NULL DEFAULT '0',
  `gold` int NOT NULL DEFAULT '0',
  `platinum` int NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_party_owner_name` (`owner_id`,`name`),
  CONSTRAINT `fk_party_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `player_character`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `player_character` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `character_name` varchar(100) NOT NULL,
  `player_name` varchar(100) DEFAULT NULL,
  `race_id` int DEFAULT NULL,
  `class_id` int DEFAULT NULL,
  `subclass_id` int DEFAULT NULL,
  `gender_id` int DEFAULT NULL,
  `background_id` int DEFAULT NULL,
  `character_level` int NOT NULL DEFAULT '1',
  `age` int DEFAULT NULL,
  `strength` int NOT NULL DEFAULT '10',
  `dexterity` int NOT NULL DEFAULT '10',
  `constitution` int NOT NULL DEFAULT '10',
  `intelligence` int NOT NULL DEFAULT '10',
  `wisdom` int NOT NULL DEFAULT '10',
  `charisma` int NOT NULL DEFAULT '10',
  `max_hit_points` int DEFAULT NULL,
  `current_hit_points` int DEFAULT NULL,
  `temporary_hit_points` int NOT NULL DEFAULT '0',
  `armor_class` int DEFAULT NULL,
  `speed_feet` int DEFAULT NULL,
  `initiative_bonus` int DEFAULT NULL,
  `proficiency_bonus` int DEFAULT NULL,
  `passive_perception` int DEFAULT NULL,
  `import_source` varchar(20) NOT NULL,
  `source_url` varchar(255) DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `imported_at` datetime(6) NOT NULL,
  `party_id` bigint DEFAULT NULL,
  `player_name_custom` tinyint(1) NOT NULL DEFAULT '0',
  `copper` int NOT NULL DEFAULT '0',
  `silver` int NOT NULL DEFAULT '0',
  `electrum` int NOT NULL DEFAULT '0',
  `gold` int NOT NULL DEFAULT '0',
  `platinum` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_player_character_owner_source` (`owner_id`,`source_url`),
  KEY `idx_player_character_owner` (`owner_id`),
  KEY `fk_player_character_race` (`race_id`),
  KEY `fk_player_character_class` (`class_id`),
  KEY `fk_player_character_subclass` (`subclass_id`),
  KEY `fk_player_character_gender` (`gender_id`),
  KEY `fk_player_character_background` (`background_id`),
  KEY `fk_player_character_party` (`party_id`),
  CONSTRAINT `fk_player_character_background` FOREIGN KEY (`background_id`) REFERENCES `npc_background` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_player_character_class` FOREIGN KEY (`class_id`) REFERENCES `npc_class` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_player_character_gender` FOREIGN KEY (`gender_id`) REFERENCES `npc_gender` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_player_character_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_player_character_party` FOREIGN KEY (`party_id`) REFERENCES `party` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_player_character_race` FOREIGN KEY (`race_id`) REFERENCES `race` (`race_ID`) ON DELETE SET NULL,
  CONSTRAINT `fk_player_character_subclass` FOREIGN KEY (`subclass_id`) REFERENCES `npc_subclass` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `player_character_action`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `player_character_action` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `character_id` bigint NOT NULL,
  `position` int NOT NULL,
  `kind` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `attack_bonus` int DEFAULT NULL,
  `damage_dice` varchar(30) DEFAULT NULL,
  `damage_type` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_player_character_action_owner` (`owner_id`),
  KEY `fk_player_character_action_character` (`character_id`),
  CONSTRAINT `fk_player_character_action_character` FOREIGN KEY (`character_id`) REFERENCES `player_character` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_player_character_action_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `quest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quest` (
  `quest_ID` int NOT NULL AUTO_INCREMENT,
  `questname` varchar(50) DEFAULT NULL,
  `description` varchar(3050) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `status` enum('offen','abgeschlossen') DEFAULT NULL,
  `gruppe` varchar(50) DEFAULT NULL,
  `price_gold` int DEFAULT NULL,
  `price_item` varchar(50) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '0',
  `questlocation` int DEFAULT NULL,
  `questreihenname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `previous_quest_id` int DEFAULT NULL,
  `campaign_id` int DEFAULT NULL,
  `note_id` bigint DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`quest_ID`),
  UNIQUE KEY `uq_quest_note` (`note_id`),
  KEY `fk_questlocation` (`questlocation`),
  KEY `fk_previous_quest` (`previous_quest_id`),
  KEY `fk_campaign` (`campaign_id`) USING BTREE,
  KEY `idx_quest_owner` (`owner_id`),
  CONSTRAINT `FK2aip7xq8cjy3j4ifn220tfc2p` FOREIGN KEY (`campaign_id`) REFERENCES `campaign` (`campaign_Id`),
  CONSTRAINT `fk_previous_quest` FOREIGN KEY (`previous_quest_id`) REFERENCES `quest` (`quest_ID`) ON DELETE SET NULL,
  CONSTRAINT `fk_quest_location` FOREIGN KEY (`questlocation`) REFERENCES `location` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_quest_note` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_quest_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `quest_npc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quest_npc` (
  `quest_npc_id` int NOT NULL,
  `npc_id` int DEFAULT NULL,
  `quest_id` int DEFAULT NULL,
  `function` varchar(100) DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`quest_npc_id`),
  KEY `npc_ID` (`npc_id`),
  KEY `quest_ID` (`quest_id`),
  KEY `idx_quest_npc_owner` (`owner_id`),
  CONSTRAINT `fk_quest_npc_npc` FOREIGN KEY (`npc_id`) REFERENCES `npc` (`id`),
  CONSTRAINT `fk_quest_npc_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_quest_npc_quest` FOREIGN KEY (`quest_id`) REFERENCES `quest` (`quest_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `race`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `race` (
  `race_ID` int NOT NULL AUTO_INCREMENT,
  `racename` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `max_age` int DEFAULT NULL,
  `oldage` int DEFAULT NULL,
  `adult_age` int DEFAULT NULL,
  `teen_age` int DEFAULT NULL,
  `promt` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `verbreitung` enum('verbreitet','Gelegendlich','Selten','Rar') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `verbreitung_in_promille` int DEFAULT NULL,
  PRIMARY KEY (`race_ID`),
  UNIQUE KEY `racename` (`racename`),
  UNIQUE KEY `UK5qnavyd64otof0yqs9i5jeuht` (`racename`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `reputation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reputation` (
  `amount` int NOT NULL DEFAULT '0',
  `fk_clan_id` int DEFAULT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  `location_id` int DEFAULT NULL,
  `faction` varchar(255) DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  `player_character_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK4r7ex7sv1brpddmfvy9mgfp` (`location_id`),
  KEY `idx_reputation_owner` (`owner_id`),
  KEY `fk_reputation_player_character` (`player_character_id`),
  CONSTRAINT `fk_reputation_location` FOREIGN KEY (`location_id`) REFERENCES `location` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reputation_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_reputation_player_character` FOREIGN KEY (`player_character_id`) REFERENCES `player_character` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `reputation_conflict`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reputation_conflict` (
  `source_clan_id` int NOT NULL,
  `target_clan_id` int NOT NULL,
  `conflict_type` varchar(255) DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  `relation` varchar(20) NOT NULL DEFAULT 'NEUTRAL',
  PRIMARY KEY (`source_clan_id`,`target_clan_id`),
  KEY `idx_reputation_conflict_owner` (`owner_id`),
  CONSTRAINT `fk_reputation_conflict_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `reputation_event`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reputation_event` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `reputation_id` int NOT NULL,
  `amount_change` int NOT NULL,
  `amount_after` int NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `caused_by_id` bigint DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_reputation_event_owner` (`owner_id`),
  KEY `idx_reputation_event_reputation` (`reputation_id`,`created_at`),
  KEY `fk_reputation_event_cause` (`caused_by_id`),
  CONSTRAINT `fk_reputation_event_cause` FOREIGN KEY (`caused_by_id`) REFERENCES `reputation_event` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reputation_event_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `fk_reputation_event_reputation` FOREIGN KEY (`reputation_id`) REFERENCES `reputation` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `shop`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop` (
  `shop_ID` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) DEFAULT NULL,
  `shop_type_ID` int DEFAULT NULL,
  `location_ID` int DEFAULT NULL,
  `campaign_id` int DEFAULT NULL,
  `note_id` bigint DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`shop_ID`) USING BTREE,
  UNIQUE KEY `uq_shop_note` (`note_id`),
  KEY `shop_type_ID` (`shop_type_ID`),
  KEY `location_ID` (`location_ID`),
  KEY `fk_shop_campaign` (`campaign_id`),
  KEY `idx_shop_owner` (`owner_id`),
  CONSTRAINT `fk_shop_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `campaign` (`campaign_Id`),
  CONSTRAINT `fk_shop_note` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_shop_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `FKjl9y19hmcqv2p393qj1y8yxpg` FOREIGN KEY (`location_ID`) REFERENCES `location` (`id`),
  CONSTRAINT `FKsqivqbbg9ddqtxxmwfa8xwvc7` FOREIGN KEY (`shop_type_ID`) REFERENCES `shop_type` (`shop_type_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `shop_customer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_customer` (
  `shop_customer_ID` int NOT NULL,
  `position` enum('Stammkunde','Reisender','Andere','Kunde') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`shop_customer_ID`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `shop_employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_employee` (
  `shop_employee_ID` int NOT NULL,
  `position` varchar(50) NOT NULL DEFAULT '',
  PRIMARY KEY (`shop_employee_ID`) USING BTREE,
  UNIQUE KEY `position` (`position`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `shop_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_items` (
  `discount` double DEFAULT NULL,
  `itemid` int DEFAULT NULL,
  `quantity` int DEFAULT NULL,
  `shop_id` int DEFAULT NULL,
  `shop_item_id` int NOT NULL AUTO_INCREMENT,
  `special_price` double DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`shop_item_id`),
  KEY `FK3bo9f3bw73bgsu1myskndp673` (`shop_id`),
  KEY `idx_shop_items_owner` (`owner_id`),
  CONSTRAINT `FK3bo9f3bw73bgsu1myskndp673` FOREIGN KEY (`shop_id`) REFERENCES `shop` (`shop_ID`),
  CONSTRAINT `fk_shop_items_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `shop_relations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_relations` (
  `shop_relations_ID` int NOT NULL AUTO_INCREMENT,
  `shop_employee_ID` int DEFAULT NULL,
  `shop_customer_ID` int DEFAULT NULL,
  `shop_ID` int DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`shop_relations_ID`),
  KEY `shop_employee_ID` (`shop_employee_ID`),
  KEY `shop_customer_ID` (`shop_customer_ID`),
  KEY `shop_ID` (`shop_ID`),
  KEY `idx_shop_relations_owner` (`owner_id`),
  CONSTRAINT `fk_shop_relations_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `FKedvqjdq2i61q8bhgsipydm9bx` FOREIGN KEY (`shop_employee_ID`) REFERENCES `shop_employee` (`shop_employee_ID`),
  CONSTRAINT `FKqmvjbxff5f4dq4e0u5lrx4ghu` FOREIGN KEY (`shop_customer_ID`) REFERENCES `shop_customer` (`shop_customer_ID`),
  CONSTRAINT `shop_ID` FOREIGN KEY (`shop_ID`) REFERENCES `shop` (`shop_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `shop_type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_type` (
  `shop_type_ID` int NOT NULL,
  `name` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`shop_type_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_theme`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_theme` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `name` varchar(60) NOT NULL,
  `values_json` mediumtext NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_theme_owner_name` (`owner_id`,`name`),
  CONSTRAINT `fk_user_theme_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `village`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `village` (
  `village_ID` int NOT NULL AUTO_INCREMENT,
  `village_name` varchar(50) DEFAULT NULL,
  `villagemap` varchar(500) DEFAULT NULL,
  `note_id` bigint DEFAULT NULL,
  `owner_id` bigint NOT NULL,
  PRIMARY KEY (`village_ID`) USING BTREE,
  UNIQUE KEY `uq_village_note` (`note_id`),
  UNIQUE KEY `uq_village_owner_name` (`owner_id`,`village_name`),
  CONSTRAINT `fk_village_note` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_village_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `worldnotes_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `worldnotes_category` (
  `created_at` datetime(6) NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint NOT NULL,
  `version` bigint DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK78geftorjamxtx7e5sgtmlm5e` (`user_id`),
  CONSTRAINT `FK78geftorjamxtx7e5sgtmlm5e` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `worldnotes_folder`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `worldnotes_folder` (
  `category_id` bigint DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `parent_id` bigint DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint NOT NULL,
  `version` bigint DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK6433qln0vijgidsw6heiwl05a` (`category_id`),
  KEY `FKaawxfdg6pm3atq54u2l43tus7` (`parent_id`),
  KEY `FKfemhe0u50wx2pp5khhrg9j9dj` (`user_id`),
  CONSTRAINT `FK6433qln0vijgidsw6heiwl05a` FOREIGN KEY (`category_id`) REFERENCES `worldnotes_category` (`id`),
  CONSTRAINT `FKaawxfdg6pm3atq54u2l43tus7` FOREIGN KEY (`parent_id`) REFERENCES `worldnotes_folder` (`id`),
  CONSTRAINT `FKfemhe0u50wx2pp5khhrg9j9dj` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `worldnotes_note`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `worldnotes_note` (
  `category_id` bigint DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `folder_id` bigint DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint NOT NULL,
  `version` bigint DEFAULT NULL,
  `content` mediumtext,
  `title` varchar(255) NOT NULL,
  `kind` varchar(10) NOT NULL DEFAULT 'FREE',
  PRIMARY KEY (`id`),
  KEY `FK7nsdi1wjg3exgxvhm5hmflrot` (`category_id`),
  KEY `FKiipnrr8bj1i0c3ydngoj9cjdy` (`folder_id`),
  KEY `FKekq2qgb0k2a5d5qx55exkoey9` (`user_id`),
  KEY `idx_worldnotes_note_user_kind` (`user_id`,`kind`),
  CONSTRAINT `FK7nsdi1wjg3exgxvhm5hmflrot` FOREIGN KEY (`category_id`) REFERENCES `worldnotes_category` (`id`),
  CONSTRAINT `FKekq2qgb0k2a5d5qx55exkoey9` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`),
  CONSTRAINT `FKiipnrr8bj1i0c3ydngoj9cjdy` FOREIGN KEY (`folder_id`) REFERENCES `worldnotes_folder` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `worldnotes_note_link`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `worldnotes_note_link` (
  `created_at` datetime(6) NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `note_id` bigint NOT NULL,
  `target_note_id` bigint NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `version` bigint DEFAULT NULL,
  `link_text` varchar(255) DEFAULT NULL,
  `link_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKd0vx0wxt8kvxovy2i6i5v4qv5` (`note_id`),
  KEY `FKlvvsh6acc14vs6ry5tpu5rbm9` (`target_note_id`),
  CONSTRAINT `FKd0vx0wxt8kvxovy2i6i5v4qv5` FOREIGN KEY (`note_id`) REFERENCES `worldnotes_note` (`id`),
  CONSTRAINT `FKlvvsh6acc14vs6ry5tpu5rbm9` FOREIGN KEY (`target_note_id`) REFERENCES `worldnotes_note` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','Bestehendes Schema (dnd_2)','BASELINE','Bestehendes Schema (dnd_2)',NULL,'root','2026-11-27 21:11:17',0,1),(2,'2','cleanup legacy schema','SQL','V2__cleanup_legacy_schema.sql',-748888799,'root','2026-11-27 21:11:19',2480,1),(3,'3','campaign owner','SQL','V3__campaign_owner.sql',1219273467,'root','2026-11-27 21:11:20',171,1),(4,'4','entity notes single source','SQL','V4__entity_notes_single_source.sql',-1003065072,'root','2026-11-27 21:11:21',1453,1),(5,'5','owner per row','SQL','V5__owner_per_row.sql',-753132949,'root','2026-11-27 21:11:22',1124,1),(6,'6','quest location by id','SQL','V6__quest_location_by_id.sql',937598374,'root','2026-11-27 21:11:23',220,1),(7,'7','dependent tables owner','SQL','V7__dependent_tables_owner.sql',1194342583,'root','2026-11-27 21:11:24',859,1),(8,'8','player characters','SQL','V8__player_characters.sql',769710374,'root','2026-11-27 21:11:24',661,1),(9,'9','reputation system','SQL','V9__reputation_system.sql',-279685602,'root','2026-11-27 21:11:25',218,1),(10,'10','notes trash','SQL','V10__notes_trash.sql',1804853470,'root','2026-11-27 21:11:25',44,1),(11,'11','reputation scale 1000','SQL','V11__reputation_scale_1000.sql',-589804340,'root','2026-11-27 21:42:16',13,1),(12,'12','parties purse inventory','SQL','V12__parties_purse_inventory.sql',793385361,'root','2026-11-27 22:08:13',259,1),(13,'13','user themes','SQL','V13__user_themes.sql',1324739824,'root','2026-11-27 22:14:11',49,1),(14,'14','chat','SQL','V14__chat.sql',-1584624857,'root','2026-11-27 22:23:19',184,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

