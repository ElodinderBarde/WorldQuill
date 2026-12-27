# Spieler-Seiten (`/players`, `/players/:characterId`)

Der Slice `players` enthält zwei Seiten: die Spielerübersicht mit Import und Partys und die Detailseite eines Spielercharakters. Zusätzlich liefert der Slice die Komponente `PartyOverview` und den Hook `usePartySelection` für die Startseite (`slices/home`) und den Kampf (`slices/combat`).
Verwandte Dokumente: [API](../../../../docs/API.md) (Abschnitte "Spieler" und "Partys, Geldboerse, Inventar"), [Architektur](../../../../ARCHITEKTUR.md) (Abschnitt "Spieler"), [Datenbank](../../../../docs/DATENBANK.md).

## Spielerübersicht (`/players`)

### Zweck

Die Seite ist die zentrale Stelle des Spielleiters für die Charaktere seiner Spieler. Er importiert Charaktere aus D&D Beyond (Link oder PDF-Bogen), verfolgt die Trefferpunkte während des Spiels und ordnet die Charaktere Partys zu. Jede Party hat eine Gruppenkasse und ein Gruppeninventar.

### User Stories

| ID | User Story | Status |
|---|---|---|
| PLAYER-1 | Als Spielleiter möchte ich einen öffentlichen Charakter über den D&D-Beyond-Link importieren, damit ich die Werte nicht abtippen muss. | umgesetzt |
| PLAYER-2 | Als Spielleiter möchte ich einen Charakterbogen als PDF importieren, damit auch nicht öffentliche Charaktere in der Anwendung sind. | umgesetzt |
| PLAYER-3 | Als Spielleiter möchte ich einen Charakter erneut laden, damit Stufenaufstiege übernommen werden. | umgesetzt |
| PLAYER-4 | Als Spielleiter möchte ich Schaden und Heilung mit einem Klick eintragen, damit ich die Trefferpunkte im Kampf verfolge. | umgesetzt |
| PLAYER-5 | Als Spielleiter möchte ich Partys anlegen und Charaktere zuordnen, damit ich mehrere Gruppen verwalten kann. | umgesetzt |
| PLAYER-6 | Als Spielleiter möchte ich alle Mitglieder einer Party auf einmal aktualisieren, damit ich vor der Sitzung aktuelle Werte habe. | umgesetzt |
| PLAYER-7 | Als Spielleiter möchte ich eine Gruppenkasse und ein Gruppeninventar führen, damit ich Beute der Gruppe festhalte. | umgesetzt |
| PLAYER-8 | Als Spielleiter möchte ich den Spielernamen eines Charakters ändern, damit ich weiss, wer ihn spielt. | umgesetzt |
| PLAYER-9 | Als Spielleiter möchte ich eine aktive Party wählen, damit Home und Kampf nur deren Spieler zeigen, auf jedem Gerät gleich. | umgesetzt |
| PLAYER-10 | Als Spielleiter möchte ich die Charaktere nach Name, Spieler, Party, Klasse und aktiver Party filtern, damit ich bei vielen Spielern schnell den richtigen finde. | umgesetzt |
| PLAYER-15 | Als Spielleiter möchte ich Beute aus dem Gruppeninventar auf einen Spieler ziehen und einen Stapel teilen, damit ich Beute schnell verteile. | umgesetzt |
| PLAYER-16 | Als Spielleiter möchte ich mehrere Katalog-Items auf einmal ins Inventar legen, mit demselben Dialog wie im Shop, damit ich grosse Beute schnell erfasse. | umgesetzt |
| PLAYER-17 | Als Spielleiter möchte ich einen Charakter von Hand anlegen, auch für ein anderes Regelwerk (DSA, Vampire, Mass Effect), damit ich nicht von D&D Beyond abhänge. | umgesetzt (Feedback 2026-12-24) |
| PLAYER-18 | Als Spielleiter möchte ich die drei Wege zu einem neuen Charakter nebeneinander sehen, damit ich den PDF-Import nicht übersehe. | umgesetzt |
| PLAYER-19 | Als Spielleiter möchte ich, dass die Geldbörse die Münzen der eigenen Währung der Welt zeigt, damit Belohnungen und Einkäufe zur Welt passen. | umgesetzt |

### Bedienung

- Filter (über den Karten, erst ab einem Charakter): Suchfeld für Charakter- oder Spielername, Party (alle, ohne Party, eine Party), Klasse, „Nur aktive Party“ (gesperrt ohne aktive Party). „x von y“ zeigt die Treffer. Der Filter bleibt nach dem Neuladen (`players.filter`); „Filter löschen“ setzt ihn zurück.
- Neuer Charakter (Fuss der Liste, mit "+" geöffnet; ohne Charaktere immer offen): drei Karten nebeneinander, die Knöpfe unten auf gleicher Höhe.
  - D&D Beyond: Feld für den Link und "Von D&D Beyond laden". Nur öffentliche Charaktere.
  - PDF: "PDF auswählen …" öffnet die Dateiauswahl (ausfüllbarer Bogen von D&D Beyond).
  - Von Hand: "Charakter anlegen …" öffnet den Bogen-Dialog (siehe Detailseite, "Bogen bearbeiten").
  - Ein zweiter Import desselben Charakters aktualisiert ihn (gleicher Link, beim PDF gleicher Name).
  - Statuszeile mit "Lade…", Erfolg oder Fehler.
- Spielerkarten (Mitte), eine Karte je Charakter:
  - Bild (Avatar von D&D Beyond), Name, Volk, Klasse.
  - "Spieler:": Klick auf den Namen öffnet ein Textfeld. Enter oder Verlassen des Felds speichert, Escape bricht ab. Leerer Name: beim nächsten Import gilt wieder der Name aus dem Bogen.
  - "Party:": Auswahlfeld, "keine" entfernt die Zuordnung.
  - Trefferpunkt-Balken mit Text "aktuell / maximal (+temporär)". Die Farbe zeigt den Zustand (gesund, verwundet ab 50 %, kritisch ab 25 %, kampfunfähig).
  - Trefferpunkte ändern: Betrag eingeben (Standard 5), "−" für Schaden, "+" für Heilung. Schaden verbraucht zuerst temporäre Trefferpunkte. Heilung geht höchstens bis zum Maximum.
  - Werte: RK, Initiative, passive Wahrnehmung, Bewegung. Liste der Angriffe und Aktionen nach Art.
  - "Aktualisieren" (nur bei Charakteren mit D&D-Beyond-Link) und "Entfernen" (mit Rückfrage).
  - Doppelklick auf die Karte öffnet `/players/:characterId`.
- Partys (unten):
  - Feld "Name der neuen Party" und Schaltfläche "Party anlegen".
  - Je Party: Name (Doppelklick zum Umbenennen, Enter speichert, Escape bricht ab), Anzahl Mitglieder, Gruppenkasse, Mitglieder als Marken (Ablageziel für Beute).
  - "Gruppe aktualisieren": lädt alle Mitglieder mit D&D-Beyond-Link neu. Die Seite zeigt das Ergebnis je Mitglied.
  - "Kasse und Inventar": öffnet Gruppenkasse (Münzen der Weltwährung, "Speichern") und Gruppeninventar.
  - "Als aktive Party" / "Nicht mehr aktiv": Home (Party-Übersicht) und Kampf zeigen nur die Mitglieder der aktiven Party. Die aktive Party trägt die Marke "Aktiv". Es gibt höchstens eine aktive Party; ohne aktive Party erscheinen alle Spieler. Das Auswahlfeld auf Home setzt dieselbe aktive Party. Die Wahl liegt in der DB (vorher nur im Browser).
  - "Auflösen" (mit Rückfrage): die Spieler bleiben, das Gruppeninventar wird gelöscht.
- Inventar (Gruppe):
  - Feld "Item suchen oder freier Text" mit Vorschlägen aus dem Item-Katalog, Menge, "Hinzufügen".
  - "Katalog …": öffnet den Item-Dialog des Shops (Filter, mehrere Items, Menge je Item). Gleiche Katalog-Items addieren sich.
  - Je Eintrag: "−" und "+" für die Menge (0 entfernt), "geben …" an ein Mitglied, "✕" entfernt.
  - Beute verteilen: Einen Eintrag auf eine Spielerkarte oder eine Mitglieder-Marke ziehen. Während des Ziehens zeigen alle Ziele einen gestrichelten Rahmen.
  - Stapel teilen: Bei einer Menge über 1 fragt ein Dialog nach der Anzahl (Standard: ganzer Stapel). Das gilt für Ziehen und für "geben …". Hat das Ziel dasselbe Katalog-Item, addiert sich die Menge. Freitext-Einträge bleiben eigene Stapel.

### Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/PlayersPage.jsx` | UI | Seite, Raster mit Import, Karten und Partys |
| `ui/CharacterImportPanel.jsx` | UI | Drei Wege: Link, PDF, von Hand (öffnet `CharacterSheetDialog`) |
| `ui/CharacterCard.jsx` | UI | Karte eines Charakters mit Trefferpunkt-Steuerung |
| `ui/HitPointBar.jsx` | UI | Trefferpunkt-Balken |
| `ui/PartyPanel.jsx` | UI | Partys anlegen, umbenennen, aktualisieren, auflösen |
| `ui/PurseEditor.jsx` | UI | Münzen in der Währung der aktiven Welt bearbeiten (`useCurrency`) |
| `ui/InventoryPanel.jsx` | UI | Inventar eines Charakters oder einer Party, Katalog-Dialog aus dem Item-Slice |
| `ui/InventoryDragProvider.jsx`, `ui/inventoryDragContext.js`, `ui/useInventoryDrag.js` | UI | Ziehen von Einträgen auf Spielerkarten und Mitglieder (nur auf `/players`) |
| `ui/useGiveRequest.jsx`, `ui/GiveQuantityDialog.jsx` | UI | Fragt beim Weitergeben eines Stapels nach der Menge |
| `usecase/inventoryTransfer.js` | Use Case | Regeln für die Menge beim Weitergeben (rein) |
| `usecase/usePlayerCharacters.js` | Use Case | Liste, Import, angelegter Charakter (`added`), Aktualisieren, Trefferpunkte, Entfernen, Spielername |
| `usecase/useParties.js` | Use Case | Partys und Zuordnung |
| `usecase/useInventory.js` | Use Case | Inventar und Item-Katalog |
| `usecase/hitPoints.js` | Use Case | Trefferpunkt-Regeln (rein) |
| `usecase/purse.js` | Use Case | Münzen der Weltwährung (D&D oder eigene Einheiten in `purse.custom`), Gesamtwert (rein) |
| `adapter/playerCharacterView.js` | Adapter | Texte für Aktionen, Schadensarten, Boni, Bewegung |
| `framework/api/playerCharacterGateway.js` | Framework | `/api/player-characters` |
| `framework/api/partyGateway.js` | Framework | `/api/parties`, `/api/inventory-items`, Party und Geldbörse eines Charakters |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/player-characters` | Alle Charaktere des Benutzers |
| POST | `/api/player-characters` | Charakter von Hand anlegen (`CharacterSheetRequest`, Quelle MANUAL) |
| POST | `/api/player-characters/imports/pdf` | Import aus PDF (Multipart-Feld `file`, höchstens 10 MB) |
| POST | `/api/player-characters/imports/dndbeyond` | Import über Link. 502, wenn D&D Beyond nicht antwortet |
| POST | `/api/player-characters/{id}/refresh` | Erneut laden über den gespeicherten Link |
| PUT | `/api/player-characters/{id}/hit-points` | Aktuelle und temporäre Trefferpunkte |
| PATCH | `/api/player-characters/{id}/player-name` | Spielername |
| PUT | `/api/player-characters/{id}/party` | Party zuordnen oder entfernen |
| DELETE | `/api/player-characters/{id}` | Charakter entfernen |
| GET, POST | `/api/parties` | Partys lesen und anlegen |
| PUT, DELETE | `/api/parties/{id}` | Umbenennen, auflösen |
| PUT | `/api/parties/{id}/purse` | Gruppenkasse |
| PUT | `/api/parties/active` | Aktive Party setzen, Body `{ partyId }` (null = keine) |
| POST | `/api/parties/{id}/refresh` | Alle Mitglieder neu laden |
| GET | `/api/inventory-items?partyId=` | Gruppeninventar |
| POST | `/api/inventory-items` | Eintrag hinzufügen (gleiches Katalog-Item: Menge wird addiert) |
| PUT | `/api/inventory-items/{id}/quantity`, `/api/inventory-items/{id}/holder` | Menge ändern, weitergeben |
| DELETE | `/api/inventory-items/{id}` | Eintrag entfernen |
| GET | `/api/items` | Item-Katalog (Slice `item`) |

Backend-Slice: `slices/player`. Controller: `PlayerCharacterController`, `PartyController`, `InventoryController`. Interactors: `PlayerCharacterImportInteractor` (Import und Aktualisieren), `PlayerCharacterInteractor`, `PartyInteractor`, `InventoryInteractor`. Ports: `CharacterSheetPdfReader` (Adapter PDFBox), `DndBeyondCharacterSource` (HTTP). Parser: `PdfSheetFieldParser`, `DndBeyondJsonParser`. `LookupNameResolver` und `CharacterNameAliases` bilden englische Namen auf die Nachschlagetabellen ab.

### Daten

- V8: `player_character`, `player_character_action` (je mit `owner_id`), `race.race_ID` mit `AUTO_INCREMENT` (Import legt neue Völker an).
- V12: `party` (Name je Benutzer eindeutig, Gruppenkasse), `player_character.party_id`, Geldbörse je Charakter, `player_name_custom`, `inventory_item` (gehört genau einem Charakter oder einer Party).
- V18: `party.note_id`, `player_character.note_id`, `player_character.backstory_note_id` (Notizen der World-Ansicht).
- V23: `party.active` (aktive Party, höchstens eine je Benutzer; die Regel hält `PartyInteractor.activate`).
- V94: `player_character.custom_coins`, `party.custom_coins` (JSON `{ Kürzel: Anzahl }`, Münzen der eigenen Währung; die D&D-Münzen bleiben in ihren Spalten).
- V96: `player_character.rule_system` (NULL = D&D 5e), `player_character.sheet_fields` (JSON, freier Bogen); `player_character_action.description`, `custom`, `rule_ref`.
- Nachschlagetabellen von NPCs (Volk, Klasse, Subklasse, Geschlecht, Hintergrund) sind gemeinsam.

### Tests

- Backend Unit-Tests: `PlayerCharacterImportInteractorTest` (4), `PlayerCharacterSheetInteractorTest` (6), `PlayerCharacterActionsTest` (2), `PurseTest` (4), `PartyAndInventoryTest` (7), `DndBeyondJsonParserTest` (2), `PdfSheetFieldParserTest` (5), `PdfBoxCharacterSheetReaderTest` (3), `DndBeyondLinkTest` (3); Slice `rules`: `RuleAbilitySearchTest` (3).
- Integrationstest: `backend/database/migration-test/run-player-test.sh <pdf> [link]` (nach `run-migration-test.sh`).
- Frontend (`npm test`): `purse.test.js`, `sheetFormula.test.js`, `characterSheetForm.test.js`.

### Offene Punkte

- Lange englische Texte des Bogens (Merkmale, Zauber, Persönlichkeit) speichert der Import nicht, nur Namen und Zahlen. Die Detailseite sucht zu jedem Namen den deutschen Regeltext im SRD 5.2.1.
- Namen ausserhalb des SRD 5.2.1 bleiben englisch (zum Beispiel Song of Rest, Blade Ward, Grappling Pin, Magical Inspiration). Die Auswahl der Unterklasse (zum Beispiel "Bard College") erscheint als Merkmal.
- Beschreibungen, die vor der Übersetzung an einem englischen Namen hingen, findet der erste Import danach nicht mehr (der Name ist jetzt deutsch).
- Die Backstory eines Charakters (V18) zeigt die Detailseite nicht, nur die World-Ansicht. Die Notiz zeigt sie seit Schritt 241.
- Vorlagen des freien Bogens: nur Felder, deren Namen sicher sind (DSA 5 Eigenschaften, Vampire V5 Attribute auf Englisch). Weitere Vorlagen nach Rückmeldung der Spieler.
- Die Party-Zuordnung über das Auswahlfeld lädt die Partyliste neu, die Spielerliste ebenfalls (`onMembersChanged`).
- `usePlayerCharacters` liefert `savePurse`, die Übersicht nutzt es nicht. Die Geldbörse eines Charakters ändert der Benutzer nur auf der Detailseite.

## Charakter-Detailseite (`/players/:characterId`)

### Zweck

Die Detailseite zeigt einen Spielercharakter im Aufbau der NPC-Seite. Der Spielleiter sieht Kampfwerte, Attributwerte, Angriffe und Fähigkeiten mit Regeltext, den freien Bogen und die Quelle. Er pflegt hier den Bogen, die Fähigkeiten, die Notizen, die Geldbörse und das Inventar des Charakters. Für ein anderes Regelwerk als D&D 5e zeigt die Seite statt der D&D-Werte den freien Bogen und die Notizen.

### User Stories

| ID | User Story | Status |
|---|---|---|
| PLAYER-9 | Als Spielleiter möchte ich alle Kampfwerte eines Charakters auf einer Seite sehen, damit ich Regelfragen schnell beantworte. | umgesetzt |
| PLAYER-10 | Als Spielleiter möchte ich die Attributwerte mit Modifikator sehen, damit ich Proben richtig bewerte. | umgesetzt |
| PLAYER-11 | Als Spielleiter möchte ich die Geldbörse des Charakters ändern, damit Einkäufe und Belohnungen stimmen. | umgesetzt |
| PLAYER-12 | Als Spielleiter möchte ich das Inventar des Charakters pflegen und Gegenstände an die Gruppe geben, damit ich Beute verteile. | umgesetzt |
| PLAYER-13 | Als Spielleiter möchte ich die Quelle und den Stand des Imports sehen, damit ich weiss, ob die Daten aktuell sind. | umgesetzt |
| PLAYER-14 | Als Spielleiter möchte ich die Trefferpunkte auch auf der Detailseite ändern, damit ich die Seite nicht wechseln muss. | offen |
| PLAYER-20 | Als Spielleiter möchte ich zu jedem Fähigkeitsnamen die Beschreibung sehen, damit ich Klassen, die ich nicht kenne, verstehe. | umgesetzt (Feedback 2026-12-24) |
| PLAYER-21 | Als Spielleiter möchte ich Zauber, Klassenmerkmale und Talente aus den Regeln nachschlagen und dem Charakter hinzufügen, damit die Übersicht vollständig ist. | umgesetzt |
| PLAYER-22 | Als Spielleiter möchte ich eigene Fähigkeiten mit freiem Text anlegen, damit auch andere Regelwerke Platz haben. | umgesetzt |
| PLAYER-23 | Als Spielleiter möchte ich einen freien Bogen mit Feldern und Formeln führen, damit ich jedes Regelwerk abbilde. | umgesetzt |
| PLAYER-24 | Als Spielleiter möchte ich Notizen zum Charakter auf der Detailseite schreiben, damit ich Ziele und Geheimnisse festhalte. | umgesetzt |

### Bedienung

- Identität (oben links): Name, Spieler, Volk, Geschlecht, Alter, Hintergrund.
- Kampfwerte (oben Mitte): Trefferpunkt-Balken, RK, Initiative, Übungsbonus, passive Wahrnehmung, Bewegung. Nur Anzeige.
- Bild (oben rechts): Avatar oder Platzhalter. Doppelklick öffnet das Bild gross.
- Attributwerte (Mitte links): Raster aus dem Slice `npc` (`NpcStatsGrid`).
- Angriffe und Fähigkeiten (Mitte): nach Art gruppiert (Angriffe, Aktionen, Bonusaktionen, Reaktionen, Zauber, Merkmale und Talente, Weitere).
  - Der Import von D&D Beyond (Link oder PDF) liest Angriffe, Aktionen, Zauber (`classSpells`, `spells`), Klassen- und Unterklassenmerkmale bis zur Stufe des Charakters, Volksmerkmale und Talente. Einträge zum Aufbau (Hit Points, Proficiencies, Equipment, Ability Score Improvement, Languages …) fehlen absichtlich.
  - Der Import übersetzt die englischen Namen: gleicher englischer Name im SRD 5.2.1 (Zauber nur mit Zaubern, sonst Klassenmerkmale und Talente) oder im offiziellen Itemkatalog (Waffen) ergibt den deutschen Namen und den Verweis `ruleRef` auf den Regeltext. Mehrere Treffer mit demselben deutschen Namen (zum Beispiel "Zauberwirken" jeder Klasse) ergeben den Namen ohne Verweis.
  - Jeder Name steht einmal auf dem Bogen (Gross/klein und Leerzeichen egal). Eine eigene Fähigkeit mit dem Namen einer importierten weicht dieser; ihre Beschreibung geht auf die importierte über. "Fähigkeit hinzufügen" mit einem vorhandenen Namen meldet „steht schon auf dem Bogen“.
  - Klick auf einen Namen klappt die Beschreibung auf: eigene Beschreibung, sonst der Regeltext aus dem SRD 5.2.1 (Suche über den deutschen oder englischen Namen; mit `ruleRef` nur dieser Eintrag).
  - "Eigene Beschreibung" / "Beschreibung bearbeiten": Markdown; leer = wieder der Regeltext. Ein Import behält die Beschreibung (gleicher Name).
  - "Fähigkeit hinzufügen": Dialog mit "Aus den Regeln" (Suche ab 2 Zeichen, Text aufklappbar, "Hinzufügen") und "Eigene" (Name, Art, bei Angriffen Bonus und Schaden, Beschreibung). Hinzugefügte Fähigkeiten tragen "(eigene)", bleiben beim Import und lassen sich entfernen.
- Quelle (rechts): "PDF-Import", "D&D Beyond" oder "Von Hand angelegt", Link "Charakterseite öffnen", Zeitpunkt. "Bogen bearbeiten" öffnet den Bogen-Dialog.
- Bogen-Dialog: Name, Spieler, Regelwerk (leer = D&D 5e, Vorschläge), Stufe, Alter, bei "von Hand" ein Bild-Link. D&D-Werte (Volk, Klasse, Attribute, Kampfwerte) nur für D&D 5e oder ein 5e-Regelwerk. Freie Felder: Abschnitt, Name, Wert oder Formel (`= abrunden((Mut - 10) / 2)`; Rechenzeichen + − * / ( ), Funktionen abrunden, aufrunden, runden, min, max; Namen mit Leerzeichen in `[ ]`). Das Ergebnis oder der Fehler steht neben der Formel. "Vorlage einfügen": Blanko, DSA 5, Vampire V5. Bei D&D-Beyond-Charakteren überschreibt ein Update die D&D-Werte wieder.
- Charakterbogen: freie Felder mit berechneten Formeln, nach Abschnitt.
- Notizen: Textfeld, "Speichern". Dieselbe Notiz wie in der World-Ansicht.
- Geldbörse (rechts): Münzen der Weltwährung mit Gesamtwert (D&D oder eigene Einheiten). "Speichern" ist nur nach einer Änderung aktiv.
- Inventar (unten): wie das Gruppeninventar. "geben …" bietet das Gruppeninventar der Party an, wenn der Charakter in einer Party ist.
- Das Raster ist statisch. Wechselt das Regelwerk zwischen D&D und einem anderen, baut die Seite das Raster neu auf (GridStack platziert die Felder nur einmal).

### Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/PlayerCharacterDetailPage.jsx` | UI | Seite; `CharacterGrid` je Modus (D&D oder freier Bogen) |
| `ui/AbilitiesPanel.jsx`, `ui/AbilityPickerDialog.jsx` | UI | Fähigkeiten mit Regeltext, hinzufügen aus den Regeln oder eigene |
| `ui/CharacterSheetDialog.jsx`, `ui/SheetFieldsEditor.jsx`, `ui/SheetPanel.jsx` | UI | Bogen anlegen und bearbeiten, freie Felder, Anzeige |
| `ui/CharacterNotesPanel.jsx` | UI | Notiz des Charakters (`saveEntityNote('player')`) |
| `usecase/sheetFormula.js` | Use Case | Formeln des freien Bogens: eigener Parser, Kreise und Fehler je Feld (rein) |
| `usecase/characterSheetForm.js` | Use Case | Formular, Request, Vorlagen, `usesDndValues` (rein) |
| `usecase/useRuleLookup.js` | Use Case | Regeltext je Name (Cache für den Besuch), Suche mit Verzögerung |
| `ui/HitPointBar.jsx`, `ui/PurseEditor.jsx`, `ui/InventoryPanel.jsx` | UI | Gemeinsam mit der Übersicht |
| `usecase/usePlayerCharacter.js` | Use Case | Einen Charakter laden, Geldbörse speichern, Fähigkeiten hinzufügen, beschreiben, entfernen |
| `usecase/useInventory.js` | Use Case | Inventar des Charakters |
| `adapter/playerCharacterView.js` | Adapter | `toNpcLikeView` für `NpcStatsGrid`, Texte |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/player-characters/{id}` | Einen Charakter laden |
| PUT | `/api/player-characters/{id}/purse` | Geldbörse speichern (`custom` = Münzen der eigenen Währung) |
| PUT | `/api/player-characters/{id}/sheet` | Bogen ändern (`CharacterSheetRequest`) |
| POST | `/api/player-characters/{id}/abilities` | Eigene Fähigkeit oder Fähigkeit aus den Regeln (`ruleRef`) |
| PUT, DELETE | `/api/player-characters/{id}/abilities/{abilityId}` | Beschreibung ändern (eigene: alles), entfernen |
| GET | `/api/rules/abilities?q=&exact=` | Zauber, Klassenmerkmale, Talente nach Namen (Slice `rules`) |
| PUT | `/api/world/player/{id}/note` | Notiz speichern |
| GET | `/api/inventory-items?playerCharacterId=` | Inventar des Charakters |
| POST | `/api/inventory-items` | Eintrag hinzufügen |
| PUT | `/api/inventory-items/{id}/quantity`, `/api/inventory-items/{id}/holder` | Menge ändern, an die Party geben |
| DELETE | `/api/inventory-items/{id}` | Eintrag entfernen |
| GET | `/api/items` | Item-Katalog |

Backend-Slice: `slices/player`. Interactors: `PlayerCharacterInteractor`, `InventoryInteractor`.

### Daten

- `player_character` (V8, Geldbörse aus V12), `player_character_action` (V8), `inventory_item` (V12).

### Tests

- Backend: `PartyAndInventoryTest` (unter anderem Geldbörse ohne negative Münzen, gleiches Katalog-Item addiert sich).
- Frontend: keine.

### Offene Punkte

- Trefferpunkte, Spielername und Party kann der Benutzer hier nicht ändern, nur auf `/players`.
- Ein Fehler beim Speichern der Geldbörse setzt nur den Fehlertext. Die Seite zeigt den Fehlertext nur, solange kein Charakter geladen ist. Ein Speicherfehler bleibt also unsichtbar.
- Ein unbekannter Charakter zeigt den Fehlertext im Identitätsbereich. Eine eigene Fehlerseite gibt es nicht.
