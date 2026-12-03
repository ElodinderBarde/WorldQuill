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

### Bedienung

- Filter (über den Karten, erst ab einem Charakter): Suchfeld für Charakter- oder Spielername, Party (alle, ohne Party, eine Party), Klasse, „Nur aktive Party“ (gesperrt ohne aktive Party). „x von y“ zeigt die Treffer. Der Filter bleibt nach dem Neuladen (`players.filter`); „Filter löschen“ setzt ihn zurück.
- Import (oben):
  - Feld für den D&D-Beyond-Link und Schaltfläche "Von D&D Beyond laden". Der Link funktioniert nur für öffentliche Charaktere.
  - Schaltfläche "PDF importieren" öffnet die Dateiauswahl (nur PDF).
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
  - "Kasse und Inventar": öffnet Gruppenkasse (fünf Münzarten, "Speichern") und Gruppeninventar.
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
| `ui/CharacterImportPanel.jsx` | UI | Import über Link oder PDF |
| `ui/CharacterCard.jsx` | UI | Karte eines Charakters mit Trefferpunkt-Steuerung |
| `ui/HitPointBar.jsx` | UI | Trefferpunkt-Balken |
| `ui/PartyPanel.jsx` | UI | Partys anlegen, umbenennen, aktualisieren, auflösen |
| `ui/PurseEditor.jsx` | UI | Münzen bearbeiten |
| `ui/InventoryPanel.jsx` | UI | Inventar eines Charakters oder einer Party, Katalog-Dialog aus dem Item-Slice |
| `ui/InventoryDragProvider.jsx`, `ui/inventoryDragContext.js`, `ui/useInventoryDrag.js` | UI | Ziehen von Einträgen auf Spielerkarten und Mitglieder (nur auf `/players`) |
| `ui/useGiveRequest.jsx`, `ui/GiveQuantityDialog.jsx` | UI | Fragt beim Weitergeben eines Stapels nach der Menge |
| `usecase/inventoryTransfer.js` | Use Case | Regeln für die Menge beim Weitergeben (rein) |
| `usecase/usePlayerCharacters.js` | Use Case | Liste, Import, Aktualisieren, Trefferpunkte, Entfernen, Spielername |
| `usecase/useParties.js` | Use Case | Partys und Zuordnung |
| `usecase/useInventory.js` | Use Case | Inventar und Item-Katalog |
| `usecase/hitPoints.js` | Use Case | Trefferpunkt-Regeln (rein) |
| `usecase/purse.js` | Use Case | Münzarten, Gesamtwert (rein) |
| `adapter/playerCharacterView.js` | Adapter | Texte für Aktionen, Schadensarten, Boni, Bewegung |
| `framework/api/playerCharacterGateway.js` | Framework | `/api/player-characters` |
| `framework/api/partyGateway.js` | Framework | `/api/parties`, `/api/inventory-items`, Party und Geldbörse eines Charakters |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/player-characters` | Alle Charaktere des Benutzers |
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
- Nachschlagetabellen von NPCs (Volk, Klasse, Subklasse, Geschlecht, Hintergrund) sind gemeinsam.

### Tests

- Backend Unit-Tests: `PlayerCharacterImportInteractorTest` (4), `PartyAndInventoryTest` (7), `DndBeyondJsonParserTest` (2), `PdfSheetFieldParserTest` (5), `PdfBoxCharacterSheetReaderTest` (3), `DndBeyondLinkTest` (3).
- Integrationstest: `backend/database/migration-test/run-player-test.sh <pdf> [link]` (nach `run-migration-test.sh`).
- Frontend: keine.

### Offene Punkte

- Lange englische Texte des Bogens (Merkmale, Zauber, Persönlichkeit) speichert der Import nicht, nur Namen und Zahlen.
- Notiz und Backstory eines Charakters (V18) zeigt diese Seite nicht. Sie erscheinen nur in der World-Ansicht.
- Die Party-Zuordnung über das Auswahlfeld lädt die Partyliste neu, die Spielerliste ebenfalls (`onMembersChanged`).
- `usePlayerCharacters` liefert `savePurse`, die Übersicht nutzt es nicht. Die Geldbörse eines Charakters ändert der Benutzer nur auf der Detailseite.

## Charakter-Detailseite (`/players/:characterId`)

### Zweck

Die Detailseite zeigt einen Spielercharakter im Aufbau der NPC-Seite. Der Spielleiter sieht Kampfwerte, Attributwerte, Angriffe und die Quelle des Imports. Er pflegt hier die Geldbörse und das Inventar des Charakters.

### User Stories

| ID | User Story | Status |
|---|---|---|
| PLAYER-9 | Als Spielleiter möchte ich alle Kampfwerte eines Charakters auf einer Seite sehen, damit ich Regelfragen schnell beantworte. | umgesetzt |
| PLAYER-10 | Als Spielleiter möchte ich die Attributwerte mit Modifikator sehen, damit ich Proben richtig bewerte. | umgesetzt |
| PLAYER-11 | Als Spielleiter möchte ich die Geldbörse des Charakters ändern, damit Einkäufe und Belohnungen stimmen. | umgesetzt |
| PLAYER-12 | Als Spielleiter möchte ich das Inventar des Charakters pflegen und Gegenstände an die Gruppe geben, damit ich Beute verteile. | umgesetzt |
| PLAYER-13 | Als Spielleiter möchte ich die Quelle und den Stand des Imports sehen, damit ich weiss, ob die Daten aktuell sind. | umgesetzt |
| PLAYER-14 | Als Spielleiter möchte ich die Trefferpunkte auch auf der Detailseite ändern, damit ich die Seite nicht wechseln muss. | offen |

### Bedienung

- Identität (oben links): Name, Spieler, Volk, Geschlecht, Alter, Hintergrund.
- Kampfwerte (oben Mitte): Trefferpunkt-Balken, RK, Initiative, Übungsbonus, passive Wahrnehmung, Bewegung. Nur Anzeige.
- Bild (oben rechts): Avatar oder Platzhalter. Doppelklick öffnet das Bild gross.
- Attributwerte (Mitte links): Raster aus dem Slice `npc` (`NpcStatsGrid`).
- Angriffe und Aktionen (Mitte): nach Art gruppiert.
- Quelle (rechts): "PDF-Import" oder "D&D Beyond", Link "Charakterseite öffnen", Zeitpunkt des Imports.
- Geldbörse (rechts): fünf Münzarten mit Gesamtwert. "Speichern" ist nur nach einer Änderung aktiv.
- Inventar (unten): wie das Gruppeninventar. "geben …" bietet das Gruppeninventar der Party an, wenn der Charakter in einer Party ist.
- Das Raster ist statisch. Tastenkürzel, Drag and Drop und Kontextmenüs gibt es nicht.

### Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/PlayerCharacterDetailPage.jsx` | UI | Seite mit Identität, Kampfwerten, Aktionen, Quelle, Geldbörse, Inventar |
| `ui/HitPointBar.jsx`, `ui/PurseEditor.jsx`, `ui/InventoryPanel.jsx` | UI | Gemeinsam mit der Übersicht |
| `usecase/usePlayerCharacter.js` | Use Case | Einen Charakter laden, Geldbörse speichern |
| `usecase/useInventory.js` | Use Case | Inventar des Charakters |
| `adapter/playerCharacterView.js` | Adapter | `toNpcLikeView` für `NpcStatsGrid`, Texte |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/player-characters/{id}` | Einen Charakter laden |
| PUT | `/api/player-characters/{id}/purse` | Geldbörse speichern |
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
