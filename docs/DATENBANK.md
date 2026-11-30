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

## Mandantentrennung (jeder Benutzer seine Welt)

Hibernate-Mandant (`@TenantId`) = Benutzer-ID. Die Spalte `owner_id` (bei `campaign`: `app_user_id`) ist die
Mandantenspalte: Hibernate ergaenzt jede Abfrage und jedes Laden ueber die ID um `owner_id = <Benutzer>` und setzt
sie beim Anlegen. Der Resolver ist `core/framework/persistence/OwnerTenantResolver`:
angemeldet -> eigene ID; Login aus -> Default-User; Login an ohne Benutzer -> nichts sichtbar;
ausserhalb eines Requests (Start) -> keine Einschraenkung. Kataloge (Items, Monster, NPC-Attribute) sind gemeinsam.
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
