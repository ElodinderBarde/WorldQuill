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

## Listen mit Seiten (Paging)

Grosse Listen liefern eine Seite statt aller Eintraege. Parameter: `page` (ab 0, Default 0) und `size`
(Default 50, hoechstens 200). Antwort: `{ "items": [...], "page": 0, "size": 50, "totalItems": 1234 }`.
Das Frontend laedt die naechste Seite beim Scrollen (`usePagedResource`, `LoadMoreTrigger`).

| Endpunkt | Filter (Query-Parameter) |
|---|---|
| `GET /api/npcs` | search, race, npcClass (`__NONE__` = ohne Klasse), subclass, clan, clanPosition, hasPicture, hasShop, symbol, locationId, campaignId |

## World-Ansicht und Notizsuche (neu)

| Endpunkt | Zweck |
|---|---|
| `GET /api/world/campaigns/{campaignId}/tree` | Baum der Kampagne: `{ type, id, name, noteId, children }`; type = GROUP, CAMPAIGN, CITY, VILLAGE, SHOP, CLAN, QUEST, NPC |
| `PUT /api/world/{type}/{id}/note` | Notiz einer Entitaet anlegen oder aendern (type = city, village, shop, clan, quest, npc); Body `{ "notes": "..." }`, Antwort `{ "noteId": ... }` |
| `GET /api/notes/search?q=` | Alle Notizen des Benutzers (frei und von Entitaeten), deren Titel oder Text `q` enthaelt (ab 2 Zeichen, max. 50) |
| `GET /api/notes/{id}/backlinks` | Notizen, die mit `[[Titel]]` auf diese Notiz verweisen |

Fehlerstatus: fehlende oder ungueltige Parameter und unlesbares JSON -> 400, unbekannter Pfad -> 404,
falsche Methode -> 405, nicht angemeldet -> 401.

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
| shop | `/api/ShopEmployee` | `/api/shop-employees` | x |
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

### family

| Alt | Neu | FE |
|---|---|---|
| `POST /api/family-tree/{npcId}/generate?count=n` | `POST /api/family-trees/{npcId}`, Body `{count}` | - |
| `GET /api/family-tree/{npcId}` | `GET /api/family-trees/{npcId}` | - |
| `DELETE /api/family-tree/{npcId}/relations` | `DELETE /api/family-trees/{npcId}` | - |

### item

Unveraendert: `GET/POST /api/items`, `GET /api/items/resources`, `/rarities`, `/types` (alle FE).

### monster

| Alt | Neu | FE |
|---|---|---|
| `GET /api/monsters/search?name=x` | `GET /api/monsters?name=x` (ohne `name`: alle) | - |

Unveraendert: `GET/POST /api/monsters` (FE), `/keywords`, `/challenge-ratings`, `/books` (FE), `/by-keyword/{keyword}`, `/by-challenge-rating/{cr}`, `PUT /{id}/favorite`.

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
| `POST /api/npc-generator/generate` | `POST /api/npc-generator/npcs` | - |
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

## Pruefung

Ein Skript liest alle `@RequestMapping`/`@GetMapping`/... (inklusive der vier geerbten `LookupController`-Endpunkte) und alle `apiClient`-Aufrufe in `frontend/src/slices/*/framework/api`. Ergebnis am 2026-11-27: 247 Backend-Endpunkte, 105 Frontend-Aufrufe (Preset-Ressourcen einzeln gezaehlt), 0 Aufrufe ohne passenden Backend-Endpunkt, keine doppelte Methode+Pfad-Kombination.
