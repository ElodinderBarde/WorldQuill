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

## Neue Installation

- Mit Spieldaten (Normalfall): `install.bat` spielt `backend/database/dnd_2.sql` ein; Flyway migriert beim ersten
  Start des Backends auf den aktuellen Stand (V2 bis V5).
- Nur Struktur: `backend/database/dnd_3.sql` in eine leere Datenbank einspielen und das Backend starten. Die Datei
  enthaelt das Schema nach V5 und die Flyway-Historie; Flyway fuehrt darum keine Migration aus. Die Kataloge
  (NPC-Attribute, Rassen, Items, Monster) sind leer.
- `dnd1.sql` ist veraltet und passt nicht zu den Migrationen.
