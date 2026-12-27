# REST-API: Konvention und Pfadzuordnung

Stand: 2026-11-27. Backend und Frontend verwenden die neuen Pfade gemeinsam. Die alten Pfade existieren nicht mehr.
Die Pfade unter `/api/auth/**` sind unveraendert.

## Namenskonvention

1. Alle Pfade beginnen mit `/api/`. Pfadsegmente sind klein geschrieben, Woerter mit Bindestrich (kebab-case): `/api/hair-colors`.
2. Eine Sammlung hat einen Namen im Plural: `/api/npcs`, `/api/shops`, `/api/quests`.
   Ausnahme: Stoffnamen ohne sinnvollen Plural bleiben im Singular (`/api/armor`, `/api/jewellery`, `/api/trousers`).
3. Deutsche Entity-Namen erhalten den englischen Namen der Datenbanktabelle: `Betonung` -> `/api/accents` (Tabelle `npc_accent`), `KleidungQuali` -> `/api/clothing-qualities` (Tabelle `npc_clothing_quality`).
4. Ein einzelnes Element: `/api/{sammlung}/{id}`. Die Id steht immer im Pfad, nie im Query-String.
5. Ein Teil eines Elements ist eine Unterressource: `/api/clans/{id}/notes`, `/api/shops/{id}/customers`, `/api/npcs/{id}/clan-position`. Keine Verben im Pfad (`createClan`, `updateNotes`, `addItems`, `move` entfallen).
6. Anlegen: `POST /api/{sammlung}`. Aendern: `PUT` (ganzes Element oder ganze Unterressource) bzw. `PATCH` (Teilaenderung).
7. Zustandswechsel duerfen als Unterressource mit `PUT` erfolgen: `PUT /api/quests/{id}/complete`, `/reopen`, `/active`.
8. Listen einer Sammlung, gefiltert nach einem uebergeordneten Element, das ein anderer Slice besitzt: `/api/{sammlung}/by-{bezug}/{bezugId}` (z. B. `/api/npcs/by-clan/{clanId}`). Grund: Der Controller des Kind-Slices liefert die Liste, ohne dass ein Zyklus zwischen Slices entsteht.
9. Query-Parameter nur fuer Filter: `GET /api/npcs?race=Elf`, `GET /api/clans?familyClan=true`, `GET /api/monsters?name=Ork`, `GET /api/npcs/subclasses/names?npcClass=Magier`.
10. Notizen: Jede Unterressource `/notes` nimmt mit `PUT` den Body `{"notes": "..."}` an (`NotesUpdateDTO` im Kern).

Nachschlagetabellen (Unterklassen von `LookupController`) haben immer vier Endpunkte: `GET /`, `GET /{id}`, `GET /random`, `POST /`.
Die gemeinsamen Listen der NPC-Merkmale (`slices/npc/adapter/web/attribute`, Unterklassen von `SharedListController`) haben zusaetzlich `DELETE /{id}` (nur ADMIN; 409, wenn ein NPC oder Charakter den Eintrag verwendet), `GET /admin` (nur ADMIN: `[{ entry, createdBy, createdByName, hidden }]`, `createdBy` null = Ersteller unbekannt) und `PUT /{id}/hidden` mit `{ hidden }` (nur ADMIN: ausblenden fuer alle ausser dem Ersteller). `GET /` und `GET /random` liefern ausgeblendete Eintraege nur dem Ersteller; `GET /{id}` liefert jeden Eintrag (NPCs behalten ihre Werte). Der NPC-Generator waehlt keine ausgeblendeten Eintraege. `POST /` antwortet 403, wenn ein Admin den Benutzer fuer die gemeinsamen Listen gesperrt hat.

## Fraktionen: Repräsentanten und Mitglieder

| Endpunkt | Zweck |
|---|---|
| `GET /api/factions` | Fraktionen und Religionen der Welt: `[{ id, name, kind, campaignId, coreClanId }]`. `coreClanId` ist der Clan, der dieselbe Gruppe ist (Kern-Clan), sonst `null` |
| `PUT /api/factions/clans/{clanId}` | Clan einer Fraktion zuordnen oder lösen; wechselt der Clan die Fraktion, endet seine Rolle als Kern-Clan |
| `GET /api/factions/{factionId}/members` | `[{ id, factionId, npcId, npcName, role, title }]`, Repräsentanten zuerst |
| `POST /api/factions/{factionId}/members` | Body `{ npcId, role, title }`; `role` REPRESENTATIVE oder MEMBER (Default MEMBER); 400 bei doppeltem NPC oder NPC einer anderen Welt |
| `PUT /api/faction-members/{id}` | Body `{ role, title }`; der NPC bleibt |
| `DELETE /api/faction-members/{id}` | entfernt den NPC aus der Fraktion |

## Admin

| Endpunkt | Wer | Zweck |
|---|---|---|
| `GET /api/access` | jeder | `{ role, admin, features }`: Rolle und freigeschaltete Funktionen des aktuellen Benutzers |
| `GET /api/admin/features` | ADMIN | Feature-Flags `[{ feature, active, everyone, roleGroup }]` |
| `PUT /api/admin/features/{feature}` | ADMIN | Body `{ active, everyone, roleGroup }`; `roleGroup` null oder ADMIN = nur Admins |
| `GET /api/admin/users` | ADMIN | `[{ id, username, role, sharedListsBlocked }]` (ohne E-Mail) |
| `PUT /api/admin/users/{id}` | ADMIN | Body `{ role, sharedListsBlocked }`; die eigene Rolle ADMIN bleibt (403) |
| `GET /api/admin/update` | ADMIN | `{ currentVersion, latestVersion, sourceConfigured, updateAvailable }`; Quelle noch nicht eingerichtet |
| `GET /api/admin/statistics` | ADMIN | `[{ userId, username, role, counts }]`; `counts` je Aktivität (`WORLDS`, `NOTES`, `QUESTS`, `NPCS`, `NPCS_FROM_GENERATOR`, `SHOPS`, `PLAYER_CHARACTERS`, `ENCOUNTERS`, `MAP_MARKERS`, `LOG_ENTRIES`, `DRAWN_MAPS`, `SHARED_LIST_ENTRIES`), 0 ohne Einträge. Nur Anzahlen, keine Inhalte |
| `GET /api/admin/shop-catalog` | ADMIN | Ladentypen und Positionen `{ shopTypes: [{ id, name, positionIds, shopCount, ruleCount }], positions: [{ id, name }] }`, beide nach Name sortiert. `shopCount`/`ruleCount`: Läden und Siedlungsregeln aller Benutzer mit diesem Typ |
| `POST /api/admin/shop-types` | ADMIN | Body `{ name }` (1 bis 45 Zeichen, wird getrimmt); 409, wenn der Name schon existiert (Gross-/Kleinschreibung und Akzente zählen nicht) |
| `PUT /api/admin/shop-types/{id}` | ADMIN | Body `{ name }`; Regeln wie `POST`. Die Läden behalten den Typ; Karten-Stempel finden den Typ über den Schlüssel des Namens (`ShopTypeMatch.key`) |
| `DELETE /api/admin/shop-types/{id}` | ADMIN | löscht einen unbenutzten Typ mit seinen Positions-Zuordnungen; 409 mit Anzahl, wenn Läden oder Siedlungsregeln (aller Benutzer) ihn verwenden |
| `PUT /api/admin/shop-types/{id}/positions/{positionId}` | ADMIN | ordnet die Position dem Typ zu (eine bestehende Zuordnung bleibt) |
| `DELETE /api/admin/shop-types/{id}/positions/{positionId}` | ADMIN | entfernt die Zuordnung |
| `POST /api/admin/job-positions` | ADMIN | allgemeine Position (`shop_employee`, `owner_id` NULL, seit V66). Body `{ name }` (1 bis 50 Zeichen); 409 bei doppeltem Namen unter den allgemeinen Positionen |
| `PUT /api/admin/job-positions/{id}` | ADMIN | Body `{ name }`; 409 bei doppeltem Namen. Eigene Positionen der Benutzer sind hier unbekannt (404) |
| `DELETE /api/admin/job-positions/{id}` | ADMIN | löscht die Position und ihre Zuordnungen zu den Ladentypen; 409 mit Anzahl, wenn NPCs (aller Benutzer) die Position haben |

Die Endpunkte für Ladentypen und Positionen (`slices/settlement/adapter/web/ShopTypeAdminController`) antworten bei jeder Änderung mit dem ganzen Katalog wie `GET /api/admin/shop-catalog`. Unbekannte IDs: 404; andere Benutzer: 403.

Ohne Login (lokaler Betrieb) gilt der einzige Benutzer als ADMIN.

## Listen mit Seiten (Paging)

Grosse Listen liefern eine Seite statt aller Eintraege. Parameter: `page` (ab 0, Default 0) und `size`
(Default 50, hoechstens 200). Antwort: `{ "items": [...], "page": 0, "size": 50, "totalItems": 1234 }`.
Das Frontend laedt die naechste Seite beim Scrollen (`usePagedResource`, `LoadMoreTrigger`).

| Endpunkt | Filter (Query-Parameter) |
|---|---|
| `GET /api/npcs` | search, race, npcClass (`__NONE__` = ohne Klasse), subclass, clan, clanPosition, hasPicture, hasShop, symbol, locationId (Aufenthaltsort oder Shop an diesem Ort), campaignId |

`POST /api/npcs` antwortet mit dem erstellten NPC (`NpcReadDTO` mit `npcId`). Die Erstellseite verknuepft damit die Verwandten.

## NPC-Seite: einzelne Werte aendern (neu)

Jeder Aufruf antwortet mit dem geaenderten NPC (`NpcReadDTO`). `NpcReadDTO` enthaelt dafuer `attributeIds`
(Name des Attributs -> Id des Werts), `clanId`, `locationId`/`locationName` (Aufenthaltsort), `shopId`/`shopName`,
`shopLocationId`/`shopLocationName`, `employeeRoleId`/`employeeRole`, `customerRoleId`/`customerRole`.

| Endpunkt | Zweck |
|---|---|
| `PUT /api/npcs/{id}/attributes/{attribute}` | Body `{ valueId }` (null = leeren). attribute: FIRSTNAME, LASTNAME, RACE, GENDER, LEVEL (Pflicht, nicht leerbar), CLASS, SUBCLASS, ARMOR, BACKGROUND, PERSONALITY, OTHER_DESCRIPTION, LIKES, DISLIKES, IDEALS, FLAW, TALKING_STYLE, ACCENT, CLOTHING_QUALITY, JACKETS, TROUSERS, JEWELLERY, HAIRSTYLE, HAIRCOLOR, BEARDSTYLE. Eine Subklasse setzt ihre Klasse; eine neue Klasse leert eine fremde Subklasse. Name eines anderen NPC: 400 |
| `PUT /api/npcs/{id}/basics` | Body `{ age, symbol, clanId, clanPosition }` (null = leer). Negatives Alter: 400 |
| `PUT /api/npcs/{id}/stats` | Body `{ strength, dexterity, constitution, intelligence, wisdom, charisma }`, je 1 bis 30; legt fehlende Stats an |
| `PUT /api/npcs/{id}/place` | Body `{ locationId, shopId, employeeRoleId, customerRoleId }`. locationId: Aufenthaltsort. Shop mit Rolle als Mitarbeiter oder Kunde (beide Rollen: 400); alles null: kein Arbeitsplatz. Eine Shop-Beziehung, die mehrere NPCs teilen (alte Daten), bleibt fuer die anderen bestehen |
| `PUT /api/npcs/{id}/workplace` | Body `{ shopId, employeeRoleId, customerRoleId }`. Nur der Arbeitsplatz (Shop-Seite); der Aufenthaltsort bleibt. Shop und genau eine Rolle gehören zusammen (sonst 400); alles null: der NPC verlässt den Shop. Antwort: NpcReadDTO |
| `PUT /api/npcs/{id}/home` | Body `{ locationId, markerId }`. Wohnort, getrennt vom Aufenthaltsort. Der Marker muss auf der Karte des Wohnorts liegen (sonst 400); Marker ohne Wohnort: 400; beides null entfernt den Wohnort. Antwort: NpcReadDTO mit `homeLocationId`, `homeLocationName`, `homeMarkerId`, `homeMarkerLabel` |
| `GET /api/npcs/{id}/day-routine` | Tagesablauf: vier Einträge `{ timeOfDay, locationId, locationName, shopId, shopName, markerId, markerLabel, position, activity }` in der Reihenfolge MORNING, NOON, EVENING, NIGHT; ohne Eintrag sind die Felder null |
| `PUT /api/npcs/{id}/day-routine/{timeOfDay}` | Body `{ locationId, shopId, markerId, position, activity }`. `activity`: `WORK`, `GUEST`, `ROAMING`, `HOME` oder null (Spalte `npc_day_location.activity`, V51); der Body ersetzt den ganzen Eintrag, darum muss `activity` immer mit. Ziel ist ein Shop oder eine Markierung einer Ortskarte (beide: 400); der Ort folgt aus dem Ziel, ein anderer Ort: 400. Position höchstens 100 Zeichen; Ort oder Shop einer anderen Welt: 400; alles leer (auch `activity`): Eintrag gelöscht |

## Versionsprüfung mit If-Match (Android-App)

Die Android-App arbeitet auch offline. Damit sie beim Synchronisieren keine Änderung aus einem anderen Gerät
überschreibt, sendet sie die Version mit, die sie gelesen hat. Die Web-App sendet keinen Header und arbeitet
wie bisher.

- Lesen: `NpcReadDTO`, `NoteReadDTO` und `NoteListDTO` enthalten das Feld `version`.
- Ändern: optionaler Header `If-Match` mit dieser Version. Formen: `"3"`, `W/"3"` oder `3`. Ohne Header oder mit `*` prüft der Server nicht.
- Ist die Version veraltet: 409 mit `error = VERSION_CONFLICT`. Der Client lädt den aktuellen Stand und entscheidet neu.
- Ändern zwei Anfragen dasselbe Element gleichzeitig, antwortet die zweite ebenfalls mit 409 `VERSION_CONFLICT`, auch ohne Header.
- Mehrere oder fremde Werte in `If-Match`: 400.

| Endpunkt | Prüft die Version |
|---|---|
| `PUT /api/npcs/{id}`, `/attributes/{attribute}`, `/basics`, `/place`, `/workplace`, `/home`, `/clan-position`, `/clan` | NPC (`npc.version`) |
| `PUT /api/notes/{id}`, `DELETE /api/notes/{id}` | Notiz (`worldnotes_note.version`) |

Nicht geprüft: `PUT /api/npcs/{id}/stats`, `/notes` und `/day-routine/...` (eigene Tabellen; der Text eines NPC
ist eine Notiz: die App ändert ihn über `PUT /api/notes/{noteId}`), `PATCH /api/notes/{id}` und
`/api/notes/{id}/folder` (nur Web-App), Kartenmarker (Entscheid: der letzte Stand gilt).

## World-Ansicht und Notizsuche (neu)

| Endpunkt | Zweck |
|---|---|
| `GET /api/world/campaigns/{campaignId}/tree` | Baum der Kampagne: `{ type, id, name, noteId, children }`; type = GROUP, CAMPAIGN, CITY, VILLAGE, SHOP, CLAN, QUEST, NPC. Gruppen haben `childType` (Art der Eintraege), Shops `subtype` (Shop-Typ), Quests `subtype` (Position in der Questreihe, z. B. "Auftakt 2/5"). Unter "Alle Quests" stehen Questreihen als Gruppe `Questreihe: <erste Quest>` (`subtype` QUEST_LINE) in ihrer Reihenfolge. Gruppen: Ortschaften, Alle Quests (alle Quests der Kampagne, zusaetzlich zu den Quests je Ort), Shops/Clans ohne Ort, Alle NPCs; je Ortschaft Shops, Bewohner (NPCs mit diesem Aufenthaltsort) und Quests. Je Fraktion und unter „Ohne Fraktion“: Städte, Dörfer, Weiler (Orte mit `siteType` HAMLET; die Gruppe hat `siteType` HAMLET = neue Einträge sind Weiler), Anderes. Orte (SITE) haben `siteType` (HAMLET, HERMITAGE, MINE, CROSSROADS oder null) und als `subtype` die Art in Worten, sonst den Namen des Ortstyps. Battlemaps (type BATTLEMAP) stehen in der Gruppe „Battlemaps“ unter ihrer Ortschaft und alle in der Hauptgruppe „Battlemaps“ nach „Ortschaften“ (`subtype` WITHOUT_PLACE; `subtype` einer Battlemap dort = Name ihrer Ortschaft). Eine Battlemap hat wie eine Ortschaft Shops, Bewohner und Quests |
| `POST /api/world/campaigns/{campaignId}/entries` | Neuer Eintrag nur mit Namen: Body `{ type: CITY/VILLAGE/SITE/BATTLEMAP/SHOP/CLAN/QUEST, name, parentType, parentId, siteType }` (Ortschaft eines Shops, Clans oder einer Quest; ohne = ohne Ort). `siteType` nur bei SITE: HAMLET (Weiler), HERMITAGE, MINE, CROSSROADS oder null. BATTLEMAP: parentType CITY/VILLAGE/SITE = gehört zu dieser Ortschaft und übernimmt deren Fraktion; FACTION oder CAMPAIGN = ohne Ortschaft. SITE mit parentType CITY/VILLAGE/SITE = Unterortschaft (siteType Pflicht; Eltern: Stadt, Dorf oder Unterortschaft der ersten Ebene; höchstens zwei Ebenen; sonst 400 mit Grund), übernimmt die Fraktion. Antwort: neuer Knoten. Name max. 50 Zeichen; Stadt, Dorf und Clan je Benutzer eindeutig (400) |
| `PUT /api/world/campaigns/{campaignId}/entries/{type}/{id}/parent` | Neuer Platz (Drag and Drop): NPC -> SHOP (arbeitet dort) oder CLAN (Mitglied); SHOP/CLAN/QUEST -> CITY/VILLAGE/SITE/BATTLEMAP oder CAMPAIGN (ohne Ort); BATTLEMAP -> CITY/VILLAGE/SITE (gehört dazu, Fraktion der Ortschaft), FACTION oder CAMPAIGN (ohne Ortschaft); SITE -> CITY/VILLAGE/SITE (Unterortschaft, nur mit Ortstyp, Regeln wie beim Anlegen; Kreis oder dritte Ebene 400) oder FACTION/CAMPAIGN (steht allein; eine Unterortschaft mit eigenen Unterortschaften: 400). Ändert sich die Fraktion einer Ortschaft, folgen ihre Battlemaps und Unterortschaften (alle Ebenen). Body `{ parentType, parentId }`, 204; andere Kombination 400 |
| `GET /api/world/campaigns/{campaignId}/entries/{type}/{id}/summary` | Steckbrief ueber der Notiz (type = npc, shop, clan, quest, faction, city, village, site, battlemap): `{ type, id, fields: [{ key, label, kind: TEXT/NUMBER/SELECT/READONLY, value, options }] }`. NPC: Volk, Geschlecht, Klasse (lesen), Alter, Clan, Rolle im Clan, Aufenthaltsort, Arbeitsort; Shop: Typ, Ort; Clan: Ort, Familienclan; Quest: Status, aktiv, Ort, Belohnung, vorherige Quest; Stadt/Dorf/Ort: Fraktion, Regierungsform, Ansehen, `subPlaces` „Unterortschaften“ (lesen; bei Stadt, Dorf und Unterortschaft), Battlemaps (lesen: Namen der Battlemaps des Ortes); Ort zusätzlich `siteType` „Ortstyp“ (Auswahl: leer = Anderer Ort, HAMLET, HERMITAGE, MINE, CROSSROADS; leer bei einer Unterortschaft: 400) und `siteKind` „Art des Ortes“; Ort mit Ortstyp: `parent` „Gehört zu“ (nur erlaubte Eltern: Städte, Dörfer, Unterortschaften der ersten Ebene; leer = steht allein), Fraktion einer Unterortschaft nur lesen; Battlemap: „Gehört zu“ (Ortschaft, Schlüssel z. B. `CITY:4`, leer = ohne) und Fraktion (nur ohne Ortschaft änderbar). Optionen haben `group` (Überschrift oder null): Auswahlen „Ort“ sind nach Fraktion und Art gruppiert („Konföderation · Städte“, „Ohne Fraktion · Weiler“) und enthalten alle Battlemaps in der Gruppe „Battlemaps“ als „Battlemap · Name (Ortschaft)“; eine Unterortschaft steht in der Gruppe ihrer Stadt direkt nach ihr als Pfad („Hafenstadt › Mine“) |
| `PATCH /api/world/campaigns/{campaignId}/entries/{type}/{id}/summary` | Body `{ key: value }` der geaenderten Felder (`""` = leer); Antwort: neuer Steckbrief. Unbekanntes Feld, Kreis in der Questreihe: 400 |
| `PUT /api/world/campaigns/{campaignId}/quest-lines` | Reihenfolge einer Questreihe: Body `{ questIds }` (mind. 2), jede Quest bekommt die vorherige als `previous_quest_id`; 204 |
| `GET /api/locations`, `GET /api/locations/by-campaign/{campaignId}` | Ortschaften: `{ locationId, cityName, villageName, siteName, battlemapName, cityId, villageId, siteId, battlemapId, factionId, factionName, parentLocationId, parentName, siteType, ... }`; genau einer der Namen ist gesetzt. `parentLocationId`/`parentName`: Ortschaft einer Battlemap oder einer Unterortschaft. `siteType`: Ortstyp eines Ortes (HAMLET = Weiler, HERMITAGE, MINE, CROSSROADS) oder null. `GET /api/maps/places` liefert `kind` (CITY, VILLAGE, HAMLET, SITE, BATTLEMAP), `parentName` und `parentId` (Location-Id der Ortschaft einer Battlemap oder Unterortschaft) |
| `PUT /api/world/{type}/{id}/note` | Notiz einer Entitaet anlegen oder aendern (type = city, village, site, battlemap, shop, clan, quest, npc); Body `{ "notes": "..." }`, Antwort `{ "noteId": ... }` |
| `GET /api/notes/search?q=` | Alle Notizen des Benutzers (frei und von Entitaeten), deren Titel oder Text `q` enthaelt (ab 2 Zeichen, max. 50) |
| `GET /api/notes/{id}/backlinks` | Notizen, die mit `[[Titel]]` auf diese Notiz verweisen |

## Shops: Anzahlen und Loeschen

Controller `slices/shop/adapter/web/ShopController`, Use Cases `ShopInteractor` (Anzahlen) und `ShopRemovalInteractor` (Loeschen).

| Pfad | Beschreibung |
|---|---|
| `GET /api/shops/counts` | Je Shop des Benutzers `{ shopId, employees, customers, itemEntries, itemQuantity }` in einer Abfrage. `employees`/`customers`: NPCs mit Rolle Mitarbeiter bzw. Kunde; `itemEntries`: Zeilen des Bestands mit Menge ueber 0; `itemQuantity`: Summe dieser Mengen |
| `DELETE /api/shops/{id}` | Loescht den Shop mit Bestand (`shop_items`), Beziehungen (`shop_relations`), Interieur-Bildern und Notiz. NPCs bleiben (ohne Arbeitsplatz); Tagesablauf, Kartenmarkierungen und Veroeffentlichungs-Links verlieren den Verweis. 200; fremder oder unbekannter Shop: 404 |
| `POST /api/shops/bulk-delete` | Body `{ shopIds }`; loescht wie `DELETE` alle eigenen Shops der Liste, fremde IDs zaehlen nicht. Antwort `{ count }` |

## Positionen im Shop (Mitarbeiter)

Ein Katalog (`shop_employee`, V66): allgemeine Positionen (Admin-Seite, `/api/admin/job-positions`) und eigene
Positionen je Benutzer. Controller `slices/shop/adapter/web/ShopEmployeeController`, Use Case `ShopPositionInteractor`.
Eine Position: `{ id, position, global }`; `global` false = eigene Position (das Frontend zeigt „(eigene)“).

| Endpunkt | Beschreibung |
|---|---|
| `GET /api/shop-employees` | allgemeine und eigene Positionen, nach Name sortiert |
| `POST /api/shop-employees` | eigene Position anlegen. Body `{ name }` (1 bis 50 Zeichen, wird getrimmt); 409, wenn der Benutzer schon eine Position mit diesem Namen sieht (auch eine allgemeine; Gross-/Kleinschreibung und Akzente zählen nicht) |
| `PUT /api/shop-employees/{id}` | eigene Position umbenennen, Body `{ name }`; Regeln wie `POST`. Allgemeine Position oder Position eines anderen Benutzers: 403 |
| `DELETE /api/shop-employees/{id}` | eigene Position löschen (204); 409, solange ein NPC sie hat; 403 wie `PUT` |

`GET /{id}` und `GET /random` des früheren `LookupController` entfallen (kein Aufrufer). Beim Zuordnen einer Position
(`POST /api/npcs`, `PUT /api/npcs/{id}/place`, `/workplace`, NPC-Generator) gilt: unbekannte ID 400, eigene Position
eines anderen Benutzers 403.

## Quests

`DELETE /api/quests/{id}`: entfernt die Quest mit ihren NPC-Verknuepfungen und ihrer Notiz; eine folgende Quest
einer Questreihe verliert nur den Verweis (204).

## Quellbuecher (Monster)

Eigene PDF-Kopien der Quellbuecher liegen im Ordner `app.source-books.directory` (Standard `./data/source-books`,
Umgebungsvariable `SOURCE_BOOKS_DIRECTORY`); Dateiname = Name der Quelle + `.pdf` (Gross/Klein egal).

| Endpunkt | Zweck |
|---|---|
| `GET /api/monsters/source-books` | `{ books, location }`: eigene PDFs des Benutzers und freigegebene geteilte PDFs |
| `GET /api/monsters/source-books/{name}` | PDF (application/pdf): zuerst das eigene PDF, sonst das geteilte (mit Freigabe); fehlt beides: 404. Mit Range-Anfragen (206) |
| `GET /api/monsters/{id}/source-pages` | Nur die Seiten des Monsters (`page1` bis `page3`, aufsteigend, je einmal; Seiten der PDF-Datei) als kleines PDF, aus demselben Buch wie oben. Monster ohne Freigabe: 404; keine Seiten oder Seite hinter dem Ende des PDFs: 400 mit Text |

Beide PDF-Antworten: `ETag` und `Cache-Control: no-cache, private`. Der Browser behält die Datei und fragt mit
`If-None-Match` nach; unverändert: 304. Die ausgeschnittenen Seiten liegen im Cache-Ordner `app.source-book-pages.directory`
(Standard: Unterordner `page-cache` der geteilten Bücher, Umgebungsvariable `SOURCE_BOOK_PAGES_DIRECTORY`). Ein neues PDF
(neue Datei des Admins, neuer Upload) ergibt neue Einträge; das Löschen eines eigenen Buchs löscht seine Einträge; Einträge,
die 30 Tage niemand öffnet, löscht das Backend täglich um 4 Uhr.

Eigene PDFs der Benutzer (Einstellungen, „Quellbücher“): Tabelle `own_source_book` (V45), Dateien im Ordner
`app.own-source-books.directory` (Standard: Unterordner `own` des Ordners der geteilten Bücher, Umgebungsvariable
`OWN_SOURCE_BOOKS_DIRECTORY`). Nur der Besitzer sieht sie. Grenzen: 100 MB pro Datei, 500 MB pro Benutzer.

## Offizielle Grundregeln (deutsches SRD 5.2.1, CC-BY-4.0)

Quelle aller offiziellen Einträge: `Offizielle Grundregeln 5.2.1` (`OfficialRules.SOURCE_NAME`). Sie ist für alle
Benutzer sichtbar. `POST /api/monsters` mit dieser Quelle: 400 (sonst könnte ein Benutzer eigene Inhalte für alle
veröffentlichen). Das PDF liegt im Backend (`resources/srd/official-rules.pdf`); `source-books/{name}` und
`source-pages` liefern es ohne Freigabe. Ein eigenes PDF mit demselben Namen ersetzt es nicht. Kopie beim ersten
Zugriff im Ordner `app.official-rules.directory` (Standard: Unterordner `official` der geteilten Bücher,
Umgebungsvariable `OFFICIAL_RULES_DIRECTORY`).

| Endpunkt | Zweck |
|---|---|
| `GET /api/rules/spells` | Alle Zauber ohne Text (`id`, `nameDe`, `nameEn`, `level`, `school`, `classes`, `concentration`, `ritual`), sortiert nach deutschem Namen |
| `GET /api/rules/spells/{id}` | Ein Zauber mit Kopfzeile, Zeitaufwand, Reichweite, Komponenten, Wirkungsdauer, Text und Seite |
| `GET /api/rules/feats` | Talente mit Text (`category` ORIGIN, GENERAL, FIGHTING_STYLE, EPIC_BOON) |
| `GET /api/rules/class-features` | Klassen- und Unterklassenmerkmale mit Text, sortiert nach Klasse, Unterklasse und Stufe |
| `GET /api/rules/origins` | Spezies und Hintergründe (`kind` SPECIES, BACKGROUND) mit Text |
| `GET /api/rules/abilities?q=&exact=` | Zauber, Klassenmerkmale und Talente als Fähigkeiten eines Charakters: `[{ ref, kind, nameDe, nameEn, subtitle, text, page }]`, `ref` = `spell:12`, `feature:5` oder `feat:3`, `kind` SPELL oder FEATURE. `exact=false` (Standard): Name (deutsch oder englisch) enthält `q` (ab 2 Zeichen), Namen mit diesem Anfang zuerst; `exact=true`: gleicher Name. Höchstens 30 Treffer |
| `GET /api/monsters/{id}/stat-block` | Werteblock: eigener oder der des offiziellen Zwillings (`official_ref_id`). `sourceMonsterId` nennt das Monster des Werteblocks. `actions` in der Reihenfolge des Buchs; leerer `name` = Einleitung des Abschnitts. Kein Werteblock: 404 |

Monsterlisten: Ein offizielles Monster verschwindet, wenn der Benutzer ein Buchmonster sieht, das darauf zeigt
(`official_ref_id`). Ohne Freigabe für das Buch sieht er das offizielle Monster. `MonsterDTO` hat neu `nameEn`
und `officialRefId` (nur lesen).

Items: Das Backend schreibt beim Start die 473 Items aus `resources/srd/items.json` in den Katalog (Quelle wie oben,
Seltenheit als deutsche Bezeichnung). Zwillinge wie bei den Monstern. `POST /api/items` mit dieser Quelle: 400.

| Endpunkt | Zweck |
|---|---|
| `GET /api/own-source-books` | `{ books: [{ id, name, sizeBytes, createdAt, available }], usedBytes, quotaBytes, maxFileBytes }`; `available` false: Datei fehlt (Buch aus einer Sicherung) |
| `POST /api/own-source-books` | Multipart `name` (Quelle der Monster, max. 100, ohne `/` und `\`), `file` (PDF). Gleicher Name ersetzt das Buch. Kein PDF, leer, Name ungültig, Kontingent voll -> 400; über 100 MB -> 413 |
| `DELETE /api/own-source-books/{id}` | Buch und Datei löschen; fremdes Buch -> 404 |

## Papierkorb der Notizen

Geloeschte freie Notizen und Ordner (mit Inhalt) bleiben 24 Stunden erhalten (`app.notes.trash-retention`).
`DELETE /api/notes/{id}` und `DELETE /api/folders/{id}` legen freie Notizen und Ordner ebenfalls in den Papierkorb;
die Notiz einer Entitaet wird direkt geloescht. Der Hauptordner (ohne Elternordner) laesst sich nicht loeschen (400).

| Endpunkt | Zweck |
|---|---|
| `GET /api/notes-trash` | Eintraege `{ id, itemType: FOLDER/NOTE, title, noteCount, deletedAt, expiresAt }`, neueste zuerst |
| `POST /api/notes-trash` | Body `{ folderIds, noteIds }` (Mehrfachauswahl): in den Papierkorb; Inhalt eines gewaehlten Ordners bekommt keinen eigenen Eintrag. Antwort `{ moved }` |
| `POST /api/notes-trash/{id}/restore` | Wiederherstellen in den alten Ordner (fehlt er: Hauptordner). Antwort `{ itemType, id, folderId }` |
| `DELETE /api/notes-trash/{id}` | Endgueltig loeschen (204) |

## NPC-Generator

Vorschauen speichern nichts. Erst `POST /api/npc-generator/npcs` speichert den bestaetigten NPC, seine Verwandten
und beide Richtungen jeder Beziehung in einer Transaktion.

| Endpunkt | Zweck |
|---|---|
| `POST /api/npc-generator/previews` | Body: `NpcWriteDTO` mit den festen Werten (alle anderen Felder `null` = zufaellig). Query `classGeneration`: `RANDOM` (Standard) oder `NONE` (ohne Klasse, wenn keine fest ist). Antwort `{ npc: NpcReadDTO, draft: NpcWriteDTO, portraitPrompt }` |
| `POST /api/npc-generator/family-previews` | Body `{ source: draft, memberCount }` (1 bis 20). Antwort `[{ relationType, npc, draft }]`; relationType = Rolle des Verwandten fuer den NPC |
| `POST /api/npc-generator/npcs` | Body `{ npc: draft, family: [{ relationType, npc: draft }] }`. Antwort: gespeicherter NPC (`NpcReadDTO`) |
| `GET /api/npc-generator/portraits/config` | `{ available }`: ist ein KI-Bildgenerator konfiguriert (`PORTRAIT_PROVIDER`) |
| `POST /api/npc-generator/portraits` | Body `{ prompt }` (max. 1000 Zeichen). Antwort `{ imageDataUrl }`; 503 ohne Anbieter |

Regeln: Namen passen zu Volk und Geschlecht; ein fester Vorname bestimmt Volk und Geschlecht. Jedes Paar aus Vor-
und Nachname gibt es je Benutzer nur einmal (Unique Key `uq_npc_owner_name`); der Generator waehlt nur freie Paare.
Verwandte uebernehmen Volk und Nachname; ihr Alter folgt der Rolle (`RelativeAgeRule`). Ein `symbol` setzt nur der Benutzer.

## Spieler (Charaktere des DM)

| Endpunkt | Zweck |
|---|---|
| `GET /api/player-characters` | Alle Charaktere des Benutzers mit Aktionen |
| `GET /api/player-characters/{id}` | Ein Charakter |
| `POST /api/player-characters/imports/pdf` | Multipart-Feld `file`: Charakterbogen-PDF von D&D Beyond. Gleicher Name aus PDF = Aktualisierung |
| `POST /api/player-characters/imports/dndbeyond` | Body `{ url }`: Link auf einen oeffentlichen Charakter. Gleicher Link = Aktualisierung; 502, wenn D&D Beyond nicht liefert |
| `POST /api/player-characters/{id}/refresh` | Charakter erneut ueber den gespeicherten Link laden (nur D&D Beyond) |
| `PUT /api/player-characters/{id}/hit-points` | Body `{ current, temporary }`: Trefferpunkte durch den DM |
| `DELETE /api/player-characters/{id}` | Charakter entfernen |
| `POST /api/player-characters` | Charakter von Hand anlegen (`importSource` MANUAL). Body `CharacterSheetRequest`: `characterName` (Pflicht), `playerName`, `ruleSystem` (leer = D&D 5e, max. 60), `raceName`, `className`, `subclassName`, `genderName`, `backgroundName`, `level`, `age`, `abilities` (null = alle 10), `maxHitPoints`, `armorClass`, `speedFeet`, `initiativeBonus`, `proficiencyBonus`, `passivePerception`, `avatarUrl` (nur MANUAL), `sheetFields` `[{ section, name, value }]` (max. 200, Name eindeutig ohne Gross/klein, Wert mit `=` = Formel, der Browser rechnet) |
| `PUT /api/player-characters/{id}/sheet` | Bogen ändern, gleicher Body. Aktuelle TP bleiben, höchstens das neue Maximum. Ein D&D-Beyond-Update überschreibt die D&D-Werte wieder; `ruleSystem`, `sheetFields` und eigene Fähigkeiten bleiben |
| `POST /api/player-characters/{id}/abilities` | Eigene Fähigkeit: Body `{ kind, name, description, ruleRef, attackBonus, damageDice, damageType }`; `kind` ATTACK, ACTION, BONUS_ACTION, REACTION, SPELL, FEATURE, OTHER (leer = OTHER); `ruleRef` `spell|feature|feat:<id>`. Antwort: Charakter |
| `PUT /api/player-characters/{id}/abilities/{abilityId}` | Gleicher Body. Eigene Fähigkeit: alles; importierte: nur `description` |
| `DELETE /api/player-characters/{id}/abilities/{abilityId}` | Fähigkeit entfernen; Antwort: Charakter |

Antwort `PlayerCharacterDTO` zusätzlich: `ruleSystem`, `sheetFields`, `notes` (Notiz der World-Ansicht), Aktionen mit `id`, `description`, `custom`, `ruleRef`. Ein neuer Import ersetzt nur die importierten Aktionen; eigene bleiben, Beschreibungen bleiben bei gleichem Namen. Der Import liest auch Zauber, Merkmale (bis zur Stufe), Volksmerkmale und Talente und übersetzt die Namen mit dem SRD 5.2.1 und dem offiziellen Itemkatalog (`ImportedActionTranslator`, setzt `ruleRef` bei genau einem Treffer). Jeder Name nur einmal: eine eigene Fähigkeit mit dem Namen einer importierten fällt weg (Beschreibung geht über); `POST`/`PUT .../abilities` mit einem vorhandenen Namen ergibt 400.

Namen (Volk, Klasse, Subklasse, Geschlecht, Hintergrund) verweisen auf die gemeinsamen Nachschlagetabellen;
`character-name-aliases.properties` uebersetzt englische Namen, ein unbekannter Name erweitert die Tabelle.

## Partys, Geldboerse, Inventar

| Endpunkt | Zweck |
|---|---|
| `GET/POST /api/parties`, `PUT/DELETE /api/parties/{id}` | Partys (Body `{ name }`); Aufloesen laesst die Spieler bestehen, loescht das Gruppeninventar |
| `PUT /api/parties/{id}/purse` | Gruppenkasse `{ copper, silver, electrum, gold, platinum }` |
| `PUT /api/parties/active` | Aktive Party `{ partyId }` (null = keine); `GET /api/parties` liefert je Party `active` |
| `POST /api/parties/{id}/refresh` | Alle Mitglieder mit D&D-Beyond-Link neu laden; Antwort je Mitglied `{ characterId, characterName, ok, message }` |
| `PUT /api/player-characters/{id}/party` | `{ partyId }` (null = keine Party) |
| `PATCH /api/player-characters/{id}/player-name` | `{ playerName }`; leer = Name aus dem Bogen beim naechsten Import |
| `PUT /api/player-characters/{id}/purse` | Geldboerse des Charakters |
| `GET /api/inventory-items?playerCharacterId=` oder `?partyId=` | Inventar |
| `POST /api/inventory-items` | `{ playerCharacterId oder partyId, itemId oder customName, quantity, note }`; gleiches Katalog-Item: Menge addiert |
| `PUT /api/inventory-items/{id}/quantity` | `{ quantity }`; 0 entfernt (204) |
| `PUT /api/inventory-items/{id}/holder` | `{ playerCharacterId }` oder `{ partyId }`, optional `quantity` (1 bis Stapelgrösse; fehlt: ganzer Stapel): Eintrag oder Teil des Stapels weitergeben. Gleiches Katalog-Item beim Ziel: Menge addiert; Rest bleibt beim alten Halter; leerer Stapel wird gelöscht. Antwort: Eintrag beim Ziel |
| `DELETE /api/inventory-items/{id}` | Entfernen |

## Spiel-Chat

Siehe `docs/CHAT.md` (oeffentliche Pfade `/api/chat/public/**` mit Token, Raeume des DM unter `/api/chat/sessions`).

## Foundry VTT (Weiterleitung)

Mit Login (RealmQuill):

| Methode | Pfad | Zweck |
|---|---|---|
| POST | `/api/foundry/pairing` | Neuer Code `{ code, expiresAt }` (10 Minuten, einmal gültig) |
| GET | `/api/foundry/status` | `{ linked, online, world, linkedAt, foundryVersion, moduleVersion, user, foundryUrl }` |
| DELETE | `/api/foundry/link` | Kopplung aufheben |
| POST | `/api/foundry/commands` | `{ command, args }` an die eigene Foundry-Welt; Antwort `{ value }`, Fehler 409/422/504 `{ message }` |
| POST | `/api/foundry/files` | Multipart `file` (Kartenbild); Antwort `{ fileId }` |

Öffentlich, Header `X-Foundry-Token` (Erweiterung „RealmQuill Bridge“, CORS für jede Adresse ohne Cookies):

| Methode | Pfad | Zweck |
|---|---|---|
| POST | `/api/foundry-relay/pair` | `{ code, world }` → `{ token }` (ohne Header) |
| GET | `/api/foundry-relay/stream` | SSE: Ereignis `ready`, dann `command` `{ requestId, command, args }`; Query `world`, `foundryVersion`, `moduleVersion`, `user`, `foundryUrl` |
| POST | `/api/foundry-relay/results` | `{ requestId, ok, value, error }` |
| GET | `/api/foundry-relay/files/{fileId}` | Kartenbild für einen Befehl |

Details: `frontend/src/slices/foundry/README.md`.

## Support-Nachrichten

Zwischen dem Betreiber (ADMIN) und einem Benutzer; ohne Mandantentrennung. Ein Benutzer liest nur die eigene
Unterhaltung (`userId` = eigene ID aus `/status`), ADMIN jede.

| Endpunkt | Zweck |
|---|---|
| `GET /api/support/status` | `{ userId, admin, unread }` |
| `GET /api/support/conversations` | nur ADMIN (403): `[{ userId, username, lastMessageAt, unread }]` |
| `GET/POST /api/support/conversations/{userId}/messages` | Nachrichten (neueste 200, alt nach neu) `[{ id, text, fromAdmin, authorName, createdAt, read }]`; `POST { text }` (1 bis 2000) |
| `PUT /api/support/conversations/{userId}/read` | Nachrichten der anderen Seite gelesen (204) |

Details: `frontend/src/slices/support/README.md`.

## Kartenebenen

| Endpunkt | Zweck |
|---|---|
| `GET/POST /api/map-layers` | Ebenen des Benutzers `[{ id, name }]`, nach Name; `POST { name }` (1 bis 40, eindeutig) |
| `PUT/DELETE /api/map-layers/{id}` | Umbenennen; Löschen lässt Markierungen und Gebiete ohne Ebene |

Markierungen und Gebiete haben das Feld `layerId` (Anfrage und Antwort). Details: `docs/KARTE.md`, Abschnitt "Ebenen".

Live Karte des Map Makers als Bild einer Karte: `GET /api/maps/places/{placeId}/live` (Ortschaft),
`GET /api/maps/worlds/{worldId}/live` (Weltkarte: Typ `WORLD` mit dieser Welt, die zuletzt veröffentlichte) und
`GET /api/maps/shops/{shopId}/interior` (Interieur eines Shops); je `{ id, layers, grid, widthM, heightM }` oder 204.

Karten der Markierungen und Gebiete: `/api/locations/{id}/markers`, `/api/worlds/{id}/markers`,
`/api/floors/{imageId}/markers` (Stockwerk-Bild eines Shops) und `/api/drawn-floors/{mapId}/markers`
(Karten-Stockwerk «Erdgeschoss (Karte)»: die live Interieur-Karte des Map Makers, V86); `GET` liest, `POST` legt an.
Dieselben Pfade mit `/zones` für Gebiete. Eine fremde oder nicht live Karte: 404.

Dieselben Pfade mit `/view-state`: was der Benutzer auf dieser Karte ausblendet. `GET` liefert
`{ stored, hiddenLayers, hiddenSymbols, hiddenMarkers, hiddenZones }` (`stored: false` und leere Listen, wenn nichts
gespeichert ist); `PUT` mit den vier Listen ersetzt den Stand (Schlüssel bis 80 Zeichen, höchstens 5000 pro Liste,
doppelte und leere fallen weg). Ebenen sind Umschalter wie im Frontend: Eine Ebene "anfangs ausgeblendet" in
`hiddenLayers` ist sichtbar. Details: `docs/KARTE.md`, Abschnitt "Ebenen".

## Hintergrundaufträge

Lange Arbeiten (zurzeit: Markierungen, Shops und NPCs beim Veröffentlichen einer Karte) laufen als Auftrag in einer
Warteschlange. Pro Benutzer läuft ein Auftrag gleichzeitig, im Backend höchstens `app.jobs.workers` (Standard 2).

| Endpunkt | Zweck |
|---|---|
| `GET /api/jobs?kind=&subjectId=` | Eigene Aufträge, die warten oder laufen, und die in der letzten Stunde beendeten; neueste zuerst (höchstens 50). Beide Parameter optional |
| `GET /api/jobs/{id}` | `{ id, kind, subjectId, status, progressDone, progressTotal, queuePosition, result, errorMessage, createdAt, finishedAt }`. `status` QUEUED, RUNNING, DONE, FAILED; `queuePosition` nur bei QUEUED (1 = der nächste); `result` bei DONE (bei `MAP_PUBLICATION` der Bericht wie früher `publication`). Fremder Auftrag: 403 |
| `POST /api/jobs/{id}/retry` | Fehlgeschlagenen Auftrag erneut in die Warteschlange stellen; anderer Status: 400 |

`POST /api/maps/{id}/publish` nimmt `{ version, markers, shops, npcs, population }`; `population` (Einwohner für die
Wohnhäuser, nur mit `npcs`) darf fehlen. Der Bericht `{ markersCreated, markersUpdated, markersRemoved, shopsCreated,
npcsCreated, householdsCreated, notes }` zählt in `npcsCreated` Personal, Einwohner und Reisende.

Siedlungsregeln, Liste «Tagesablauf» (`/api/settlement-rules/day-routines`):
`GET` liefert pro Ladentyp `{ shopTypeId, shopTypeName, workTimes, guestTimes, guestWeight, custom }` (Zeiten
`MORNING`, `NOON`, `EVENING`, `NIGHT`; `custom` false = Standard des Codes). `PUT /{shopTypeId}` mit
`{ workTimes, guestTimes, guestWeight }` (0 bis 10) speichert die eigene Regel, `DELETE /{shopTypeId}` kehrt zum
Standard zurück; beide antworten die Zeile. Unbekannter Ladentyp oder Anziehung ausserhalb 0 bis 10: 400.
Die Ebenen der Karte (`GET /api/map-layers`) liefern zusätzlich `hiddenByDefault`.

`POST /api/maps/{id}/publish` antwortet `{ map, publication, jobId }`: Bei gewählten Optionen und einer Karte mit
Ortschaft ist `publication` null und `jobId` gesetzt. Ein zweites Veröffentlichen derselben Karte, solange ihr Auftrag
wartet oder läuft, gibt 409; die Karte bleibt dann Entwurf.

Ebenenbilder (`drawn_map_render_layer`): `PUT /api/maps/{id}/render?version=` (Multipart `layers` als JSON,
`files` ein Bild pro Ebene) ersetzt die Bilder der Karte. Der Editor rendert den Entwurf direkt vor dem
Veröffentlichen und lädt die Bilder mit `version` (Version des Entwurfs, Pflicht bei einem Entwurf, sonst 400; andere
Version: 409). `POST /publish` übernimmt sie in derselben Transaktion in die live Karte, wenn die Version gleich ist;
sonst verliert die live Karte ihre alten Bilder, und der Editor lädt sie nach dem Veröffentlichen hoch. Bei einer
live Karte entfällt `version`. `GET /api/maps/{id}/render/{layerKey}` liefert ein Bild. `GET /api/maps/{id}/render` liefert die Liste der Ebenenbilder einer eigenen Karte (`[{ key, name, kind, level, hiddenByDefault }]`, unten zuerst), zum Beispiel für den VTT-Export.

## Bilder (Galerie)

Bilder zu Monstern (`MONSTER`), Shops (`SHOP_INTERIOR`), Clans (`CLAN_CREST`, ein Bild), Orten (`LOCATION_MAP`, ein Bild) und Welten (`WORLD_MAP`, ein Bild).
Ein Bild von `SHOP_INTERIOR` ist zugleich ein Stockwerk der Karte; Löschen entfernt dessen Markierungen.
Tabelle `gallery_image` (Flyway V24, Reihenfolge `sort_order` V44), Dateien über den Port `ImageStorage`.
Die Bilder einer Entität haben eine Reihenfolge (Stockwerke eines Interieurs); ein neues Bild kommt ans Ende.

| Endpunkt | Zweck |
|---|---|
| `GET /api/gallery-images?subject=&subjectId=` | Bilder einer Entität in ihrer Reihenfolge; ohne `subjectId` alle Bilder des Themas; `[{ id, subject, subjectId, caption, createdAt }]` |
| `POST /api/gallery-images` | Multipart `subject`, `subjectId`, `file` (PNG, JPEG, WebP, max. 10 MB), `caption` (max. 200); bei `CLAN_CREST`, `LOCATION_MAP` und `WORLD_MAP` ersetzt das neue Bild das alte. Über der Grenze des Servers (`UPLOAD_MAX_FILE_SIZE`): 413 mit Meldung |
| `PUT /api/gallery-images/order` | Body `{ subject, subjectId, imageIds }`: alle Bilder der Entität genau einmal, in der neuen Reihenfolge; Antwort wie `GET`. Fehlt ein Bild, kommt eines doppelt vor oder gehört es nicht dazu: 400. Fremde Entität: 404 |
| `PUT /api/gallery-images/{id}/caption` | Body `{ caption }` (max. 200, leer = keine); Antwort ein Bild |
| `GET /api/gallery-images/{id}/content` | Bilddaten |
| `DELETE /api/gallery-images/{id}` | Bild und Datei löschen |

Eine unbekannte oder gesperrte Entität (Monster aus einem gesperrten Quellbuch) antwortet mit 404.

## Info (Reiter "Info")

Ohne Mandantentrennung: alle angemeldeten Benutzer sehen dieselben Inhalte. Moderator = ADMIN (ohne Login: der einzige Benutzer).

| Endpunkt | Zweck |
|---|---|
| `GET/PUT/DELETE /api/info/texts/{key}` | Text "In Arbeit" (`IN_WORK`) oder "Patchnotes" (`PATCH_NOTES`) `{ content, updatedAt, editable }`; `PUT { content }` und `DELETE` nur ADMIN (403) |
| `GET/POST /api/info/feedback` | Vorschläge und Fehler (neueste 200) mit `page`, `seen`, `votes`, `votedByMe`, `mayVote`, `mayDelete`, `mayModerate`, `comments`, `authorId` (nur für ADMIN, sonst null); `POST { kind: SUGGESTION oder BUG, page (optional, FeedbackPage), text }` (max. 2000) |
| `DELETE /api/info/feedback/{id}` | Verfasser oder ADMIN, sonst 403; löscht Stimmen und Kommentare mit |
| `PUT/DELETE /api/info/feedback/{id}/vote` | Stimme geben oder zurücknehmen (204); eigener Eintrag 403 |
| `PUT /api/info/feedback/{id}/seen` | `{ seen }`, nur ADMIN (403) |
| `POST /api/info/feedback/{id}/comments` | `{ text }` (max. 2000), nur ADMIN (403); Antwort `{ id, text, authorName, createdAt }` |
| `DELETE /api/info/feedback/comments/{commentId}` | nur ADMIN (403), 204 |

Details: `frontend/src/slices/info/README.md`.

## Layout je Benutzer

`GET/PUT/DELETE /api/layouts/HOME`: Anordnung der Startseite (`[{ id, x, y, w, h }]`, 100 Spalten), in der Tabelle
`grid_layout` je Benutzer. Details: `frontend/src/slices/layout/README.md`.

## Eigene Themes

`GET /api/themes` (`[{ id, name, values }]`), `POST /api/themes` (`{ name, values }`; gleicher Name ersetzt,
Schluessel = Theme-Token, Werte ohne `<`, max. 5 MB), `DELETE /api/themes/{id}`.

## Standard-Themes (oeffentlich, ohne Login)

`GET /api/themes/standard` (`[{ id, name, values, backgroundPath }]`, Reihenfolge wie `resources/themes/index.json`).
`backgroundPath` ist `null`, solange kein gespeichertes Bild existiert; dann gilt der Link in `values["page-bg-image"]`.
`GET /api/themes/standard/{id}/background`: Bild aus der DB (`image_blob`), mit `ETag` und `Cache-Control` 30 Tage;
`If-None-Match` ergibt 304, kein Bild ergibt 404. Quelle, Seeder und Download: `docs/THEMES.md`.

## Ruf

| Endpunkt | Zweck |
|---|---|
| `GET /api/reputations` | Ruf der Gruppe und der Spielercharaktere bei den Clans: `{ id, clanId, partyName, locationName, playerCharacterId, playerCharacterName, amount, tier }` |
| `GET /api/reputations/{id}/events` | Verlauf, neuester Eintrag zuerst |
| `POST /api/reputations/changes/preview` | Body `{ reputationId \| clanId, playerCharacterId, change, reason, spread }`: alle Wirkungen, nichts wird gespeichert |
| `POST /api/reputations/changes` | Wie Vorschau, speichert Werte und Verlauf |
| `DELETE /api/reputations/{id}` | Ruf-Eintrag entfernen |
| `DELETE /api/reputations/events/{eventId}` | Eine Buchung entfernen, mit ihren Folgebuchungen; die Werte werden aus den restlichen Buchungen neu berechnet |
| `GET /api/clan-relations` | Beziehungen zwischen Clans mit Anteil in Prozent |
| `PUT /api/clan-relations` | Body `{ sourceClanId, targetClanId, relation, notes }`: anlegen oder ersetzen (eine Beziehung je Paar) |
| `DELETE /api/clan-relations/{a}/{b}` | Beziehung entfernen |
| `GET /api/relation-graph/positions` | Eigene Knotenpositionen der Grafik: `[{ clanId, factionId, x, y }]` |
| `PUT /api/relation-graph/positions` | Body `{ clanId \| factionId, x, y }`: Position setzen oder ersetzen; genau eine Id, x und y 0 bis 10000 (sonst 400), unbekannter Clan oder Fraktion -> 404 |
| `DELETE /api/relation-graph/positions` | Alle eigenen Positionen löschen (automatische Anordnung) |

Regeln: Wert -100 bis 100; Stufen Verhasst (ab -100), Feindselig (-59), Neutral (-19), Freundlich (20), Geachtet (60),
Verehrt (90). Ausbreitung (ein Schritt): Verbuendet 50 %, Freundlich 25 %, Rivalisierend -25 %, Verfeindet -50 %.
`/api/reputation-conflicts` (generisch) ist durch `/api/clan-relations` ersetzt.

Fehlerstatus: fehlende oder ungueltige Parameter und unlesbares JSON -> 400, unbekannter Pfad -> 404,
falsche Methode -> 405, nicht angemeldet -> 401.

## Spiel-Log

| Endpunkt | Zweck |
|---|---|
| `GET /api/game-log?campaignId=&limit=100` | Einträge der Welt, neueste zuerst: `{ id, createdAt, kind, text, campaignId }`; `limit` 1 bis 500 |
| `POST /api/game-log` | Body `{ kind, text, campaignId }`: Eintrag anlegen; nur `MANUAL` und `COMBAT_END`, Text 1 bis 500 Zeichen |
| `DELETE /api/game-log/{id}` | Eintrag löschen (auch automatische) |
| `GET /api/game-log/statistics?campaignId=&days=30` | `{ total, byKind: [{ kind, count }], byDay: [{ day, count }] }`; `days` 1 bis 366, Tage ohne Eintrag mit 0 |

Arten: `MANUAL`, `COMBAT_END`, `REPUTATION`, `ITEM_TRANSFER`, `QUEST_STATUS`. Ruf, Item-Übergabe und Queststatus
schreibt das Backend selbst (Port `core/usecase/gamelog/GameLog`, gleiche Transaktion). Einträge ohne Welt erscheinen in jeder Welt.

## Sicherung

| Endpunkt | Zweck |
|---|---|
| `GET /api/backup/export` | ZIP mit allen eigenen Daten (`application/zip`, Dateiname `realmquill-sicherung-<Datum>.zip`) |
| `POST /api/backup/import` | Multipart, Feld `file`: Sicherung einlesen. Antwort `{ rowsPerTable, images, skippedRows }`. Konto mit Welten -> 409, keine Sicherung oder zu gross -> 400 |

Inhalt der ZIP: `manifest.json` (`formatVersion`, `createdAt`, `tables`), `data/<tabelle>.json` (Zeilen ohne Besitzerspalte),
`images/<schlüssel>.<endung>`, `files/<schlüssel>.<endung>` (Dateien des Map Makers, seit `formatVersion` 2),
`notes/<ordner>/<titel>.md` (nur zum Lesen; der Import nutzt die JSON-Daten). Der Import liest Version 1 und 2.
Positionen im Shop: nur die eigenen (`shop_employee` mit `owner_id`) sind in der Sicherung; der Import nutzt eine eigene
Position mit gleichem Namen wieder. Ein Verweis von `shop_relations` auf eine allgemeine Position behält seine ID
(`BackupTable.refsWithSharedRows`); ein Verweis auf eine fremde eigene Position wird leer.
Ohne Anmeldung (bei eingeschalteter Anmeldung) -> 401. Grenzen beim Lesen: 20 000 Dateien, 50 MB pro Datei, 300 MB gesamt;
die Grösse des Uploads begrenzt zuerst `UPLOAD_MAX_FILE_SIZE` (Standard 100 MB) und nginx (`client_max_body_size` 10M ausser für `/api/own-source-books`).

## Zuordnung alt -> neu

Spalte "FE": x = vom Frontend verwendet. "-" = im Frontend nicht verwendet, im Backend bewusst behalten.

### Nachschlagetabellen (je GET /, GET /{id}, GET /random, POST /)

| Slice | Alt | Neu | FE |
|---|---|---|---|
| npc | `/api/Armor` | `/api/armor` | - |
| npc | `/api/background` | `/api/backgrounds` | x |
| npc | `/api/Beardstyle` | `/api/beard-styles` | x |
| npc | `/api/Betonung` | `/api/accents` | x |
| npc | `/api/Dislikes` | `/api/dislikes` | x |
| npc | `/api/Firstname` | `/api/first-names` | x |
| npc | `/api/Flaw` | `/api/flaws` | x |
| npc | `/api/Gender` | `/api/genders` | x |
| npc | `/api/Haircolor` | `/api/hair-colors` | x |
| npc | `/api/Hairstyle` | `/api/hair-styles` | x |
| npc | `/api/Ideals` | `/api/ideals` | x |
| npc | `/api/Jackets` | `/api/jackets` | x |
| npc | `/api/Jewellery` | `/api/jewellery` | x |
| npc | `/api/KleidungQuali` | `/api/clothing-qualities` | x |
| npc | `/api/Lastname` | `/api/last-names` | x |
| npc | `/api/Level` | `/api/levels` | - |
| npc | `/api/Likes` | `/api/likes` | x |
| npc | `/api/npc-class` | `/api/npc-classes` | x |
| npc | `/api/OtherDescription` | `/api/other-descriptions` | x |
| npc | `/api/Personality` | `/api/personalities` | x |
| npc | `/api/Picture` | `/api/pictures` | - |
| npc | `/api/Race` | `/api/races` | x |
| npc | `/api/TalkingStyle` | `/api/talking-styles` | x |
| npc | `/api/Trousers` | `/api/trousers` | x |
| npc | `/api/Subclass` | `/api/subclasses` | - |
| npc | `/api/stats` | `/api/stats` (unveraendert) | x |
| family | `/api/family` | `/api/families` | - |
| reputation | `/api/reputation` | `/api/reputations` | - |
| reputation | `/api/reputation-conflict` | `/api/reputation-conflicts` | - |
| shop | `/api/ShopCustomer` | `/api/shop-customers` | x |
| shop | `/api/ShopEmployee` | `/api/shop-employees` (seit V66 kein Lookup mehr, siehe „Positionen im Shop“) | x |
| shop | `/api/ShopRelations` | `/api/shop-relations` | - |
| shop | `/api/ShopType` | `/api/shop-types` | x |
| world | `/api/City` | `/api/cities` | - |
| world | `/api/government-type` | `/api/government-types` | - |
| world | `/api/Village` | `/api/villages` | - |

### clan

| Alt | Neu | FE |
|---|---|---|
| `GET /api/clan` | `GET /api/clans` | x |
| `GET /api/clan/{id}` | `GET /api/clans/{id}` | x |
| `GET /api/clan/ClanNames` | `GET /api/clans/names` | x |
| `GET /api/clan/Familienclans` | `GET /api/clans?familyClan=true` | - |
| `GET /api/clan/NonFamilienclans` | `GET /api/clans?familyClan=false` | - |
| `POST /api/clan/createClan` | `POST /api/clans` | - |
| `GET /api/clan/GetClanNotes/{clanId}` | `GET /api/clans/{id}/notes` (Text) | x |
| `PUT /api/clan/updateNotes/{clanId}`, Body `{clanNotes}` | `PUT /api/clans/{id}/notes`, Body `{notes}` | x |
| (neu) | `PUT /api/clans/{id}`, Body `{ name, isFamilyClan, locationId }` | x |
| (neu) | `DELETE /api/clans/{id}` (NPCs bleiben ohne Clan; Ruf und Beziehungen des Clans werden gelöscht) | x |

### family

| Alt | Neu | FE |
|---|---|---|
| `POST /api/family-tree/{npcId}/generate?count=n` | `POST /api/family-trees/{npcId}`, Body `{count}` | - |
| `GET /api/family-tree/{npcId}` | `GET /api/family-trees/{npcId}` (Fehler 500 behoben: Fetch-Join); je Verwandter `{ relatedNpcId, relatedNpcName, relationType, pictureUrl, age }`, NPC-Seite (Stammbaum) | x |
| `DELETE /api/family-tree/{npcId}/relations` | `DELETE /api/family-trees/{npcId}` | - |
| - | `POST /api/family-trees/{npcId}/relatives`, Body `{ relativeId, relationType }`: relativeId hat die Rolle für npcId; speichert beide Richtungen, ersetzt eine ältere Rolle des Paars; Antwort wie ein Eintrag von GET | x |
| - | `DELETE /api/family-trees/{npcId}/relatives/{relativeId}`: entfernt die Verwandtschaft in beiden Richtungen (204) | x |

### item

Unveraendert: `POST /api/items`, `GET /api/items/resources`, `/rarities`, `/types` (alle FE).

Katalog pro Benutzer (V47): `GET /api/items` liefert die sichtbaren Items ohne die ausgeblendeten (Auswahlen in Inventar und Shop). `GET /api/items?withHidden=true` (Itemboard) liefert alle sichtbaren Items, je mit `hidden`. `PUT /api/items/{id}/hidden` mit `{ hidden: true|false }` blendet ein Item für den Benutzer aus oder ein (Antwort: ItemDTO; Buch ohne Freigabe: 404).

Preise (V49), alle Beträge in Kupfer (1 GM = 100 KM). `ItemDTO.price` entfällt. Neu: `priceCopper` (Preis für den Benutzer: eigener Preis, sonst Katalogpreis; null = kein Preis), `catalogPriceCopper`, `ownPrice` (true = eigener Preis), `nameEn`, `weightKg`, `details`, `officialRefId` (nur lesen). Bei `POST /api/items` ist `priceCopper` der Katalogpreis (negativ: 400). `ShopItemDTO.item` zeigt dieselben Preise.

| Endpunkt | Zweck |
|---|---|
| `PUT /api/items/{id}/price` | Body `{ priceCopper }` (≥ 0): eigener Preis des Benutzers. Antwort: ItemDTO ohne `hidden`. Negativ oder fehlt: 400; Buch ohne Freigabe: 404 |
| `DELETE /api/items/{id}/price` | Eigener Preis weg, der Katalogpreis gilt wieder. Antwort: ItemDTO |

### monster

| Alt | Neu | FE |
|---|---|---|
| `GET /api/monsters/search?name=x` | `GET /api/monsters?name=x` (ohne `name`: alle) | - |

Unveraendert: `POST /api/monsters` (FE), `/keywords`, `/challenge-ratings`, `/books` (FE), `/by-keyword/{keyword}`, `/by-challenge-rating/{cr}`, `PUT /{id}/favorite`.

Katalog pro Benutzer (V47): `GET /api/monsters` (auch `?name=`, `/by-keyword`, `/by-challenge-rating`) liefert die sichtbaren Monster ohne die ausgeblendeten. `GET /api/monsters?withHidden=true` (Monsterboard) liefert alle sichtbaren Monster, je mit `hidden`. `PUT /api/monsters/{id}/hidden` mit `{ hidden: true|false }` blendet aus oder ein. Die Filterwerte (`/books`, `/keywords`, `/challenge-ratings`) enthalten auch ausgeblendete Monster.

Sichtbar heisst: Quelle leer oder „Eigene“ (für alle Benutzer), sonst nur mit Freigabe in `source-access.json`; ADMIN und TESTER sehen alles.

### notes (Weltnotizen)

| Alt | Neu | FE |
|---|---|---|
| `GET /api/notes/all` | `GET /api/notes` | - |
| `GET /api/notes/folder/{folderId}` | `GET /api/notes/by-folder/{folderId}` | - |
| `PATCH /api/notes/{id}/move`, Body `{folderId}` | `PATCH /api/notes/{id}/folder` | x |
| `PATCH /api/folders/{id}/move`, Body `{parentId}` | `PATCH /api/folders/{id}/parent` | x |
| `GET /api/links/note/{noteId}` | `GET /api/notes/{noteId}/links` | - |
| `POST /api/links/note/{noteId}` | `POST /api/notes/{noteId}/links` | - |

Unveraendert: `/api/notes` (POST, GET/PUT/PATCH/DELETE `/{id}`, `/by-title/{title}`), `/api/folders` (GET, POST, `/tree`, PUT/PATCH/DELETE `/{id}`), `/api/categories`, `PUT/DELETE /api/links/{id}`.

### npc

| Alt | Neu | FE |
|---|---|---|
| `GET /api/npcs/dto/filter?...` | `GET /api/npcs?...` | x |
| `GET /api/npcs/dto` | entfernt, Duplikat von `GET /api/npcs` ohne Filter | - |
| `GET /api/npcs/byClan/{clanId}` | `GET /api/npcs/by-clan/{clanId}` | x |
| `GET /api/npcs/byCampaign/{campaignId}` | `GET /api/npcs/by-campaign/{campaignId}` | - |
| `GET /api/npcs/clanpositions/names` | `GET /api/npcs/clan-positions/names` | x |
| `GET /api/npcs/subclasses/names` und `GET /api/npcs/subclasses/names/byClass?npcClass=x` | `GET /api/npcs/subclasses/names[?npcClass=x]` | x |
| `GET /api/npcs/subclasses/byClass/{classId}` | `GET /api/subclasses/by-class/{classId}` | x |
| `GET /api/Subclass/names/byClass/{npcClass}` (las den Query-Parameter, nicht den Pfad) | `GET /api/subclasses/by-class-name/{className}` | - |
| `GET /api/npcs/clans/names` | entfernt, Duplikat von `GET /api/clans/names` | x (neu ueber clans) |
| `GET /api/npcs/races/names`, `/classes/names` | unveraendert | x |
| `PUT /api/npcs/{id}` (aenderte nur Notizen) | `PUT /api/npcs/{id}/notes`, Body `{notes}` | x |
| `PUT /api/npcs/write/{id}` (ganzer NPC) | `PUT /api/npcs/{id}` | - |
| `POST /api/npcs/write` | entfernt, Duplikat von `POST /api/npcs` | - |
| `PUT /api/npcs/updateClanPosition/{id}` | `PUT /api/npcs/{id}/clan-position` | - |
| `PUT /api/npcs/updateClan/{id}` | `PUT /api/npcs/{id}/clan` | - |
| `POST /api/npc-generator/generate` | `POST /api/npc-generator/npcs` (speichert jetzt den bestaetigten Entwurf) | x |
| `POST /api/npc-generator/preview` | `POST /api/npc-generator/previews` | x |
| `GET /api/symbol` | `GET /api/symbols` | x |

### quest

| Alt | Neu | FE |
|---|---|---|
| `GET /api/quest` (Quest-Entity) | `GET /api/quests` (QuestDto) | x |
| `GET /api/quest/all` | entfernt, Duplikat von `GET /api/quests` | - |
| `GET /api/quest/active` | `GET /api/quests/active` | x |
| `GET /api/quest/{id}`, `/random` | `GET /api/quests/{id}`, `/random` (QuestDto) | - |
| `POST /api/quest/create` (QuestCreateDTO) | `POST /api/quests` | x |
| `POST /api/quest` (rohe Quest-Entity, aus LookupController) | entfernt, Duplikat von `POST /api/quests` | - |
| `PUT /api/quest/{id}/notes` und Frontend-Variante `/api/Quest/{id}/notes` | `PUT /api/quests/{id}/notes` | x |
| `PUT /api/quest/{id}/complete` | `PUT /api/quests/{id}/complete` | x |
| `PUT /api/quest/{id}/incomplete` | `PUT /api/quests/{id}/reopen` | x |
| `PUT /api/quest/{id}/active` | `PUT /api/quests/{id}/active` | x |
| `GET /api/questnpc` | `GET /api/quest-npcs` | - |
| `GET /api/questnpc/by-quest/{id}`, `/by-npc/{id}` | `GET /api/quest-npcs/by-quest/{id}`, `/by-npc/{id}` | - |

### shop

| Alt | Neu | FE |
|---|---|---|
| `GET /api/shops/byCampaign/{campaignId}` | `GET /api/shops/by-campaign/{campaignId}` | - |
| `GET /api/shops/byLocation/{locationId}` | `GET /api/shops/by-location/{locationId}` | - |
| `PUT /api/shops/{id}` (vom Frontend aufgerufen, im Backend nicht vorhanden) | `PUT /api/shops/{id}/notes`, Body `{notes}`, neu | x |
| `GET /api/shopItems/shop/{shopId}` | `GET /api/shop-items/by-shop/{shopId}` | x |
| `POST /api/shopItems/addItems` | `POST /api/shop-items` (Liste) | x |
| `PUT /api/shopItems/{id}/quantity` und Frontend-Variante `/api/shop-items/{id}/quantity` | `PUT /api/shop-items/{id}/quantity` | x |

Unveraendert: `GET/POST /api/shops`, `GET/DELETE /api/shops/{id}`, `GET /api/shops/{id}/customers`, `/employees`.

### world

| Alt | Neu | FE |
|---|---|---|
| `GET /api/locations/byCampaign/{campaignId}` | `GET /api/locations/by-campaign/{campaignId}` | - |

Unveraendert: `GET /api/locations` (FE), `GET /api/locations/cities` (FE), `/api/campaigns` (alle).

`PUT /api/campaigns/{id}/time-of-day`: Body `{ timeOfDay }` (MORNING, NOON, EVENING, NIGHT). Antwort: Kampagne mit `timeOfDay`. `GET /api/campaigns` liefert `timeOfDay` mit.

`PUT /api/campaigns/{id}/currency-mode`: Body `{ currencyMode, units }` (COINS: „2 GM 5 SM“, GOLD_ONLY: „2,5 GM“, CUSTOM: eigene Einheiten „2 KR 5 HE“). `units` `[{ code, name, copper }]`: weglassen = unverändert; CUSTOM braucht mindestens eine Einheit. Regeln (`CurrencyUnits`): 1 bis 8 Einheiten, Kürzel 1 bis 6 Buchstaben, Name 1 bis 40 Zeichen, Wert ab 1 KM, kein Kürzel und kein Wert doppelt; gespeichert vom grössten Wert abwärts. Antwort: Kampagne mit `currencyMode` und `currencyUnits`. Die gespeicherten Preise bleiben in Kupfer; die Einheiten bleiben beim Wechsel zurück zu COINS. Geldbörsen (`PurseDTO`) haben dazu `custom` `{ Kürzel: Anzahl }`.

`GET /api/campaigns/{id}/removal-preview`: was das Löschen der Welt mitnimmt, `{ worldId, worldName, places, factions, clans, npcs, shops, quests, markers }` (Anzahlen). Fremde Welt: 404.

`DELETE /api/campaigns/{id}` (seit 2026-12-21, vorher Fehler 500 durch Fremdschlüssel ohne Löschregel): löscht die Welt mit Orten (Stadt, Dorf, Ort, Battlemap), Fraktionen, Clans, NPCs (mit Werten, Familie, Tagesablauf), Shops (auch Shops ohne Welt in einem Ort der Welt), Quests, Kartenmarkierungen und Gebieten, Ruf-Einträgen mit Clans, Fraktionen oder Orten der Welt, Log, Dashboard-Zählern, Siedlungsregeln, Bildern (Weltkarte, Ortskarten, Interieurs, Wappen, mit Dateien), Karten des Map Makers der Welt und ihrer Orte (mit Dateien) und den Notizen dieser Einträge. Es bleiben: Konto, eigene Notizen und Ordner (ein Fraktionsordner wird ein eigener Ordner), Spielercharaktere, Gruppen, Begegnungen (ohne Quest), Einstellungen und die gemeinsamen Kataloge. NPCs, Clans oder Shops anderer Welten verlieren nur die Verbindung in die gelöschte Welt. Eine Transaktion; Antwort 204, fremde Welt 404. Ablauf: `WorldRemovalInteractor` (SQL in `JdbcWorldRemovalStore`, danach die Listener `GalleryWorldRemoval` und `MapWorldRemoval`, dann die Notizen).

## Pruefung

Ein Skript liest alle `@RequestMapping`/`@GetMapping`/... (inklusive der vier geerbten `LookupController`-Endpunkte) und alle `apiClient`-Aufrufe in `frontend/src/slices/*/framework/api`. Ergebnis am 2026-11-27: 247 Backend-Endpunkte, 105 Frontend-Aufrufe (Preset-Ressourcen einzeln gezaehlt), 0 Aufrufe ohne passenden Backend-Endpunkt, keine doppelte Methode+Pfad-Kombination.
