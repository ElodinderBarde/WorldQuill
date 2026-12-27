# Welt-Ansicht (`/World`)

## Zweck

Die Welt-Ansicht zeigt die ganze Kampagne als Baum, ähnlich wie ein vereinfachtes Obsidian. Der Spielleiter öffnet zu jedem Eintrag (Fraktion, Ortschaft, Shop, Clan, Quest, NPC, Party, Spieler) die Notiz und einen Steckbrief. Er legt Einträge an, verschiebt sie per Drag and Drop und verwaltet eigene Notizen und Ordner. Suche, Rückverweise und Papierkorb stehen rechts.

Hinweis: Der Slice `world` enthält auch die Karte mit Markierungen. Die Karte erscheint aber nicht auf dieser Seite, sondern auf der Startseite (siehe [../home/README.md](../home/README.md) und [KARTE.md](../../../../docs/KARTE.md)).

## User Stories

| ID | User Story | Status |
|---|---|---|
| WORLD-1 | Als Spielleiter möchte ich die Kampagne als Baum (Fraktionen, Ortschaften, Shops, Clans, Quests, NPCs, Partys, Spieler) sehen, damit ich die Welt überblicke. | umgesetzt |
| WORLD-2 | Als Spielleiter möchte ich zu jedem Eintrag eine Markdown-Notiz mit Wiki-Links `[[Titel]]` schreiben, damit ich Wissen verknüpfe. | umgesetzt |
| WORLD-3 | Als Spielleiter möchte ich über der Notiz einen Steckbrief bearbeiten, damit ich Grunddaten ohne Seitenwechsel ändere. | umgesetzt |
| WORLD-4 | Als Spielleiter möchte ich neue Einträge nur mit einem Namen anlegen und per Drag and Drop verschieben, damit ich die Welt schnell aufbaue. | umgesetzt |
| WORLD-5 | Als Spielleiter möchte ich für einen Shop oder Clan einen zufälligen NPC erzeugen, damit ich spontan Figuren habe. | umgesetzt |
| WORLD-6 | Als Spielleiter möchte ich die Reihenfolge einer Questreihe festlegen und eine Indexnotiz schreiben, damit die Spieler den Ablauf nachlesen können. | umgesetzt |
| WORLD-7 | Als Spielleiter möchte ich alle Notizen durchsuchen und Rückverweise sehen, damit ich Zusammenhänge finde. | umgesetzt |
| WORLD-8 | Als Spielleiter möchte ich gelöschte eigene Notizen und Ordner 24 Stunden lang wiederherstellen, damit ein Fehler nicht zum Verlust führt. | umgesetzt |
| WORLD-9 | Als Spielleiter möchte ich einen Clan als Kern-Clan in eine Fraktion zusammenführen, damit Fraktion und Clan eine Notiz teilen. | umgesetzt |
| WORLD-10 | Als Spielleiter möchte ich Shops, NPCs, Clans und Quests direkt in der Welt-Ansicht löschen, damit ich nicht auf die Fachseite wechseln muss. | teilweise |
| WORLD-11 | Als neuer Spielleiter möchte ich beim ersten Start durch ein Intro geführt werden (Name, Beschreibung, erste Ortschaft, erste Party, Tour), damit ich sofort mit einer Welt arbeiten kann. | umgesetzt |
| WORLD-12 | Als Spielleiter möchte ich, dass alle Seiten dieselbe aktive Welt verwenden, damit z. B. eine neue Quest in der gewählten Welt landet. | teilweise |
| WORLD-13 | Als Spielleiter möchte ich die Tageszeit der Welt (Morgen, Mittag, Abend, Nacht) in der Navigationsleiste weiterschalten, damit die NPCs zeigen, wo sie gerade sind. | umgesetzt |
| WORLD-14 | Als Spielleiter möchte ich die Ortschaften einer Fraktion in jeder Ortsauswahl nach Städten, Dörfern, Weilern und anderen Orten getrennt sehen, damit ich einen Ort schnell finde. | umgesetzt |
| WORLD-15 | Als Spielleiter möchte ich eine Häusergruppe, ein Zeltlager oder ein abgelegenes Haus als Weiler speichern, damit ein zu kleiner Ort nicht als Dorf gilt. | umgesetzt |
| WORLD-16 | Als Spielleiter möchte ich einem anderen Ort einen Ortstyp (Einsiedelei, Mine, Wegkreuzung) geben, damit besondere Orte erkennbar sind und ein passendes Kartensymbol haben. | umgesetzt |
| WORLD-17 | Als Spielleiter möchte ich alle Battlemaps in einer eigenen Gruppe sehen und eine Battlemap mit einer Ortschaft verknüpfen, damit sie sich nicht mit den Orten ohne Fraktion mischen. | umgesetzt |
| WORLD-18 | Als Spielleiter möchte ich auf dem Karten-Stockwerk eines Shops («Erdgeschoss (Karte)», das Interieur aus dem Map Maker) Markierungen und Gebiete setzen wie auf einem hochgeladenen Stockwerk, damit ich Theke, Lager oder Personen auch dort markiere. | umgesetzt |
| WORLD-20 | Als Spielleiter möchte ich in der Liste der grossen Karte Ebenen, Untergruppen und einzelne Markierungen oder Gebiete ausblenden, und zwar pro Karte, damit jede Karte nur zeigt, was ich dort brauche. | umgesetzt |
| WORLD-21 | Als Spielleiter möchte ich eine ganze Welt mit allem Inhalt löschen, damit eine Testwelt oder eine beendete Kampagne verschwindet. Mein Konto und meine eigenen Notizen bleiben. | umgesetzt |
| WORLD-22 | Als Spielleiter möchte ich eine im Map Maker gezeichnete Weltkarte als Karte meiner Welt sehen, damit ich kein Bild exportieren und hochladen muss. | umgesetzt |
| WORLD-19 | Als Spielleiter möchte ich einen Weiler oder besonderen Ort (Einsiedelei, Mine, Wegkreuzung) als Unterortschaft einer Stadt oder eines Dorfes eintragen, auch wenn ich ihn auf deren Karte nicht einzeichnen kann, damit er unter der Ortschaft steht und ihre Fraktion übernimmt. | umgesetzt |

WORLD-10 ist teilweise umgesetzt: Löschen gibt es im Baum nur für Fraktionen und Ortschaften (`isEditableEntry`). Für andere Einträge führt das Kontextmenü auf die Detailseite.

## Bedienung

Baum (links):

- Die Auswahl **Welt** wählt die aktive Welt für alle Seiten (`WorldsProvider`, `useWorlds()`). Die Auswahl bleibt nach dem Neuladen erhalten (`world.campaignId`).
- **+ Neue Welt** öffnet das Intro.
- Eine gewählte Stadt, ein Dorf oder ein anderer Ort zeigt in der Mitte unter dem Steckbrief die **Karte** des Ortes (wie auf der Startseite, mit Markierungen, Gebieten, Ebenen und „Weltkarte“). Die Karte kennt die Shops des Ortes: Eine Markierung lässt sich mit einem Shop verknüpfen, und ein Doppelklick öffnet dessen Interieur. Auf- und Zuklappen gilt für alle Orte (`world.settlementMapOpen`).
- Bild einer Karte (`usecase/useMapSource.js`): Ortschaft = live Karte des Map Makers, sonst das hochgeladene Bild; Weltkarte = live Karte vom Typ «Weltkarte» dieser Welt (`GET /api/maps/worlds/{id}/live`), sonst das hochgeladene Bild. Mit einer Karte aus dem Map Maker heisst der Knopf «Im Map Maker öffnen» statt «hochladen».
- Eine Fraktion oder Religion zeigt unter sich „Repräsentanten“ und „Mitglieder“ (NPCs mit Titel in Klammern). Sie sind unabhängig vom Clan: Ein NPC kann im Clan A sein und die Fraktion B vertreten. Gepflegt werden sie in der Mitte unter „Repräsentanten und Mitglieder“ (NPC suchen, Rolle wählen, Titel eintragen).
- Ein Clan mit „Historisch = Ja“ (Steckbrief) steht in der Gruppe „Historische Clans“ am Ende der Clans.
- **Ortschaften** zeigt je Fraktion und unter „Ohne Fraktion“ die Gruppen „Städte“, „Dörfer“, „Weiler“ und „Anderes“. Ein Weiler ist ein anderer Ort mit dem Ortstyp „Weiler“ (Häusergruppe, Zeltlager, Gehöft, abgelegenes Haus). Einsiedelei, Mine und Wegkreuzung sind Ortstypen eines anderen Ortes und stehen unter „Anderes“; der Ortstyp steht hinter dem Namen, wenn „Art des Ortes“ leer ist. Der Ortstyp ist im Steckbrief wählbar.
- **Battlemaps** (nach „Ortschaften“) zeigt alle Battlemaps der Welt; hinter dem Namen steht die Ortschaft, zu der sie gehört. Unter einer Ortschaft stehen ihre Battlemaps zusätzlich in der Gruppe „Battlemaps“. Eine Battlemap auf eine Ortschaft gezogen gehört zu ihr; auf die Hauptgruppe „Battlemaps“ gezogen gehört sie zu keiner Ortschaft. Im Steckbrief der Battlemap wählt „Gehört zu“ die Ortschaft; der Steckbrief einer Ortschaft zeigt ihre Battlemaps.
- **Unterortschaften**: Ein Weiler, eine Einsiedelei, eine Mine oder eine Wegkreuzung kann zu einer Stadt oder einem Dorf gehören (`location.parent_location_id`, dieselbe Beziehung wie bei Battlemaps). Sie steht dann nur unter dieser Ortschaft in der Gruppe „Unterortschaften“, nicht noch einmal unter „Weiler“ oder „Anderes“ der Fraktion. Zwei Ebenen: Stadt oder Dorf > Unterortschaft > Unterortschaft; Battlemaps hängen an jeder Ebene. Städte, Dörfer und andere Orte ohne Ortstyp bleiben eigenständig. Regeln im Backend (`PlaceNesting`): erlaubte Eltern, keine dritte Ebene, kein Kreis, eine Unterortschaft mit eigenen Unterortschaften steht nie allein; Meldung auf Deutsch. Fraktion: Die Unterortschaft übernimmt die Fraktion der Ortschaft; wechselt die Ortschaft die Fraktion, folgen alle Ebenen (`PlaceAttachment.assignFaction`, Wert kopiert, weil Shopfilter, NPC-Listen, Siedlungsregeln, Anschlagsbrett und Kartenorte `location.faction_id` direkt lesen). Anlegen: „Neue Unterortschaft“ bei Stadt, Dorf, Unterortschaft der ersten Ebene und in der Gruppe „Unterortschaften“; der Dialog fragt Name und Ortstyp. Ziehen: Ein Ort mit Ortstyp auf eine Stadt, ein Dorf, eine Unterortschaft oder deren Gruppe „Unterortschaften“ gezogen wird Unterortschaft; auf eine Fraktion gezogen steht er wieder allein. Steckbrief: „Gehört zu“ mit den erlaubten Eltern, „Unterortschaften“ (lesen) bei Stadt, Dorf und Unterortschaft, Fraktion einer Unterortschaft nur lesen. Löschen: Die Unterortschaften einer gelöschten Unterortschaft steigen eine Ebene auf; unter einer gelöschten Stadt oder einem gelöschten Dorf stehen sie danach allein in ihrer Fraktion.
- Die Hauptgruppen (Ortschaften, Religionen, Clans, Partys, Alle NPCs, Alle Quests) haben links einen farbigen Balken. Die Farben stehen im Theme-Dialog unter „Welt-Baum: Hauptgruppen“ (`worldCategoryOf`, Tokens `--rq-world-*-color`).

Intro (`WorldIntroDialog`):

- Öffnet sich von selbst, solange der Benutzer keine Welt hat. Nach dem Schliessen zeigt die Navbar **Welt anlegen**.
- Schritte: Willkommen, Name (Pflicht), Beschreibung, erste Ortschaft (optional mit neuer Fraktion), erste Party, Kurze Tour. Ausser Willkommen und Name ist jeder Schritt überspringbar.
- **Weiter** im Schritt Party legt alles mit einem Request an (`POST /api/campaigns`, eine Transaktion) und macht die Welt aktiv. Die Tour lässt sich später unter ⚙ → **Tutorial wiederholen** öffnen.
- Klick öffnet einen Eintrag. Strg+Klick (Cmd auf macOS) wählt mehrere Zeilen.
- Rechtsklick öffnet das Kontextmenü. Je nach Eintrag: Notiz öffnen, Wiki-Link kopieren, Detailseite öffnen (NPC, Shop, Spieler), Questboard, Clan-Seite oder Spielerseite öffnen, neue Einträge anlegen, alles darunter aufklappen oder zusammenklappen, umbenennen, löschen.
- Auf der Welt selbst (oberster Eintrag): «Welt löschen …». Die Rückfrage nennt die Anzahl Orte, Fraktionen, Clans, NPCs, Shops, Quests und Kartenmarkierungen (`GET /api/campaigns/{id}/removal-preview`) und was bleibt. Zur Bestätigung tippt der Benutzer den Namen der Welt ein (`usecase/worldRemoval.js`). Danach wird die nächste Welt aktiv, die offene Notiz schliesst sich. Was mitgeht: `docs/API.md`, Abschnitt «world».
- Neue Einträge: Fraktion, Religion, Stadt, Dorf, Weiler, anderer Ort, Battlemap, Shop, Clan, Quest. Eine Fraktion bietet keine Battlemap mehr an: Eine Battlemap entsteht unter einer Ortschaft (gehört zu ihr) oder in der Hauptgruppe „Battlemaps“ (ohne Ortschaft); sie hat wie eine Ortschaft Shops, Bewohner, Quests und eine eigene Karte. Die Gruppe „Weiler“ legt Weiler an. Ein Dialog fragt nach dem Namen. Der neue Eintrag öffnet sich im Bearbeiten-Modus.
- Shop und Clan: **Neuer NPC hier (zufällig)** beziehungsweise **Neues Mitglied (zufälliger NPC)** erzeugt einen NPC über den Generator und speichert ihn sofort.
- Gruppe "NPCs": **Neuer NPC im Generator** öffnet `/generator`.
- Fraktion: **Neuer Ordner**, **Clan zusammenführen …** (Dialog) oder **Kern-Clan lösen**.
- Questreihe: **Reihenfolge bearbeiten** (Dialog mit Drag and Drop oder Pfeilen ▲ ▼) und **Indexnotiz schreiben**.
- Eigene Ordner: **Neue Notiz**, **Neuer Ordner**, **Umbenennen**, **In den Papierkorb**.
- Mehrfachauswahl: Das Menü bietet nur **In den Papierkorb** für eigene Elemente und **Auswahl aufheben**. Einträge der Welt bleiben unverändert.
- Tastenkürzel im Baum: F2 benennt um (eigene Elemente, Fraktionen und Ortschaften), Entf legt eigene Elemente in den Papierkorb, Esc hebt die Auswahl auf. Im Umbenennen-Feld: Enter speichert, Esc bricht ab.
- Drag and Drop: Eigene Notizen und Ordner lassen sich in Ordner ziehen. Einträge der Welt lassen sich an einen neuen Platz ziehen (zum Beispiel NPC auf Shop oder Clan, Shop/Clan/Quest auf Ortschaft). Ein Eintrag mit Notizplatz, in das Textfeld gezogen, wird zum Wiki-Link `[[Name]]`.
- Ein ✎ zeigt, dass ein Eintrag eine Notiz hat. ⛓ zeigt die Position in einer Questreihe.

Notiz (Mitte):

- **Bearbeiten** und **Lesen** wechseln den Modus. **Speichern** speichert. Strg+S speichert im Editor.
- Der Editor ist der gemeinsame `MarkdownEditor` (Leiste, Kontextmenü, Tastenkürzel). Nach `[[` erscheinen Titelvorschläge. Ein Klick auf einen Wiki-Link öffnet die Notiz mit diesem Titel.
- Die Leseansicht erscheint als Pergamentrolle.
- Über der Notiz steht der Steckbrief des Eintrags. Text und Zahl speichern bei Enter oder beim Verlassen des Felds, eine Auswahl speichert sofort.
- Eigene Notizen haben unten rechts die Auswahl **Typ**. **Neuer Typ ...** legt einen Typ an.
- Inventare von Spielern und Partys zeigen statt einer Notiz das Inventar.
- Ein Eintrag ohne Notiz bekommt die Notiz beim ersten Speichern.
- Ungespeicherte Änderungen: Beim Wechsel der Notiz und beim Verlassen der Seite erscheint eine Warnung.

Rechte Spalte:

- **Suche** durchsucht Titel und Text aller Notizen des Benutzers, ab 2 Zeichen.
- **Notiz hinzufügen**: Auswahllisten von oben nach unten (Ortschaft, Art, Shop-Typ, Shop, NPC; Clan; Quest; eigener Ordner). Der tiefste gewählte Eintrag bekommt die Notiz. Die Ortschaften stehen in Gruppen wie im Baum („Fraktion · Städte“ …, „Battlemaps“).
- **Verweise auf diese Notiz** listet Notizen, die mit `[[Titel]]` auf die offene Notiz zeigen.
- **Papierkorb** (aufklappbar): **Wiederherstellen** oder **Endgültig löschen**. Einträge laufen nach 24 Stunden ab.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/World` auf `WorldPage` |
| `ui/WorldPage.jsx` | UI | Seite mit drei Spalten, Dialoge, Aktionen des Kontextmenüs |
| `ui/TimeOfDaySwitch.jsx` | UI | Navigationsleiste: Tageszeit der aktiven Welt wählen, "»" schaltet weiter (nach der Nacht wieder Morgen) |
| `usecase/timeOfDay.js` | Use Case | Tageszeiten, Beschriftung, nächste Tageszeit (rein) |
| `ui/WorldTreePanel.jsx` | UI | Baum, Kontextmenü, Tastenkürzel, Drag and Drop, Umbenennen |
| `ui/WorldNotePanel.jsx` | UI | Notiz, Steckbrief, Notiztyp, Inventar |
| `ui/EntitySummary.jsx` | UI | Steckbrief aus Feldliste des Backends |
| `ui/NoteCascade.jsx`, `ui/NoteHitList.jsx`, `ui/TrashPanel.jsx` | UI | Notiz hinzufügen, Trefferlisten, Papierkorb |
| `ui/QuestLineDialog.jsx`, `ui/ClanMergeDialog.jsx`, `ui/NameDialog.jsx` | UI | Dialoge |
| `usecase/useWorldTree.js` | UseCase | Kampagnen, Baum der Kampagne, eigene Ordner, offene Zeilen |
| `usecase/useWorldNote.js` | UseCase | Offene Notiz, Speichern, Rückverweise, Wiki-Links |
| `usecase/useOwnNotes.js` | UseCase | Eigene Notizen und Ordner: anlegen, umbenennen, verschieben, Papierkorb |
| `usecase/useWorldEntries.js` | UseCase | Einträge anlegen, umbenennen, löschen, verschieben, Zufalls-NPC, Kern-Clan |
| `usecase/useWorldRemoval.js` | UseCase | Welt löschen: Vorschau laden, Namen abfragen, löschen, Weltenliste neu laden |
| `usecase/worldRemoval.js` | UseCase | Text der Rückfrage und Prüfung des eingetippten Namens (reine Funktionen, Test `worldRemoval.test.js`) |
| `usecase/useQuestLines.js` | UseCase | Reihenfolge der Questreihe, Indexnotiz |
| `usecase/useTreeSelection.js`, `usecase/useNoteSearch.js`, `usecase/useNotesTrash.js`, `usecase/useEntitySummary.js`, `usecase/useNoteKind.js` | UseCase | Mehrfachauswahl, Suche, Papierkorb, Steckbrief, Notiztyp |
| `adapter/worldTreeConverter.js` | Adapter | Baum-ViewModel, Regeln für Verschieben (rein) |
| `adapter/worldTreeMenu.js` | Adapter | Einträge des Kontextmenüs (reine Funktion) |
| `adapter/noteTargetCascade.js`, `adapter/questLineIndex.js` | Adapter | Auswahlkette, Indexnotiz (rein) |
| `framework/api/worldGateway.js` | Framework | HTTP-Aufrufe unter `/api/world`, `/api/campaigns`, Suche, Rückverweise |
| `framework/api/locationGateway.js`, `framework/api/mapMarkerGateway.js` | Framework | Ortschaften und Kartenmarkierungen (verwendet von der Startseite) |
| `ui/LocationMap.jsx`, `ui/MapView.jsx`, `usecase/useMapMarkers.js`, `usecase/useMapView.js`, `usecase/mapGeometry.js` | UI, UseCase | Karte (verwendet von der Startseite) |
| `usecase/mapHighlight.js` | UseCase | Hervorheben eines Listeneintrags auf der grossen Karte: Umschalten, Rechteck für das Verschieben, ausgeblendetes Element zeigen (rein, Tests; siehe HOME-11) |

Die Seite verwendet ausserdem `slices/notes/framework/api/notesGateway.js` (eigene Notizen, Ordner, Papierkorb, Notiztypen) und `slices/generator/framework/api/generatorGateway.js` (Zufalls-NPC).

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/campaigns` | Kampagnen für die Auswahl |
| GET | `/api/world/campaigns/{campaignId}/tree` | Baum der Kampagne |
| POST | `/api/world/campaigns/{campaignId}/entries` | Neuer Eintrag mit Namen |
| PUT | `/api/world/campaigns/{campaignId}/entries/{type}/{id}/parent` | Eintrag verschieben (Drag and Drop) |
| PUT | `/api/world/campaigns/{campaignId}/entries/{type}/{id}/name` | Fraktion oder Ortschaft umbenennen |
| DELETE | `/api/world/campaigns/{campaignId}/entries/{type}/{id}` | Fraktion oder Ortschaft löschen |
| PUT, DELETE | `/api/world/campaigns/{campaignId}/entries/faction/{factionId}/core-clan` | Clan zusammenführen, Kern-Clan lösen |
| GET, PATCH | `/api/world/campaigns/{campaignId}/entries/{type}/{id}/summary` | Steckbrief lesen, ändern |
| PUT | `/api/world/campaigns/{campaignId}/quest-lines` | Reihenfolge einer Questreihe |
| PUT | `/api/world/{type}/{id}/note` | Notiz eines Eintrags anlegen oder ändern |
| GET | `/api/notes/search?q=` | Volltextsuche |
| GET | `/api/notes/{id}/backlinks` | Rückverweise |
| GET, PUT, PATCH | `/api/notes/{id}` | Notiz lesen, Inhalt oder Typ ändern, umbenennen |
| GET | `/api/notes/by-title/{title}` | Wiki-Link auflösen |
| POST | `/api/notes` | Eigene Notiz anlegen (auch Indexnotiz) |
| PATCH | `/api/notes/{id}/folder` | Notiz verschieben |
| GET | `/api/folders/tree` | Eigene Ordner |
| POST, PATCH | `/api/folders`, `/api/folders/{id}`, `/api/folders/{id}/parent` | Ordner anlegen, umbenennen, verschieben |
| GET, POST | `/api/notes-trash` | Papierkorb lesen, Elemente hineinlegen |
| POST | `/api/notes-trash/{id}/restore` | Wiederherstellen |
| DELETE | `/api/notes-trash/{id}` | Endgültig löschen |
| GET, POST | `/api/categories` | Notiztypen |
| POST | `/api/npc-generator/previews`, `/api/npc-generator/npcs` | Zufalls-NPC erzeugen und speichern |
| GET | `/api/inventory-items` | Inventar von Spieler oder Party |

Backend-Slice `world` (`slices/world`): `WorldController` mit `WorldTreeInteractor`, `WorldNoteInteractor`, `WorldEntryInteractor` (Regeln in `WorldMoveRule`), `EntitySummaryInteractor`, `QuestLineInteractor` (Regeln in `QuestLines`). Weitere Controller: `CampaignController`, `LocationController`, `MapMarkerController` (`MapMarkerInteractor`). Notizen kommen aus dem Slice `notes` (`NoteSearchInteractor`, `NotesTrashInteractor`, `WorldNotesNoteInteractor`, `WorldNotesFolderInteractor`, `WorldNotesCategoryInteractor`).

Pfadkonvention und Details: [API.md](../../../../docs/API.md), Architektur: [ARCHITEKTUR.md](../../../../ARCHITEKTUR.md).

## Daten

- Welt: `campaign` (V3 Besitzer), `location`, `city`, `village` (V5 Besitzer, Namen je Besitzer eindeutig), `faction` und `site` (V15), `faction.kind` (V18), `faction.core_clan_id` (V19).
- Einträge: `shop`, `npc_clan`, `quest`, `npc` mit `note_id` (V4), `npc.location_id` (V21), `quest.is_main_quest` (V15).
- Spieler im Baum: `party.note_id`, `player_character.note_id`, `player_character.backstory_note_id` (V18).
- Notizen: `worldnotes_note` (V4 `kind` FREE oder ENTITY), `worldnotes_folder` (V19 `faction_id`), `worldnotes_category`, `notes_trash_item` (V10).
- Währung: `campaign.currency_mode` (V49; V94 zusätzlich CUSTOM), `campaign.currency_units` (V94, eigene Einheiten mit Wert in Kupfer).
- Karte: `map_marker` (V16, V17, V20), `map_zone` (V30), `map_filter_group` (V31), `map_layer` (V41, Ebenen; `layer_id` in Markierung und Gebiet).

Übersicht der Migrationen: [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- Backend: `WorldTreeInteractorTest`, `WorldEntryInteractorTest`, `QuestLinesTest`, `MapMarkerInteractorTest`, `MapZoneInteractorTest`, `MapLayerInteractorTest`, `NoteSearchInteractorTest`, `NotesTrashInteractorTest`.
- Skripte: `backend/database/migration-test/run-trash-test.sh` (Papierkorb), `run-tenant-test.sh` (fremder Baum, fremde Notizen, Suche).
- Frontend: keine. Die reinen Funktionen in `adapter/` haben keine Tests.

## Offene Punkte

- WORLD-12 teilweise: Die Quest-Erstellung verwendet die aktive Welt. Andere Seiten (z. B. Shops, Clans) filtern noch nicht nach der aktiven Welt.
- Das Intro speichert nicht im Backend, ob es gesehen wurde. Es öffnet sich nur, solange keine Welt existiert.

- [API.md](../../../../docs/API.md) beschreibt nicht alle Endpunkte, die die Seite verwendet: Umbenennen und Löschen von Einträgen, Kern-Clan sowie die Typen FACTION, SITE, PARTY und PLAYER fehlen dort.
- Umbenennen und Löschen im Baum gibt es nur für Fraktionen und Ortschaften. Shops, Clans, Quests und NPCs löscht der Spielleiter auf ihrer Fachseite.
- Löschen einer Ortschaft löscht auch ihre Notiz und ihre Kartenmarkierungen (Hinweis im Bestätigungsdialog).
- Bestätigungen und Eingaben verwenden `window.confirm` und `window.prompt` ([REFACTORING.md](../../../../docs/REFACTORING.md), Punkt 4).
- Verschieben mehrerer eigener Elemente sendet je Element einen eigenen Aufruf. Bei einem Fehler ist ein Teil verschoben (Annahme aus `useOwnNotes.js`, nicht getestet).
- Die Karte liegt im Slice `world`, erscheint aber nur auf der Startseite. Unklar, ob das so bleiben soll.

## Eigene Kartensymbole

- Im Markerformular unter den Symbolen: «Eigene Symbole verwalten» (Hochladen, Umbenennen, Löschen). PNG oder WebP bis 1 MB; ein SVG wandelt der Browser in ein PNG von 256 Pixeln um (der Server speichert kein SVG, weil ein SVG Skripte tragen kann).
- Die Gruppe «Eigene Symbole» erscheint in der Symbolauswahl, im Filter (Art «Eigene») und im Editor der Filtergruppen. Nur der Besitzer sieht seine Symbole.
- Ein Marker speichert die Flagge `eigen:<schlüssel>`. Der Schlüssel bleibt nach einem Import der Sicherung gleich. Ein gelöschtes Symbol zeigt eine Stecknadel.
- Backend: Tabelle `own_map_symbol` (V78), `/api/own-map-symbols`. Sicherung im Teil «Welten» mit Bilddatei.
- Dateien: `adapter/ownMapSymbols.js` (Register, Tests), `usecase/useOwnMapSymbols.js` (ein Speicher pro Seite), `framework/canvas/rasterizeSvg.js`, `ui/OwnSymbolManager.jsx`.


## Ortsauswahl nach Fraktion und Art

- Eine Funktion gruppiert jede Ortsauswahl: `maps/adapter/placeGroups.js` (`groupPlaces`, `PLACE_KIND`, `placeKindOfLocation`, Bezeichnungen und Reihenfolge der Arten). Reihenfolge: Fraktionen nach Name, „Ohne Fraktion“, zuletzt „Battlemaps“ (alle Battlemaps, ohne Fraktion). Innerhalb einer Fraktion: Städte, Dörfer, Weiler, Andere Orte.
- Verwendet von: `LocationOptions` (NPC, Quest, Clan, Gegenstände, Markierung „Führt zu Ort“, NPC erstellen), `toGroupedLocationOptions` (Filter NPCs und Quests), Ortsauswahl der Startseite (`toLocationGroups`), Map Maker (Assistent, Karteneinstellungen), „Shop erstellen“, Testlauf der Siedlungsregeln (`settlement/adapter/placeOptions.js`), Shopfilter (Art und Ortschaft in Gruppen nach Art).
- Der Steckbrief gruppiert die Ortsauswahl im Backend gleich (`PlaceGroups`, `SummaryOption.group`); das Frontend zeigt `group` als `optgroup`.
- Unterortschaften: In jeder Ortsauswahl steht eine Unterortschaft in der Gruppe ihrer Stadt oder ihres Dorfes direkt danach, mit Pfad („Hafenstadt › Mine“, `PATH_SEPARATOR`). Frontend: `groupPlaces` mit `parentId` (aus `/api/maps/places` oder `toGroupablePlace`), `toLocationGroups` (Startseite, `locationLabelOf`), `settlementOptions` („Notiz hinzufügen“); Backend: `PlaceGroups.pathOf`/`rootOf`. Offen: Der Testlauf der Siedlungsregeln (`PlaceOptionDTO` ohne Eltern) zeigt Unterortschaften noch ohne Pfad unter ihrer Art.
- Kartensymbole für Weiler, Einsiedelei, Mine und Wegkreuzung: `public/Flags/Map/*.svg` (`MAP_BUILDINGS`).

## Eigene Währung

Feedback 2026-12-24: Eine Welt ohne D&D-Münzen braucht eigene Münzen.

- Auswahl „Preise“ über dem Weltbaum: Münzen, Nur Gold, Eigene Währung. Ohne Einheiten öffnet „Eigene Währung“ zuerst den Dialog; die Art wechselt erst mit „Speichern“.
- Dialog (`CurrencyUnitsDialog`): je Einheit Kürzel (1 bis 6 Buchstaben), Name, Wert in Kupfermünzen (1 GM = 100 KM). Startwerte Krone (100 KM) und Heller (1 KM). Das Beispiel zeigt den Preis eines Langschwerts (15 GM) in der neuen Währung.
- Alle Preise bleiben in Kupfer: Katalog, Shops, Quest-Belohnungen und Preise des Benutzers gelten weiter und erscheinen in den eigenen Münzen. Ein Rest unter der kleinsten Einheit erscheint als Dezimalzahl („0,05 KR“).
- Eingabe eines Preises: „2 KR 5 HE“, Gross/klein egal; eine Zahl ohne Kürzel zählt in der grössten Einheit.
- Geldbörsen von Charakteren und Partys zeigen die eigenen Münzen (`purse.custom`); D&D-Münzen aus der Zeit davor bleiben gespeichert, ein Hinweis nennt sie.
- Code: `core/usecase/coins.js` (`formatCopper`, `parseCopper`, `inputUnits` mit Einheiten), `usecase/currencyMode.js` (`currencyOfWorld`, `validateUnits`, gleiche Regeln wie `CurrencyUnits` im Backend), `useCurrency` (liefert `units`). Tests: `coins.test.js`, `currencyMode.test.js`, Backend `CurrencyUnitsTest`, `CampaignInteractorTest`.

