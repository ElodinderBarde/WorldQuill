# Datenbank

MySQL 8.4, Schema `worldquill`. Zeichensatz `utf8mb4` fuer alle verwendeten Tabellen.

## Schemaaenderungen mit Flyway

- Jede Aenderung ist eine Datei `backend/src/main/resources/db/migration/V<n>__<beschreibung>.sql`.
- Das Backend fuehrt neue Migrationen beim Start aus. Die Historie steht in der Tabelle `flyway_schema_history`.
- Version 1 ist die bestehende Datenbank (Stand `backend/database/dnd_2.sql` bzw. `worldquill.sql`).
  Flyway uebernimmt sie beim ersten Start als Baseline und aendert nichts an ihr.
- Eine Migration nach dem Einspielen nie mehr aendern. Korrekturen kommen als neue Migration.
- V4 baut Spalten um und ist nach einem Abbruch nicht wiederholbar: dann die Datenbank aus dem Backup zuruecksetzen.
- MySQL kann DDL nicht zurueckrollen. Die Migrationen pruefen darum jeden Schritt (Tabelle/Spalte/Index vorhanden?)
  und koennen nach einem Abbruch erneut laufen: `flyway repair` (bzw. den fehlgeschlagenen Eintrag in
  `flyway_schema_history` loeschen) und das Backend neu starten.

**Vor dem ersten Start mit einer neuen Migration: Datenbank sichern**, zum Beispiel
`mysqldump -u <user> -p worldquill > worldquill_backup.sql`.

## Migrationen

| Version | Inhalt |
|---|---|
| 1 | Baseline: bestehendes Schema |
| 2 | Aufraeumen: defekte NPC-Trigger entfernt (verwendeten nicht vorhandene Spalten, jedes Speichern eines NPC mit Clan schlug fehl); `npc_clan.member_count` entfernt (wird gezaehlt); 22 ungenutzte Tabellen nach `zz_archiv_*` umbenannt; doppelte Fremdschluessel entfernt (84 -> 70); `AUTO_INCREMENT` fuer `campaign`, `city`, `village`, `location`; `latin1`-Tabellen auf `utf8mb4` |
| 3 | Jede Kampagne hat einen Besitzer (`campaign.app_user_id NOT NULL`); Kampagnen ohne Besitzer gehoeren dem Default-User; Altspalte `campaign.user_id` entfernt |
| 4 | Notizen als einzige Quelle: `note_id` (FK auf `worldnotes_note`) fuer `shop`, `quest`, `npc_clan`, `city`, `village`, `npc` (vorher `worldnote_id`); die Spalten `notes` sind entfernt. Die Kopien des alten Start-Syncs (gleicher Titel, gleichnamiger Ordner) werden zur Notiz der Entitaet; unterscheiden sich Kopie und Spalte, enthaelt die Notiz beide Texte (Kopie, Trennlinie, Spalte). `worldnotes_note.kind` = `FREE` (Ordnerbaum) oder `ENTITY` (World-Ansicht). Generierte Clan-Mitglieder-Notizen und leere Sync-Ordner entfernt. Sicherung: `zz_archiv_entity_notes`, `zz_archiv_synced_notes` |
| 5 | Jeder Benutzer sieht nur seine Welt: `owner_id` (FK auf `app_users`) fuer `location`, `city`, `village`, `shop`, `npc_clan`, `quest`, `npc`, gefuellt aus dem Besitzer der Kampagne (sonst ueber Ort, Clan oder Shop, sonst Default-User). Namen sind je Besitzer eindeutig statt global (`city_name`, `village_name`, NPC-Vor-/Nachname) |
| 6 | `quest.questlocation` verweist auf `location.id`; die Spalte `location.questlocation` ist entfernt |
| 7 | Verweise ins Leere bereinigt (`npc_clan.location_id`, `reputation.location_id`, `shop_relations.shop_ID`), fehlende Fremdschluessel angelegt; `owner_id` fuer `npc_stats`, `npc_family_relation`, `quest_npc`, `reputation`, `reputation_conflict`, `shop_items`, `shop_relations` |
| 8 | Spielercharaktere: `player_character`, `player_character_action` (je mit `owner_id`); `AUTO_INCREMENT` fuer `race.race_ID`, damit der Import neue Voelker anlegen kann |
| 9 | Rufsystem: `reputation.player_character_id` (NULL = Gruppe), Werte auf -100..100 begrenzt (Altwert im Verlauf); `reputation_event` (Verlauf mit Ursache); `reputation_conflict.relation` (ALLY ... ENEMY, aus dem alten Freitext abgeleitet) |
| 10 | Papierkorb der Notizen: `notes_trash_item` (je Benutzer). Eine geloeschte freie Notiz oder ein Ordner mit Inhalt liegt dort 24 Stunden als JSON-Abbild und laesst sich wiederherstellen; danach loescht ein stuendlicher Job endgueltig. Notizen von Entitaeten kommen nicht in den Papierkorb |
| 11 | Ruf-Skala -1000..1000 statt -100..100: bestehende Werte und ihr Verlauf mal 10 (jede Stufe bleibt gleich) |
| 12 | Partys und Inventare: `party` (Name je Benutzer eindeutig, Gruppenkasse), `player_character.party_id` (ON DELETE SET NULL), Geldboerse je Charakter (`copper` ... `platinum`), `player_name_custom` (vom DM gesetzter Spielername bleibt beim Import), `inventory_item` (gehoert genau einem Charakter oder einer Party; Item aus dem Katalog oder freier Text; CHECK-Regeln) |
| 13 | Eigene Themes: `user_theme` (Name je Benutzer eindeutig, Werte als JSON, MEDIUMTEXT wegen Hintergrundbild) |
| 14 | Spiel-Chat: `chat_session` (Code eindeutig), `chat_participant` (Token nur als SHA-256-Hash), `chat_message`, `chat_message_recipient` (keine Zeile = an alle); siehe docs/CHAT.md |
| 15 | Politische Fraktionen und andere Orte: `faction` (je Welt, Name je Welt eindeutig, optionale Regierungsform, Notiz), `site` (anderer Ort wie Ruine oder Festung; Name je Benutzer eindeutig, Art als Text, Notiz), `location.site_id` (dritte Ortsart neben Stadt und Dorf), `location.faction_id` und `npc_clan.faction_id` (ON DELETE SET NULL), `quest.is_main_quest`. Bestehende Daten bleiben unveraendert |
| 16 | Karten-Markierungen: `map_marker` (gehoert zu einer `location`, Position als Anteil des Bildes 0..1 mit CHECK, Flagge a..z, optional Shop und NPC mit ON DELETE SET NULL, Notiz); siehe docs/KARTE.md |
| 17 | `map_marker.flag` als VARCHAR(40): neben den NPC-Symbolen (a..z) auch Gebaeude-Schluessel wie `taverne` |
| 18 | Welt: `party.note_id` (Info der Party), `player_character.note_id` (Notizen) und `backstory_note_id` (Backstory), je ON DELETE SET NULL; `faction.kind` (POLITICAL oder RELIGIOUS, CHECK) |
| 19 | `faction.core_clan_id` (Kern-Clan: zusammengefuehrter Clan, ON DELETE SET NULL), `worldnotes_folder.faction_id` (eigene Ordner einer Fraktion; ohne Fraktion wieder normale Ordner, ON DELETE SET NULL), `reputation.faction_id` (Ruf mit einer Fraktion, ON DELETE CASCADE) |
| 20 | `map_marker.note_source` (OWN, SHOP oder NPC, CHECK): die Markierung zeigt ihre eigene Notiz oder die gemeinsame Notiz des verknuepften Shops oder NPC |
| 21 | `npc.location_id` (Aufenthaltsort des NPC, ON DELETE SET NULL); unabhaengig vom Arbeitsplatz (`shop_relations`) |
| 27 | Standard-Themes: `standard_theme` (ohne Mandant, Name eindeutig, Werte als JSON, `content_hash` erkennt geaenderte Theme-Dateien, `image_source_url` = Link, `image_key` = gespeicherte Kopie) und `image_blob` (Bildinhalt als LONGBLOB fuer `DatabaseImageStorage`, nur fuer Theme-Bilder); siehe docs/THEMES.md |
| 28 | `map_marker.color` (Schluessel der Farbpalette), `map_marker.clan_id` (Clanwappen, ON DELETE SET NULL) |
| 29 | Kombinierte Karten: `map_marker.location_id` darf NULL sein; neu `campaign_id` (Weltkarte, ON DELETE CASCADE), `image_id` (Stockwerk = Galeriebild `SHOP_INTERIOR`, ON DELETE CASCADE), `linked_location_id` (Ort fuer den Doppelklick, ON DELETE SET NULL); genau eine Karte je Markierung prueft der Use Case; siehe docs/KARTE.md |
| 30 | Gebiete: `map_zone` (Name, Farbschluessel, Deckkraft 0..1 mit CHECK, Eckpunkte als JSON; Karte wie bei `map_marker`) |
| 31 | Filtergruppen der Karte: `map_filter_group` (pro Benutzer, Name eindeutig, Symbole als JSON-Array, ON DELETE CASCADE mit dem Benutzer) |
| 32 | Begegnungen: `encounter_category` (Name eindeutig pro Benutzer) und `encounter` (Kategorie und Quest optional mit ON DELETE SET NULL, Wellen mit Gruppen als JSON); siehe docs/KAMPF.md |
| 33 | Admin: Rolle `TESTER` in `app_users.role`, Spalte `app_users.shared_lists_blocked` (Sperre fuer die gemeinsamen Listen), Tabelle `feature_flag` (Funktion, aktiv, alle, Gruppe; ohne owner_id) mit drei Startwerten |
| 34 | Fraktionen: `faction_member` (NPC als Repräsentant oder Mitglied einer Fraktion oder Religion, Titel optional, ein NPC höchstens einmal pro Fraktion, ON DELETE CASCADE mit Fraktion und NPC); `npc_clan.historical` (historischer Clan) |
| 35 | Tageszeiten: `campaign.time_of_day` (MORNING, NOON, EVENING, NIGHT; Standard MORNING); `npc_day_location` (Ort und Position eines NPCs je Tageszeit, eindeutig pro NPC und Tageszeit; ON DELETE CASCADE mit NPC, Ort wird bei Löschung NULL) |
| 36 | NPC-Wohnort: `npc.home_location_id` (FK `location`, ON DELETE SET NULL) und `npc.home_marker_id` (FK `map_marker`, ON DELETE SET NULL; der Marker liegt auf der Karte des Wohnorts, geprüft im Use Case) |
| 37 | Spiel-Log: `game_log_entry` (owner_id, campaign_id FK `campaign` ON DELETE CASCADE und NULL erlaubt, created_at, kind mit CHECK auf fünf Arten, text bis 500 Zeichen) |
| 38 | Beziehungsgrafik: `relation_graph_position` (Position eines Knotens pro Benutzer; `clan_id` FK `npc_clan` oder `faction_id` FK `faction`, je ON DELETE CASCADE, genau eines gesetzt, geprüft im Use Case; eindeutig pro Benutzer und Knoten; `x`, `y` DOUBLE) |
| 39 | Korrektur Legacy-Schema: AUTO_INCREMENT für `quest_npc.quest_npc_id`, `shop_employee.shop_employee_ID`, `shop_customer.shop_customer_ID` (die Entities nutzen IDENTITY; jeder Insert scheiterte mit 500); `shop_customer.position` von ENUM zu VARCHAR(50) wie bei `shop_employee` |
| 40 | Info-Seite: `info_feedback.page` (Seiten-Tag, NULL = allgemein) und `info_feedback.seen`; `info_feedback_vote` (PK Eintrag und Benutzer) und `info_feedback_comment`, alle FK ON DELETE CASCADE |
| 41 | Kartenebenen: `map_layer` (pro Benutzer, Name eindeutig, ON DELETE CASCADE mit dem Benutzer); `map_marker.layer_id` und `map_zone.layer_id` (ON DELETE SET NULL) |
| 42 | Support-Nachrichten: `support_message` (ohne owner_id; `user_id` = Unterhaltung, ON DELETE CASCADE; `author_id` ON DELETE SET NULL; `from_admin`, `text` bis 2000, `created_at`, `read_at`); siehe frontend/src/slices/support/README.md |
| 43 | Tagesablauf: `npc_day_location.shop_id` (FK `shop`) und `marker_id` (FK `map_marker`), je ON DELETE SET NULL; höchstens eines von beiden, geprüft im Use Case (MySQL verbietet CHECK auf Spalten mit ON DELETE SET NULL) |
| 44 | Galerie: `gallery_image.sort_order` (INT NOT NULL, Standard 0) = Reihenfolge der Bilder einer Entität (Stockwerke); bestehende Bilder nach `created_at` nummeriert |
| 45 | Eigene Quellbücher: `own_source_book` (owner_id FK `app_users` ON DELETE CASCADE, `name` bis 100, eindeutig pro Benutzer, `file_key` NULL = Datei fehlt, `size_bytes`, `created_at`); die PDFs liegen als Dateien im Ordner `app.own-source-books.directory` |
| 46 | Itemboard und Monster für alle Benutzer: `feature_flag.everyone` = TRUE für `ITEM_BOARD` und `MONSTER_BOARD` (der Inhalt bleibt durch `source-access.json` begrenzt) |
| 47 | Ausgeblendete Katalogeinträge: `hidden_catalog_entry` (owner_id FK `app_users` ON DELETE CASCADE, `catalog` MONSTER oder ITEM mit CHECK, `entry_id` = `monster.id` oder `items.id` ohne FK, eindeutig pro Benutzer) |
| 48 | Offizielle Grundregeln (deutsches SRD 5.2.1, CC-BY-4.0): `srd_spell`, `srd_feat`, `srd_class_feature`, `srd_origin` (je `srd_key` eindeutig, `content_hash`, `name_de`, `name_en`, Text, Seite). `monster` und `items`: `srd_key` (eindeutig, NULL bei Buch- und eigenen Zeilen), `content_hash`, `name_en`, `official_ref_id` (FK auf dieselbe Tabelle, ON DELETE SET NULL: Buchzeile zeigt auf ihren offiziellen Zwilling). `monster_stat_block` (PK/FK `monster_id` CASCADE, Werte, `abilities` JSON) und `monster_action` (`section` TRAITS/ACTIONS/BONUS_ACTIONS/REACTIONS/LEGENDARY_ACTIONS mit CHECK, eindeutig pro Monster, Abschnitt und Position). `items`: `weight_kg`, `details`, `description` als TEXT. Die Zeilen schreibt das Backend beim Start aus `resources/srd/*.json` (erzeugt mit `tools/srd/build.sh`); geänderte Einträge erkennt es am Hash |
| 49 | Preise in Kupfer: `items.price_copper` ersetzt `price` (ganze Gold; Umrechnung ×100, 0 wird NULL = kein Preis; CHECK ≥ 0). `user_item_price` (`owner_id` Tenant, `item_id` FK CASCADE, `price_copper`, eindeutig pro Benutzer und Item): eigener Preis eines Benutzers, ohne Zeile gilt der Katalogpreis. `campaign.currency_mode` COINS (Standard) oder GOLD_ONLY mit CHECK; die Welt `Aurelia` mit id 1 erhält GOLD_ONLY. Münzwerte: KM 1, SM 10, EM 50, GM 100, PM 1000 |
| 50 | Versionsnummer der NPCs: `npc.version` (BIGINT NOT NULL, Standard 0) für optimistisches Sperren (`@Version`). Jede Änderung einer Spalte von `npc` erhöht sie; Stats, Familie, Tagesablauf und Fraktionen liegen in eigenen Tabellen und erhöhen sie nicht. `worldnotes_note.version` gibt es schon (BaseEntity) |
| 51 | Tagesablauf der NPCs: `npc_day_location.activity` (VARCHAR(10) NULL: `WORK`, `GUEST`, `ROAMING`, `HOME`) |
| 52 | Mitgliedschaft im Spiel-Chat: `chat_participant.left_at` (verlassen oder entfernt: Token ungültig, Name frei), `removed` (vom Spielleiter entfernt: neuer Beitritt startet neu), `history_visible` (sieht öffentliche Nachrichten von vor `joined_at`; bestehende Teilnehmer 1, neue 0), `last_read_message_id` (Ungelesen-Zähler des Spielleiters) |
| 53 | Konto-Mails: `account_token` (Bestätigung der E-Mail, Passwort zurücksetzen), `app_users.email_verified`; bestehende Konten gelten als bestätigt |
| 54 bis 62 | Map Maker: `drawn_map`, `map_asset` (mit Revisionen und Reihenfolge), Gebäude-Flag, `job_position` mit `shop_type_job_position`, `settlement_rule`, `map_asset.retired`, Ebenenbilder `drawn_map_render_layer` (V60 legt `render_key` an, V61 löscht ihn wieder), `drawn_map_publication_link` (Markierung und Shop pro Gebäudestempel). Details in `docs/MAP_MAKER.md` |
| 63 | Moderation der gemeinsamen Listen: `shared_list_entry` (PK `list_key` = Name der Liste und `entry_id` ohne FK, `created_by` FK `app_users` ON DELETE SET NULL, `hidden`). Ausgeblendet = unsichtbar für alle ausser dem Ersteller; ältere Einträge haben keine Zeile (Ersteller unbekannt). `npc.from_generator` (BOOLEAN, Standard FALSE): der Generator hat den NPC erstellt (Statistik) |
| 64 | Hintergrundaufträge: `background_job` (`owner_id` FK `app_users` ON DELETE CASCADE, `kind` z. B. `MAP_PUBLICATION`, `subject_id` = betroffenes Objekt ohne FK, `status` QUEUED/RUNNING/DONE/FAILED, `payload` und `result` JSON, `error_message`, Fortschritt `progress_done`/`progress_total`, `attempts`, Zeitpunkte inkl. `heartbeat_at`). Kein Tenant-Filter: Zugriff nur über den Use Case (eigene Aufträge). Erledigte Aufträge löscht das Backend nach `app.jobs.keep-finished` (7 Tage) |
| 65 | Battlemaps: `battlemap` (wie `site`: Name je Benutzer eindeutig, Notiz), `location.battlemap_id` (vierte Ortsart, UNIQUE, FK ohne ON DELETE wie `site_id`), `location.parent_location_id` (FK `location` ON DELETE SET NULL: Ortschaft, zu der die Battlemap gehört). Eine Battlemap mit Ortschaft übernimmt deren Fraktion; wird die Ortschaft gelöscht, bleibt die Battlemap ohne Ortschaft in dieser Fraktion. Kein CHECK für „genau eine Ortsart“ (wie bisher) |
| 66 | Ein Katalog der Positionen: `shop_employee.owner_id` (BIGINT NULL, FK `app_users` ON DELETE CASCADE). Der alte eindeutige Index `position` entfällt (derselbe Name gilt allgemein und bei mehreren Benutzern); die Namen prüft der Use Case. `owner_id` NULL = allgemeine Position (nur ein Admin ändert sie, Admin-Seite); gesetzt = eigene Position dieses Benutzers. Kein `@TenantId`: die Abfragen filtern `owner_id IS NULL OR owner_id = <Benutzer>`. Die allgemeinen Positionen kommen aus `job_position`. Alte Zeilen von `shop_employee`: a) Name gleich einer `job_position` (Kollation, äussere Leerzeichen zählen nicht) -> in die allgemeine Zeile zusammengeführt, `shop_relations` folgen, alte Zeile gelöscht; b) von `shop_relations` mehrerer Benutzer verwendet -> der Benutzer mit der kleinsten ID behält die Zeile, jeder andere bekommt eine Kopie, seine `shop_relations` folgen; c) von einem Benutzer verwendet -> gehört ihm; d) unbenutzt -> gehört dem ersten Admin (kleinste `app_users.id` mit Rolle ADMIN), ohne Admin gelöscht; e) `job_position` ohne alte Zeile -> neue allgemeine Zeile. Gleiche Namen eines Benutzers werden in die Zeile mit der kleinsten ID zusammengeführt. `shop_type_job_position` wird zu `shop_type_position` (`shop_type_ID`, `shop_employee_ID`, beide FK ON DELETE CASCADE); `job_position` und `shop_type_job_position` entfallen. Namen: eindeutig unter den allgemeinen Positionen und je Benutzer unter allen Positionen, die er sieht (Prüfung im Use Case, keine DB-Constraint) |
| 67 | Standardpersonal: legt die allgemeinen Positionen «Inhaber», «Verkäufer», «Lehrling» an, wenn sie fehlen (für Ladentypen ohne eigene Positionen) |
| 68 | Einwohner veröffentlichter Karten: `drawn_map_publication_link.household_name` (Familie im Wohnhaus, NULL bei anderen Stempeln), `map_layer.hidden_by_default` (Ebene anfangs ausgeblendet, z. B. «Wohnhäuser»), Kundenrollen «Stammgast» und «Reisender» in `shop_customer` (wenn sie fehlen), `day_routine_rule` (`owner_id` FK `app_users` ON DELETE CASCADE, `shop_type_id` FK `shop_type` ON DELETE CASCADE, UNIQUE pro Besitzer und Ladentyp; `work_times`/`guest_times` als Kommaliste von `MORNING`, `NOON`, `EVENING`, `NIGHT`; `guest_weight` 0 bis 10). Ohne Zeile gilt der Standard des Codes. In der Sicherung enthalten |
| 69 | NPC-Symbole mit Namen statt Buchstaben: `npc.symbol` als VARCHAR(40) (vorher ENUM), a..z werden zu Schluesseln (`koch` ... `fahne`), ebenso in `map_marker.flag` und `map_filter_group.flags`; neue Symbole nur im Code (`EnumSymbol`, `npcSymbols.js`) |
| 85 | Ortstyp eines anderen Ortes: `site.site_type` (VARCHAR(20) NULL, CHECK HAMLET/HERMITAGE/MINE/CROSSROADS; NULL = anderer Ort ohne Typ). HAMLET = Weiler (kleiner Ort, eigene Gruppe neben Städten und Dörfern, Ortsart HAMLET in `/api/maps/places` und in den Siedlungsregeln); die anderen Typen bleiben unter „Anderes“. CHECK von `notice_job_template.place_kind` erlaubt zusätzlich HAMLET. Keine Datenänderung. Seit Schritt 209 ohne Migration: Ein Ort mit Ortstyp kann über `location.parent_location_id` (V65) zu einer Stadt, einem Dorf oder einer Unterortschaft gehören (Unterortschaft, höchstens zwei Ebenen, Regeln in `PlaceNesting`); er übernimmt die Fraktion (kopiert, `PlaceAttachment.assignFaction` gibt sie an alle Ebenen weiter). Wird die Ortschaft gelöscht, steigen die Unterortschaften einer gelöschten Unterortschaft eine Ebene auf; unter einer gelöschten Stadt oder einem gelöschten Dorf stehen sie danach allein in ihrer Fraktion |
| 86 | Markierungen und Gebiete auf dem Karten-Stockwerk eines Shop-Interieurs («Erdgeschoss (Karte)»): `map_marker.drawn_map_id` und `map_zone.drawn_map_id` (BIGINT NULL, FK `drawn_map` ON DELETE CASCADE). Fünfte Kartenspalte neben `location_id`, `campaign_id`, `image_id`; genau eine ist gesetzt (geprüft in `MapScopes`). Die Karte muss live sein und dem Benutzer gehören (`JdbcDrawnFloorCheck`) |
| 88 | Ausgeblendetes pro Benutzer und Karte (grosse Karte): `map_view_state` (`owner_id` FK `app_users` ON DELETE CASCADE; genau eine Kartenspalte `location_id`, `campaign_id`, `image_id` oder `drawn_map_id`, jeweils FK ON DELETE CASCADE und UNIQUE mit `owner_id`; `hidden_layers`, `hidden_symbols`, `hidden_markers`, `hidden_zones` als JSON-Listen). Nicht in der Sicherung (`BackupTables.EXCLUDED`) |
| 87 | Ebenenbilder vor dem Veröffentlichen: `drawn_map_render_layer.map_version` (BIGINT NULL) = Version des Entwurfs, den die Bilder zeigen. Veröffentlichen übernimmt die Bilder des Entwurfs nur bei gleicher Version in die live Karte (`MapRenders.adopt`); Bilder einer live Karte haben NULL |
| 89 | Stockwerk von Markierungen (siehe `V89__map_marker_level.sql`) |
| 90 | Druckstärke des Pinsels der Map-Assets (siehe `V90__map_asset_brush_pressure.sql`) |
| 91 | Kopplung mit Foundry VTT: `foundry_link` (`owner_id` FK `app_users` ON DELETE CASCADE, UNIQUE; `token_hash` SHA-256 des Tokens der Erweiterung, UNIQUE; `world`, `linked_at`). Eine Zeile pro Benutzer, eine neue Kopplung ersetzt sie. Nicht in der Sicherung (`BackupTables.EXCLUDED`) |
| 92 | Namen pro Rasse: Der UNIQUE-Index auf `npc_first_name.first_name` und `npc_last_name.last_name` entfällt (Name per `information_schema` gesucht), dafür ein normaler Index. Derselbe Text darf für mehrere Rassen bestehen; das Formular legt einen neuen Eintrag mit der gewählten Rasse an |
| 94 | Eigene Währung (Feedback 2026-12-24): CHECK `campaign.currency_mode` erlaubt CUSTOM; `campaign.currency_units` (TEXT NULL, JSON `[{ code, name, copper }]`, Wert jeder Einheit in Kupfer, damit alle Preise in Kupfer bleiben); `player_character.custom_coins` und `party.custom_coins` (TEXT NULL, JSON `{ Kürzel: Anzahl }`) |
| 95 | Quest-Belohnung in Kupfer: `quest.reward_copper` (INT NULL, CHECK >= 0) ersetzt `price_gold` (Daten × 100, 0 wird NULL); `quest.reward_item_id` (INT NULL, FK `items` ON DELETE SET NULL). `price_item` bleibt als Freitext (Entity-Feld `rewardText`). Die Sicherung kennt `items` als gemeinsame Tabelle, der Verweis behält seinen Wert |
| 96 | Freier Charakterbogen: `player_character.rule_system` (VARCHAR(60) NULL = D&D 5e), `player_character.sheet_fields` (TEXT NULL, JSON `[{ section, name, value }]`); Fähigkeiten: `player_character_action.description` (TEXT NULL), `custom` (TINYINT NOT NULL DEFAULT 0, ein Import behält die Zeile), `rule_ref` (VARCHAR(40) NULL, `spell:12`, `feature:5`, `feat:3`). `import_source` MANUAL und `kind` SPELL, FEATURE brauchen keine Migration (VARCHAR(20) ohne CHECK) |
| 93 | `shop_type.shop_type_ID` bekommt `AUTO_INCREMENT` (Typ bleibt INT, Fremdschlüssel-Prüfung während des ALTER aus, wie V39). Das alte Schema hatte keinen Zähler: „Ladentyp hinzufügen“ auf der Admin-Seite scheiterte mit 500. Keine Datenänderung |

## Mandantentrennung (jeder Benutzer seine Welt)

Hibernate-Mandant (`@TenantId`) = Benutzer-ID. Die Spalte `owner_id` (bei `campaign`: `app_user_id`) ist die
Mandantenspalte: Hibernate ergaenzt jede Abfrage und jedes Laden ueber die ID um `owner_id = <Benutzer>` und setzt
sie beim Anlegen. Der Resolver ist `core/framework/persistence/OwnerTenantResolver`:
angemeldet -> eigene ID; Login aus -> Default-User; Login an ohne Benutzer -> nichts sichtbar;
Hintergrundauftrag (Thread mit dem Besitzer als Benutzer, ohne Request) -> ID des Besitzers;
ausserhalb eines Requests ohne Benutzer (Start, geplante Aufgaben) -> keine Einschraenkung. Kataloge (Items, Monster, NPC-Attribute) sind gemeinsam.
Native SQL (z. B. `@Formula`) wird nicht gefiltert; dort nur Daten verwenden, die schon zur gefilterten Zeile gehoeren.

Test: `backend/database/migration-test/run-tenant-test.sh` (nach `run-migration-test.sh`) prueft mit zwei Benutzern
und eingeschaltetem Login 22 Faelle (Lesen, Aendern, Suchen, Anlegen).

## Notizen von Entitaeten

Shop, NPC, Quest, Clan, Stadt und Dorf haben je hoechstens eine Notiz (`note_id`). Die Entity liest den Text
read-only ueber `@Formula`; geschrieben wird nur ueber `EntityNoteUpdater` (Kern) -> `EntityNoteWriter`
(implementiert vom Notes-Slice). Die JSON-Felder (`notes`, `clanNotes`) sind unveraendert.

## Archivierte Tabellen (`zz_archiv_*`)

Keine Entity verwendet diese Tabellen. Die Daten bleiben erhalten, bis eine spaetere Migration sie loescht:
`user` (alte Benutzertabelle mit `passkey`), aeltere Duplikate der NPC-Nachschlagetabellen (`npc_beardstyle`,
`npc_betonung`, `npc_dislikes`, `npc_family`, `npc_firstname`, `npc_haircolor`, `npc_ideals`, `npc_jackets`,
`npc_kleidungsqualität`, `npc_lastname`, `npc_likes`, `npc_other_description`, `npc_talkingstyle`, `npc_trousers`),
`npc_armorclass`, die alten Ruf-Tabellen (`ruf`, `ruf_konflikte`, `player_ruf`; ersetzt durch `reputation`,
`reputation_conflict`), `regierungsform` (ersetzt durch `government_type`), `employee_audit`, `map_markers`.

## Migrationen testen (ohne echte Daten)

`backend/database/migration-test/run-migration-test.sh [dump]` (Git Bash, Docker Desktop muss laufen):
liest nur die Struktur aus dem Dump, legt synthetische Testzeilen an, startet das Backend gegen einen
MySQL-8.4-Container und ruft alle GET-Endpunkte auf. Ergebnis "OK" heisst: Migrationen laufen durch,
das Backend startet, und kein Endpunkt hat einen Serverfehler.

Danach, gegen denselben Container und dasselbe Backend:
- `run-tenant-test.sh`: Trennung zweier Benutzer (startet ein eigenes Backend mit Login).
- `run-generator-test.sh`: NPC-Generator (einmal je frischer Datenbank).
- `run-player-test.sh <pdf> [link]`: Import von Spielercharakteren.
- `run-reputation-test.sh`: Rufsystem (Ausbreitung, Verlauf, Altdaten aus V9).
- `run-trash-test.sh`: Papierkorb der Notizen (V10), Aendern einer Notiz.

## Neue Installation

- Mit Spieldaten (Normalfall): `install.bat` spielt `backend/database/dnd_2.sql` ein; Flyway migriert beim ersten
  Start des Backends auf den aktuellen Stand (V2 bis V21).
- Nur Struktur: `backend/database/dnd_3.sql` in eine leere Datenbank einspielen und das Backend starten. Die Datei
  enthaelt das Schema nach V14 und die Flyway-Historie; Flyway fuehrt beim Start nur noch V15 bis V21 aus. Die Kataloge
  (NPC-Attribute, Rassen, Items, Monster) sind leer.
- `dnd1.sql` ist veraltet und passt nicht zu den Migrationen.
