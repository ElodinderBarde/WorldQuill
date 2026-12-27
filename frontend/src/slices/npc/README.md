# NPC-Seiten (`/NpcBoard`, `/npc/:npcId`, `/npc/create`)

Der Slice `npc` enthält drei Seiten: die NPC-Übersicht, die NPC-Seite eines einzelnen NPC und das Formular für einen neuen NPC.
Verwandte Dokumente: [API](../../../../docs/API.md), [Datenbank](../../../../docs/DATENBANK.md), [Architektur](../../../../ARCHITEKTUR.md).

## NPC-Übersicht (`/NpcBoard`)

### Zweck

Die Übersicht zeigt alle NPCs des angemeldeten Benutzers als Liste. Der Spielleiter filtert die Liste und sieht zum gewählten NPC einen kurzen Steckbrief und die Notiz. Von hier öffnet er die NPC-Seite oder das Formular für einen neuen NPC.

### User Stories

| ID | User Story | Status |
|---|---|---|
| NPC-1 | Als Spielleiter möchte ich alle meine NPCs in einer Liste sehen, damit ich schnell einen NPC finde. | umgesetzt |
| NPC-2 | Als Spielleiter möchte ich nach Name, Volk, Klasse, Subklasse, Clan, Clan-Position, Shop, Bild, Symbol und Stadt filtern, damit ich nur passende NPCs sehe. | umgesetzt |
| NPC-3 | Als Spielleiter möchte ich, dass die Liste beim Scrollen weitere Seiten lädt, damit auch viele NPCs schnell erscheinen. | umgesetzt |
| NPC-4 | Als Spielleiter möchte ich zum gewählten NPC einen Steckbrief sehen, damit ich ihn im Spiel ohne Seitenwechsel darstellen kann. | umgesetzt |
| NPC-5 | Als Spielleiter möchte ich die Notiz des gewählten NPC direkt in der Übersicht ändern, damit ich Ereignisse sofort festhalte. | umgesetzt |
| NPC-6 | Als Spielleiter möchte ich mit einem Doppelklick die NPC-Seite öffnen, damit ich alle Werte bearbeiten kann. | umgesetzt |

### Bedienung

- Filterleiste (oben):
  - Textfeld "Vor- oder Nachname". Die Eingabe wirkt verzögert (Debounce), nicht nach jeder Taste.
  - Auswahlfelder: Volk, Klasse (mit Eintrag "Keine Klasse"), Subklasse, Clan, Clan-Position, "Zugeornet?" (hat einen Shop), "Bild?", Symbol (a bis j), Stadt.
  - Das Feld Subklasse erscheint nur, wenn eine Klasse gewählt ist und die Klasse Subklassen hat. Das Feld Clan-Position erscheint nur, wenn ein Clan gewählt ist.
  - Schaltfläche "NPC erstellen" öffnet `/npc/create`.
- NPC-Liste (links):
  - Spalten: Vorname, Nachname, Volk, Alter, Klasse / Subklasse, Level, Clan, Clan-Position, Standort, Bild (vorhanden ja/nein), Symbol.
  - Die Überschrift zeigt "geladen von gesamt". Beim Scrollen an das Listenende lädt die Seite die nächsten 50 NPCs.
  - Klick wählt einen NPC. Doppelklick öffnet die NPC-Seite `/npc/:npcId`.
- Steckbrief (rechts): Name, Geschlecht, Alter, Volk, Klasse, Hintergrund, Persönlichkeit, Clan, Shop-Beziehung und Optik. Der Bartstil erscheint nur bei männlichen NPCs.
- Notiz (rechts): Textfeld mit Schaltfläche "Speichern". Eine Meldung (Browser-`alert`) bestätigt das Speichern oder meldet einen Fehler.
- Das Raster (GridStack) ist statisch. Der Benutzer kann die Bereiche nicht verschieben und nicht in der Grösse ändern.

### Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/board/NpcBoardPage.jsx` | UI | Seite, Raster mit Filter, Liste, Steckbrief und Notiz |
| `ui/board/NpcFilterPanel.jsx` | UI | Feldkonfiguration für `core/ui/filter/FilterPanel` |
| `ui/board/NpcList.jsx` | UI | Spalten der Liste, nutzt `core/ui/list/EntityList` |
| `ui/board/NpcDetail.jsx` | UI | Kurzer Steckbrief |
| `ui/NpcNotes.jsx` | UI | Notiz mit `core/ui/notes/NotesEditor` |
| `usecase/useNpcBoard.js` | Use Case | Filterzustand, Seitenweises Laden (`usePagedResource`), Auswahl |
| `usecase/useNpcFilterOptions.js` | Use Case | Werte der Auswahlfelder, Subklassen je Klasse |
| `usecase/npcFilterRules.js` | Use Case | Leere Filter, Umwandlung der Filterwerte |
| `usecase/useNpcNotes.js` | Use Case | Notiz laden und speichern |
| `usecase/useNpcNavigation.js` | Use Case | Navigation zur NPC-Seite und zum Formular |
| `adapter/npcViewConverter.js` | Adapter | Geschlecht als Text, Bartstil-Regel, Bildpfad |
| `framework/api/npcGateway.js` | Framework | HTTP-Aufrufe unter `/api/npcs` |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/npcs?search=&race=&npcClass=&subclass=&clan=&clanPosition=&hasShop=&hasPicture=&symbol=&locationId=&page=&size=` | Eine Seite der gefilterten NPC-Liste |
| GET | `/api/npcs/races/names` | Namen der Völker für den Filter |
| GET | `/api/npcs/classes/names` | Namen der Klassen |
| GET | `/api/npcs/subclasses/names?npcClass=` | Subklassen einer Klasse |
| GET | `/api/npcs/clan-positions/names` | Clan-Positionen |
| GET | `/api/clans/names` | Clan-Namen (Gateway des Slices `clan`) |
| GET | `/api/locations/cities` | Städte (Gateway des Slices `world`) |
| PUT | `/api/npcs/{id}/notes` | Notiz des NPC speichern |

Backend-Slice: `slices/npc`. Controller: `NpcController`. Interactors: `NpcQueryInteractor` (Liste mit Filter über `NpcSpecifications`, Paging), `NpcWriteInteractor` (Notiz).

### Daten

- Tabelle `npc` mit Verweisen auf die gemeinsamen Nachschlagetabellen `npc_*` (zum Beispiel `npc_accent`, `npc_clothing_quality`) und auf `npc_stats`.
- Arbeitsplatz: `shop_relations`. Clan: `npc_clan`. Notiz: `worldnotes_note` über `npc.note_id` (V4).
- Mandant: `npc.owner_id` (V5). Vor- und Nachname sind je Besitzer eindeutig (`uq_npc_owner_name`).
- Aufenthaltsort: `npc.location_id` (V21). Der Filter "Stadt" findet NPCs mit diesem Aufenthaltsort oder mit einem Shop an diesem Ort.

### Tests

- Backend: `NpcQueryInteractorTest` (ein Test: Stats einer Seite mit einem Aufruf laden).
- `backend/database/migration-test/run-migration-test.sh` ruft jeden GET-Endpunkt ohne Pfadvariable auf, also auch `GET /api/npcs`.
- Frontend: keine.

### Offene Punkte

- Die Seite zeigt die feste Überschrift "NPC Page".
- Steckbrief und Notiz haben im Raster dieselbe Startzeile (`y="6"`). GridStack schiebt einen Bereich nach unten. Die Absicht ist unklar.
- Der Filter "Symbol" bietet nur a bis j an. Das Backend kennt mehr Symbole (`/api/symbols`, Flaggen a bis z).
- Tippfehler in der Oberfläche: "Zugeornet?".
- Die Notiz meldet Erfolg und Fehler mit `alert`.

## NPC-Seite (`/npc/:npcId`)

### Zweck

Die NPC-Seite zeigt alle Werte eines NPC und erlaubt das Ändern jedes Werts einzeln. Jede Änderung speichert sofort. Der Spielleiter pflegt hier Identität, Persönlichkeit, Optik, Kampfwerte, Ort, Arbeitsplatz und Notiz.

### User Stories

| ID | User Story | Status |
|---|---|---|
| NPC-7 | Als Spielleiter möchte ich jeden Wert eines NPC einzeln ändern, damit ich nicht das ganze Formular neu ausfüllen muss. | umgesetzt |
| NPC-8 | Als Spielleiter möchte ich bei Freitextfeldern bestehende Einträge als Vorschlag sehen und neue Texte eingeben, damit die Nachschlagetabellen wachsen. | umgesetzt |
| NPC-9 | Als Spielleiter möchte ich Alter, Symbol, Clan und Clan-Position ändern, damit der NPC richtig in der Welt steht. | umgesetzt |
| NPC-10 | Als Spielleiter möchte ich Aufenthaltsort und Arbeitsplatz (Shop mit Rolle) festlegen, damit ich weiss, wo der NPC zu finden ist. | umgesetzt |
| NPC-11 | Als Spielleiter möchte ich die sechs Attributwerte ändern, damit der NPC im Kampf passende Werte hat. | umgesetzt |
| NPC-12 | Als Spielleiter möchte ich das Bild des NPC vergrössert sehen, damit ich es den Spielern zeigen kann. | umgesetzt |
| NPC-13 | Als Spielleiter möchte ich ein Bild für den NPC hochladen, damit jeder NPC ein eigenes Bild hat. | offen |
| NPC-21 | Als Spielleiter möchte ich den Stammbaum des NPC sehen und per Klick zu einem Verwandten wechseln, damit ich Familien im Spiel nutzen kann. | umgesetzt |
| NPC-22 | Als Spielleiter möchte ich für Morgen, Mittag, Abend und Nacht festlegen, wo der NPC ist, damit ich weiss, wo die Spieler ihn zur aktuellen Tageszeit finden. | umgesetzt |
| NPC-23 | Als Spielleiter möchte ich einen Wohnort des NPC getrennt vom Aufenthaltsort führen, optional mit einem Marker auf der Karte, damit ich weiss, wo er wohnt. | umgesetzt |

### Bedienung

- Identität (oben links): Vorname, Nachname, Geschlecht, Rasse. Darunter Alter, Symbol, Clan und Position mit der Schaltfläche "Alter, Symbol, Clan ändern" (Formular mit Speichern und Abbrechen).
- Persönlichkeit (oben Mitte): Persönlichkeit, Mag, Abneigungen, Ideale, Schwächen, Gesprächsstil, Betonung, Hintergrund, Weitere Beschreibung.
- Bild (oben rechts): Doppelklick öffnet das Bild gross. Ein Klick schliesst die grosse Ansicht. Ohne Bild erscheint ein Platzhalter.
- Ort und Arbeitsplatz (Mitte links): Schaltfläche "Ändern" öffnet das Formular.
  - Aufenthaltsort wählen.
  - Shop wählen. Das Kontrollkästchen "nur Shops am Aufenthaltsort" schränkt die Liste ein.
  - Rolle im Shop: "keine Rolle", "Mitarbeiter" oder "Kunde", danach die Position. Eigene Positionen tragen den Zusatz "(eigene)"; "+ eigene Position" legt eine an und wählt sie (Slice `shop`, `ui/OwnPositionQuickAdd.jsx`). Eine eigene Position eines anderen Benutzers lehnt das Backend ab (403).
  - Ein Link "Zum Shop ..." öffnet `/shops/{shopId}`.
- Wohnort (unter Ort und Arbeitsplatz): "Wohnort ändern" öffnet Ort und Marker. Die Marker-Liste zeigt die Marker der Karte des gewählten Orts. Ein neuer Ort setzt den Marker zurück. "— ohne Wohnort —" entfernt beides.
- Tagesablauf (unten links): je Tageszeit ein Ort, "Wo genau", die Art (Arbeit, Gast, Umherziehend, Zuhause; Spalte `activity`, V51) und eine Position. Der Ort filtert die Auswahl "Wo genau": die Shops des Ortes und die Markierungen seiner Karte (zum Beispiel Kirche oder Zuhause). Ohne Ort zeigt sie alle Shops der Welt. Ein Shop oder eine Markierung setzt den Ort selbst. Eine Markierung, die einen Shop zeigt, erscheint nur als Shop. Auswahlen speichern sofort, die Position (Freitext bis 100 Zeichen) beim Verlassen des Felds oder mit Enter. Alles leer löscht den Eintrag. Ein gelöschter Shop oder eine gelöschte Markierung lässt den Ort stehen. Die aktuelle Tageszeit der Welt des NPCs ist mit "(jetzt)" markiert.
- Kampfwerte (Mitte): Klasse, Subklasse, Stufe, Rüstungsklasse als Einzelwerte. Die Schaltfläche "Attributwerte ändern" öffnet ein Formular für die sechs Werte (1 bis 30, mit Prüfung).
- Optik (Mitte rechts): Kleidungsqualität, Oberteil, Beinkleid, Schmuck, Haarstil, Haarfarbe, Bartstil (nur bei männlichen NPCs).
- Stammbaum (über den Notizen): Verwandte aus `GET /api/family-trees/{npcId}` mit Alter. Das Diagramm kommt aus dem Slice `generator` (`FamilyTreeDiagram`). Ein Klick auf einen Verwandten öffnet dessen NPC-Seite. Ohne Verwandte erscheint ein Hinweis auf den Generator.
- Verwandtschaft bearbeiten (im Stammbaum, aufklappbar): einen bestehenden NPC suchen, die Rolle wählen ("Lia ist Geschwister von diesem NPC") und hinzufügen; Einträge entfernen. `POST /api/family-trees/{npcId}/relatives` speichert beide Richtungen. Ein Paar hat eine Verwandtschaft: eine neue Rolle ersetzt die alte. `DELETE /api/family-trees/{npcId}/relatives/{relativeId}` entfernt beide Richtungen.
- NPC erstellen, Abschnitt "Verwandtschaft": die Einträge bleiben im Formular (`relativeDraft.js`), bis der NPC gespeichert ist. `POST /api/npcs` antwortet mit dem neuen NPC; danach verknüpft die Seite die Verwandten.
- Gemeinsame Bausteine: `ui/relatives/RelativeForm.jsx` (Suche über `useNpcSearch`, Rolle aus `RELATION_OPTIONS`) und `ui/relatives/RelativeList.jsx`.
- Einzelwert ändern: Klick auf den Wert oder auf ✎ öffnet das Feld.
  - Freitextfeld mit Vorschlagsliste (`datalist`). Ein neuer Text legt einen neuen Eintrag in der Nachschlagetabelle an. Leerer Text entfernt den Wert.
  - Feste Liste als Auswahlfeld mit "— keine Angabe —".
  - Pflichtfelder (Vorname, Nachname, Geschlecht, Rasse, Stufe) kann der Benutzer nicht leeren.
  - Tastatur: Enter speichert, Escape bricht ab.
- Notiz (unten): Textfeld mit "Speichern".
- Fehler des Backends (zum Beispiel ein Name, den ein anderer NPC hat) erscheinen als Hinweis oben auf der Seite.

### Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/detail/NpcDetailPage.jsx` | UI | Seite, Raster mit Karten |
| `ui/detail/EditableField.jsx` | UI | Ein Wert mit Anzeige und Bearbeitung |
| `ui/detail/NpcBasicsForm.jsx` | UI | Alter, Symbol, Clan, Clan-Position |
| `ui/detail/NpcPlaceForm.jsx` | UI | Aufenthaltsort und Arbeitsplatz |
| `ui/detail/NpcHomeForm.jsx` | UI | Wohnort mit optionalem Marker der Wohnort-Karte |
| `ui/detail/NpcDayRoutine.jsx`, `usecase/useNpcDayRoutine.js`, `adapter/npcDayRoutineView.js` | UI, Use Case, Adapter | Tagesablauf (Ort, Shop oder Markierung, Position je Tageszeit; Auswahl "Wo genau") |
| `usecase/usePlaceMarkers.js` | Use Case | Markierungen der Karte eines Ortes (Tagesablauf, Wohnort) |
| `ui/detail/NpcStatsEditor.jsx` | UI | Kampfwerte und Attributwerte |
| `ui/detail/NpcStatsGrid.jsx` | UI | Anzeige der Attributwerte mit Modifikator (auch von `players` verwendet) |
| `ui/detail/NpcPicture.jsx` | UI | Bild mit Zoom (`core/ui/image/ImageWithZoom`) |
| `usecase/useNpcEditor.js` | Use Case | NPC laden, Einzelwerte speichern, Vorschläge laden, Fehlerstatus |
| `usecase/useNpcEditLookups.js` | Use Case | Feste Listen (Völker, Stufen, Clans, Orte, Shops, Rollen) |
| `usecase/resolveOrCreateId.js` | Use Case | Text auf Id abbilden oder neuen Eintrag anlegen |
| `usecase/abilityModifier.js` | Use Case | Modifikator aus Attributwert |
| `adapter/npcEditFields.js` | Adapter | Feldkonfiguration, Gruppen, Formularwerte, Request-Körper |
| `adapter/presetFieldConfig.js` | Adapter | Konfiguration der Vorlagenfelder (Ressource, Id-Schlüssel) |
| `framework/api/npcGateway.js` | Framework | `/api/npcs/{id}/...` |
| `framework/api/npcLookupGateway.js` | Framework | Nachschlagetabellen (`/api/races`, `/api/levels`, ...) |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/npcs/{id}` | NPC laden (`NpcReadDTO` mit `attributeIds`) |
| PUT | `/api/npcs/{id}/attributes/{attribute}` | Einen Nachschlagewert setzen oder leeren |
| PUT | `/api/npcs/{id}/basics` | Alter, Symbol, Clan, Clan-Position |
| PUT | `/api/npcs/{id}/stats` | Sechs Attributwerte |
| PUT | `/api/npcs/{id}/place` | Aufenthaltsort und Arbeitsplatz |
| PUT | `/api/npcs/{id}/notes` | Notiz |
| GET | `/api/subclasses/by-class/{classId}` | Subklassen der Klasse des NPC |
| GET, POST | `/api/{resource}` | Vorschläge laden und neue Einträge anlegen (zum Beispiel `/api/first-names`, `/api/likes`) |
| GET | `/api/races`, `/api/genders`, `/api/levels`, `/api/npc-classes`, `/api/armor`, `/api/symbols` | Feste Listen |
| GET | `/api/clans`, `/api/npcs/clan-positions/names`, `/api/locations`, `/api/shops`, `/api/shop-employees`, `/api/shop-customers` | Listen aus anderen Slices |

Backend-Slice: `slices/npc`. Interactors: `NpcEditInteractor` (Einzelwerte, Regeln für Klasse und Subklasse, Shop-Beziehung), `NpcQueryInteractor`, `NpcWriteInteractor` (Notiz). Jeder PUT antwortet mit dem geänderten NPC.

### Daten

- `npc`, `npc_stats`, `shop_relations`, `npc_clan`, Nachschlagetabellen `npc_*`, `worldnotes_note`.
- V21: `npc.location_id` (Aufenthaltsort, unabhängig vom Arbeitsplatz).
- V5: Mandant `owner_id`, Name je Besitzer eindeutig.

### Tests

- Backend: `NpcEditInteractorTest` (9 Tests: Pflichtwert nicht leerbar, Subklasse setzt Klasse, neue Klasse leert fremde Subklasse, Name eines anderen NPC abgelehnt, Shop-Beziehung ändern oder löschen, geteilte Shop-Beziehung bleibt, Mitarbeiter und Kunde zugleich abgelehnt, Attributwert ausserhalb 1 bis 30 abgelehnt).
- Frontend: keine.

### Offene Punkte

- Das Bild kann der Benutzer hier nicht ändern. Laut [ARCHITEKTUR.md](../../../../ARCHITEKTUR.md) fehlen ein Besitzer auf `npc_picture` und ein Bild-Endpunkt.
- Bilder kommen als statische Dateien aus `/npc-images/` des Frontends.
- Ein NPC, den das Backend nicht findet, zeigt "NPC nicht gefunden". Eine eigene Fehlerseite gibt es nicht.

## Neuer NPC (`/npc/create`)

### Zweck

Das Formular legt einen NPC von Hand an. Der Spielleiter wählt Werte aus Listen oder aus Vorlagen-Tabellen oder gibt freien Text ein. Eine Vorschau rechts zeigt den NPC während der Eingabe.

### User Stories

| ID | User Story | Status |
|---|---|---|
| NPC-14 | Als Spielleiter möchte ich einen NPC mit allen Werten in einem Formular anlegen, damit ich vorbereitete Figuren erfassen kann. | umgesetzt |
| NPC-15 | Als Spielleiter möchte ich Werte aus einer Vorlagen-Tabelle mit Suche wählen, damit ich passende Texte schnell finde. | umgesetzt |
| NPC-16 | Als Spielleiter möchte ich, dass Namen zu Volk und Geschlecht passen, damit der NPC stimmig ist. | umgesetzt |
| NPC-17 | Als Spielleiter möchte ich Attributwerte zufällig würfeln, damit ich schnell einen spielbaren NPC habe. | umgesetzt |
| NPC-18 | Als Spielleiter möchte ich den NPC einem Shop mit Rolle zuordnen, damit er einen Arbeitsplatz hat. | umgesetzt |
| NPC-19 | Als Spielleiter möchte ich den Aufenthaltsort beim Anlegen speichern, damit der NPC sofort am richtigen Ort steht. | offen |
| NPC-20 | Als Spielleiter möchte ich beim Anlegen ein Bild hochladen, damit der NPC ein Bild hat. | offen |

### Bedienung

- Linke Spalte:
  - Volk und Geschlecht wählen. Ohne beide Werte bricht "Npc Erstellen" mit einer Meldung ab.
  - Vorname (erst aktiv nach Volk und Geschlecht), Nachname (erst aktiv nach Volk), Alter, Background.
  - Klasse, Subklasse (erst aktiv nach Klasse), Stufe.
  - Felder ATK, CON, WIS, CHA, INT, DEX, AC. Die Schaltfläche "Zufallswerte" würfelt jeden Wert über 7, mit Summe höchstens 80.
- Mittlere Spalte: Persönlichkeit, Weitere Information, Gefällt, Gefällt nicht, Ideale, Mangel, Betonung, Sprechstil, Notizen.
- Rechte Spalte:
  - Kleidungsqualität, Oberteil, Beinkleid, Schmuck, Haarstil, Haarfarbe, Bartstil. Ein Wechsel des Geschlechts leert Oberteil, Beinkleid, Bartstil und Haarstil.
  - Aufenthaltsort, danach Gebäudetyp und Gebäude (nur Shops an diesem Ort und von diesem Typ).
  - Rolle "Mitarbeiter" (mit Position) oder "Kunde" (mit Kundentyp). Fehlt die Position oder der Kundentyp, bricht das Speichern mit einer Meldung ab. Die Positionen sind die allgemeinen und die eigenen ("(eigene)"); "+ eigene Position" legt eine neue an. Umbenennen und Löschen: Einstellungen, Eintrag "Positionen".
  - Symbol.
  - Schaltfläche "Npc Erstellen".
- Schaltfläche "Preset" neben einem Textfeld: öffnet ein Fenster mit einer Tabelle der Vorlagen, mit Suchfeld. Namen sind nach Volk und Geschlecht gefiltert. Klick auf eine Zeile übernimmt den Wert.
- Freier Text in einem Vorlagenfeld legt beim Speichern einen neuen Vorlageneintrag an.
- Fehler beim Speichern: Meldung "Der NPC wurde nicht erstellt." mit dem Grund (`usecase/npcSaveError.js`). Der Grund ist der Text des Backends, zum Beispiel "Der Vorname Aria gehört zur Rasse Elf, nicht zu Mensch. Bitte einen anderen Vornamen wählen." Ein Fehler beim Anlegen eines Vorlageneintrags nennt den Eintrag. Ohne Server: "Keine Verbindung zum Server"; Fehler 500: "Fehler auf dem Server".
- Ein Name, den der Benutzer von Hand eingibt, gehört zur gewählten Rasse (Vorname: auch zum Geschlecht). Gibt es den Text nur für eine andere Rasse, legt das Speichern einen neuen Eintrag mit der gewählten Rasse an (`resolveOrCreateId`, Migration V92). Dasselbe gilt auf der NPC-Seite und im Generator.
- Doppelte Einträge: Das Backend (`SharedListInteractor.create`) gibt einen vorhandenen Eintrag mit demselben Text zurück, statt einen zweiten anzulegen. Gross/klein und Leerzeichen zählen nicht (`ListEntryKey`); Vornamen vergleicht es mit Geschlecht und Rasse, Nachnamen mit der Rasse. Das gilt auch für Einträge, die der Admin ausgeblendet hat (die Liste im Formular zeigt sie nicht), und für gleichzeitige Anfragen (z. B. mehrere NPCs aus dem Generator). Leerer Text ergibt 400. Bestehende Doppel bleiben in der Datenbank; das Formular nimmt den ersten passenden.
- Nach dem Speichern: Meldung "NPC erfolgreich erstellt!". Das Formular wird geleert. Die Attributwerte bleiben, AC wird auf 10 gesetzt.
- Vorschau rechts: Steckbrief (`NpcSummaryCard`) mit Platzhalterbild. Die Schaltflächen "Upload" und "Remove" sind deaktiviert.
- Aufruf aus einem Shop (`/npc/create?locationId=&shopTypeId=&shopId=&role=Employee|Customer`): Ort, Shoptyp, Shop und Rolle sind vorausgefüllt. Sie bleiben auch nach dem Speichern für den nächsten NPC. Der Link "← Zurück zum Shop" führt zur Shop-Seite. Aufbau der Adresse: `usecase/npcCreatePrefill.js`.

### Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/create/NpcCreatePage.jsx` | UI | Seite mit Formular und Vorschau |
| `usecase/npcCreatePrefill.js` | UseCase | Adresse der Anlage-Seite mit Arbeitsplatz und Vorbelegung daraus (rein) |
| `ui/create/CreateOptions.jsx` | UI | Drei Spalten des Formulars |
| `ui/create/FormRow.jsx` | UI | Zeile mit Textfeld und "Preset", Zeile mit Auswahlfeld |
| `ui/create/PresetModal.jsx` | UI | Fenster mit Vorlagen-Tabelle und Suche |
| `ui/summary/NpcSummaryCard.jsx` | UI | Steckbrief (auch auf der Startseite verwendet) |
| `usecase/useNpcCreate.js` | Use Case | Formularzustand, Würfeln, Speichern |
| `usecase/useNpcCreateLookups.js` | Use Case | Listen und Vorlagen laden |
| `usecase/npcCreateForm.js` | Use Case | Formularregeln (rein) |
| `usecase/statsRoller.js` | Use Case | Zufallswerte |
| `usecase/npcSaveError.js` | Use Case | Fehlermeldung beim Speichern (rein, Test `npcSaveError.test.js`) |
| `usecase/npcLocationRules.js` | Use Case | Shop-Typen und Shops an einem Ort |
| `usecase/presetRowFilter.js` | Use Case | Filter der Vorlagen-Tabelle |
| `usecase/presetText.js`, `usecase/resolveOrCreateId.js` | Use Case | Text auf Vorlage abbilden oder neue Vorlage anlegen; Namen nur aus derselben Rasse (Test `resolveOrCreateId.test.js`) |
| `adapter/npcCreateConverter.js` | Adapter | Vorschau-ViewModel, Request-Körper für `POST /api/npcs` |

### Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| POST | `/api/npcs` | NPC anlegen (`NpcWriteDTO`). Antwort ohne Inhalt, bei Fehler 400 mit Text |
| GET, POST | `/api/{resource}` | Vorlagen laden und neue Vorlagen anlegen (18 Ressourcen, siehe `PRESET_RESOURCE`) |
| GET | `/api/stats` | Standardwerte der Attribute |
| GET | `/api/subclasses/by-class/{classId}` | Subklassen der gewählten Klasse |
| GET | `/api/races`, `/api/genders`, `/api/npc-classes`, `/api/symbols`, `/api/shop-employees`, `/api/shop-customers` | Listen |
| GET | `/api/locations`, `/api/shops`, `/api/shop-types` | Orte und Shops (Slices `world`, `shop`) |

Backend-Slice: `slices/npc`. Interactor: `NpcWriteInteractor.createNpc`. Vorlagen über die generischen `LookupController` des Kerns.

### Daten

- `npc`, `npc_stats`, `shop_relations`, `worldnotes_note` (Notiz), Nachschlagetabellen `npc_*`.
- Die Vorlagen-Tabellen (`npc_*`) sind gemeinsam für alle Benutzer (kein `owner_id`, siehe [DATENBANK.md](../../../../docs/DATENBANK.md)).

### Tests

- Backend: keine Tests für `NpcWriteInteractor.createNpc`.
- Frontend: keine.

### Offene Punkte

- Der Aufenthaltsort wird nicht gespeichert. Das Formular nutzt ihn nur als Filter für die Shops. `NpcWriteDTO` hat kein Feld `locationId`.
- `armorId` erhält den Wert des Felds AC, `levelId` den Wert des Felds Stufe. Das Formular sendet also Werte als Ids. Ob Id und Wert in den Tabellen übereinstimmen, ist unklar.
- Das Feld Stufe startet mit "0". Der Request setzt dann Stufe 1.
- Das Feld für Stärke heisst "ATK". Der Request sendet es als `strength`.
- Das Bild kann der Benutzer nicht hochladen ("Upload" und "Remove" sind deaktiviert).
- Meldungen erscheinen mit `alert`. Die Seite zeigt die feste Überschrift "NPC Create".
- Die Vorschau zeigt Clan und Clan-Position, das Formular hat dafür keine Felder.
