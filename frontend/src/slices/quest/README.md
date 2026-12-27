# Questboard (`/quests`)

## Zweck

Der Spielleiter verwaltet alle Quests seiner Welt in einer Tabelle. Er legt Quests an, markiert bis zu zwei Quests als aktiv, schliesst Quests ab, öffnet sie wieder und entfernt sie. Die aktiven Quests erscheinen auf der Startseite.

## User Stories

| ID | User Story | Status |
|---|---|---|
| QUEST-1 | Als Spielleiter möchte ich alle Quests mit Status, Gruppe, Belohnung, Beschreibung und Ort in einer Tabelle sehen, damit ich den Stand der Kampagne kenne. | umgesetzt |
| QUEST-2 | Als Spielleiter möchte ich eine Quest mit Ort, Belohnung, Status, Notiz und vorheriger Quest anlegen, damit ich Questreihen plane. | teilweise |
| QUEST-3 | Als Spielleiter möchte ich höchstens zwei Quests als aktiv markieren, damit die Startseite nur die laufenden Quests zeigt. | teilweise |
| QUEST-4 | Als Spielleiter möchte ich eine Quest abschliessen und per Doppelklick wieder öffnen, damit ich Fehler korrigieren kann. | umgesetzt |
| QUEST-5 | Als Spielleiter möchte ich die Notiz einer Quest in einem Dialog bearbeiten, damit ich den Verlauf festhalte. | umgesetzt |
| QUEST-6 | Als Spielleiter möchte ich eine Quest mit ihrer Notiz entfernen, ohne die folgende Quest einer Reihe zu verlieren, damit ich alte Quests aufräume. | umgesetzt |
| QUEST-7 | Als Spielleiter möchte ich nach Name, Reihe, Gruppe, Ort und Status filtern, damit ich bestimmte Quests schnell finde. | umgesetzt |
| QUEST-8 | Als Spielleiter möchte ich eine Quest als Hauptquest markieren, damit ich die Hauptgeschichte von Nebenquests trenne. | offen |
| QUEST-9 | Als Spielleiter möchte ich jede Questreihe mit ihren Folgequests als Baum sehen und die Tabelle auf eine Reihe filtern, damit ich den Ablauf einer Reihe überblicke. | umgesetzt |
| QUEST-10 | Als Spielleiter möchte ich eine Quest nachträglich bearbeiten (Name, Beschreibung, Gruppe, Belohnung, Ort, vorherige Quest), damit ich Fehler korrigiere. | umgesetzt |
| QUEST-11 | Als Spielleiter möchte ich pro Quest eine Start- und eine Endbedingung erfassen, damit ich weiss, wann die Quest beginnt und wann sie erfüllt ist. | umgesetzt |
| QUEST-12 | Als Spielleiter möchte ich eine Detailseite pro Quest (alle Felder, Bedingungen, Questreihe, NPCs, Notiz), damit ich eine Quest vollständig sehe. | umgesetzt (`/quests/:id`) |
| QUEST-13 | Als Spielleiter möchte ich Quests am Anschlagsbrett einer Ortschaft aushängen und das Brett den Spielern zeigen. | umgesetzt |
| QUEST-14 | Als Spielleiter möchte ich Nonsense-Aufträge pro Ortschaftstyp pflegen, die das Brett zufällig zeigt. | umgesetzt |

Hinweise zu den Stories:
- QUEST-2 "teilweise": Die neue Quest erscheint erst nach einem Neuladen der Seite in der Tabelle. Das Formular setzt die Kampagne fest auf 1 (`DEFAULT_CAMPAIGN_ID`, auch im Backend).
- QUEST-3 "teilweise": Die Grenze von zwei aktiven Quests prüft nur das Frontend (`MAX_ACTIVE_QUESTS`), und nur über die gefilterte Liste. Das Formular "Neue Quest" und das Backend prüfen sie nicht.
- QUEST-8: Die Spalte `quest.is_main_quest` existiert seit V15. `QuestDto` und das Questboard verwenden sie nicht.

## Bedienung

Formular "Neue Quest erstellen" (links):
- Felder: Questname, Vorherige Quest (Auswahl), Questgruppe, Beschreibung, Ortschaft (Städte, Trennlinie, Dörfer), Status (Offen/Abgeschlossen), Belohnung, Aktiv, Notizen.
- Belohnung (Feedback 2026-12-24): "Geld" in der Währung der Welt (z. B. „2 GM 5 SM“, „2,5“ = Gold, eigene Währung „2 KR 5 HE“; gespeichert in Kupfer), "Item aus dem Katalog" (Name eintippen, Vorschlag wählen; ein Name ausserhalb des Katalogs ergibt einen Hinweis), "Weitere Belohnung" als Freitext. Tabelle, Detailseite, aktive Quest und Anschlagsbrett zeigen alle drei Teile, z. B. „2 GM 5 SM, Seil (15 m), Gunst des Grafen“.
- "Speichern" legt die Quest an. Eine Meldung bestätigt das Ergebnis. Danach ist das Formular leer.
- Das Formular prüft keine Pflichtfelder.

Filter "Questfilter" (oben):
- "Name": Auswahl aus den Questnamen.
- "Questreihe": Auswahl einer Reihe (Name der ersten Quest). Die Tabelle zeigt dann die erste Quest und alle Folgequests dieser Reihe.
- "Gruppe": Freitext, Teil des Gruppennamens, ohne Gross-/Kleinschreibung.
- "Ort": Auswahl aus den Orten der Quests.
- "Status": Offen oder Abgeschlossen.

Tabelle (rechts):
- "Status": Button "Abschließen" bei offenen Quests. Bei abgeschlossenen Quests öffnet ein Doppelklick auf "Abgeschlossen" die Quest wieder.
- "Aktiv": Checkbox bei offenen Quests. Sind schon zwei Quests aktiv, ist die Checkbox der anderen Quests gesperrt.
- "Reihe": zeigt die Nummer (Id) der vorherigen Quest, zum Beispiel `#12`.
- "Notizen": Button öffnet den Notiz-Dialog. "Speichern" speichert und schliesst, "Schließen" schliesst ohne Speichern. Danach lädt die Tabelle neu.
- "✕": entfernt die Quest nach einer Rückfrage endgültig, mit Notiz und NPC-Verknüpfungen.
- Nach jeder Aktion lädt die Tabelle neu.

Panel "Questreihen" (unter der Tabelle):
- Eine Karte je Reihe. Oben steht die erste Quest, darunter eingerückt die Folgequests. Hat eine Quest mehrere Folgequests, verzweigt der Baum.
- ✓ markiert abgeschlossene Quests, "(aktiv)" aktive Quests.
- Ein Klick auf eine Karte setzt den Filter "Questreihe". Ein zweiter Klick oder "Alle Quests" hebt ihn auf.
- Eine Reihe entsteht über "Vorherige Quest". Eine Quest ohne Folgequest ist keine Reihe. Fehlerhafte Daten mit einem Kreis (A folgt B, B folgt A) erscheinen nicht.

Tastenkürzel, Drag and Drop und Kontextmenü: keine. Die Reihenfolge einer Questreihe ändert der Spielleiter in der World-Ansicht (`PUT /api/world/campaigns/{id}/quest-lines`), nicht hier.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/quests` |
| `framework/api/questGateway.js` | Framework | HTTP-Aufrufe für Quests |
| `adapter/questConverter.js` | Adapter | Zugriffe auf QuestDto, Status, Filteroptionen |
| `usecase/useQuestBoard.js` | UseCase | Laden, Filter, Aktionen, Notiz-Dialog |
| `usecase/questFilter.js` | UseCase | Reiner Filter, Regel "höchstens zwei aktive Quests" |
| `usecase/questLines.js` | UseCase | Reine Funktionen: Questreihen als Baum aus `previousQuestId`, Optionen des Filters |
| `ui/QuestLinePanel.jsx` | UI | Panel "Questreihen" |
| `usecase/useQuestCreate.js` | UseCase | Formularzustand und Anlegen |
| `usecase/useQuestNotes.js` | UseCase | Notiz für Questboard und Startseite |
| `usecase/useActiveQuests.js` | UseCase | Aktive Quests für die Startseite |
| `ui/QuestBoardPage.jsx` | UI | Seite und Notiz-Dialog |
| `ui/QuestCreateForm.jsx` | UI | Formular |
| `ui/QuestFilterPanel.jsx` | UI | Filter |
| `ui/QuestList.jsx` | UI | Tabelle mit Aktionen |
| `ui/ActiveQuestPanel.jsx`, `ui/ActiveQuestNotes.jsx` | UI | Bausteine der Startseite (nicht Teil dieser Seite) |

Fremde Slices: `world` (`useLocations` für die Ortschaften).

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/quest/`. Interactor: `QuestInteractor`. `QuestController` nutzt für `GET /{id}` und `/random` den generischen `LookupInteractor`.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/quests` | Alle Quests (QuestDto) für Tabelle, Filter und Auswahl "Vorherige Quest" |
| POST | `/api/quests` | Quest anlegen (QuestCreateDTO) |
| PUT | `/api/quests/{id}/notes` | Notiz speichern |
| PUT | `/api/quests/{id}/active` | Body `{ active }` |
| PUT | `/api/quests/{id}/complete` | Status "abgeschlossen" |
| PUT | `/api/quests/{id}/reopen` | Status "offen" |
| DELETE | `/api/quests/{id}` | Quest mit NPC-Verknüpfungen und Notiz entfernen (204) |
| GET | `/api/locations` | Städte und Dörfer für das Formular (Slice `world`) |
| GET | `/api/quests/active` | Aktive Quests (nur Startseite) |

Nicht verwendet: `GET /api/quests/{id}`, `/api/quests/random`, `/api/quest-npcs` (`QuestNpcController`).

Siehe [API.md](../../../../docs/API.md), Abschnitt "Quests".

## Daten

- Tabellen: `quest`, `quest_npc` (NPCs einer Quest), Notiz in `worldnotes_note`.
- V4: `quest.note_id` statt Spalte `notes`.
- V5: `quest.owner_id` (jeder Benutzer sieht nur seine Quests).
- V6: `quest.questlocation` verweist auf `location.id`.
- V7: `quest_npc.owner_id`.
- V15: `quest.is_main_quest` (im Questboard ungenutzt).
- `quest.previous_quest_id` bildet die Questreihe (siehe World-Ansicht in API.md).
- V95: `quest.reward_copper` (Belohnung in Kupfer, ersetzt `price_gold`), `quest.reward_item_id` (Katalog-Item). `price_item` = weitere Belohnung als Freitext. QuestDto: `rewardCopper`, `rewardItemId`, `rewardItemName`, `rewardText`; Request: `rewardCopper`, `rewardItemId`, `rewardText`. Steckbrief der Welt: Feld „Belohnung (Geld)“ (Art PRICE), „Belohnung (Item)“ (lesen), „Belohnung (weitere)“.

Siehe [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- Backend: kein Unit-Test für `QuestInteractor`. `backend/src/test/java/ch/Elodin/RealmQuill/slices/world/usecase/QuestLinesTest.java` testet die Questreihen im World-Slice, nicht diese Seite.
- `backend/database/migration-test/run-migration-test.sh`: ruft alle GET-Endpunkte ohne Pfadvariable auf (`/api/quests`, `/api/quests/active`).
- Frontend: keine.

## Offene Punkte

- Nach "Speichern" im Formular laden weder Tabelle noch Auswahl "Vorherige Quest" neu.
- Die Grenze von zwei aktiven Quests gilt nur im Frontend.
- Kampagne fest auf 1 in Frontend und Backend. Bei mehreren Kampagnen ist die Zuordnung falsch.
- Die Spalte "Reihe" zeigt die Id der vorherigen Quest, nicht ihren Namen.
- Ein Ändern der Questdaten (ausser Notiz, Status, Aktiv) ist auf dieser Seite nicht möglich. Die World-Ansicht bietet dafür den Steckbrief.
- `QuestCreateDTO` enthält ungenutzte Felder (`questLocation`, `campaign` als Entity). Ein leerer Ort kommt als `""` an das Feld `int questlocationId`; das Verhalten hängt von der Jackson-Konfiguration ab und ist ungeprüft.
- Altnamen im Modell (`QuestName`), siehe [REFACTORING.md](../../../../docs/REFACTORING.md), Punkt 5.
- Meldungen verwenden `alert` und `confirm` (REFACTORING.md, Punkt 4).

## Anschlagsbrett

- Knopf «Anschlagsbrett» in der Leiste der Ortskarte (Startseite, Welt), nur bei Stadt, Dorf und Ort; eine Battlemap hat kein Brett.
- Reiter «Brett»: ausgehängte, offene Quests der Ortschaft als Pergamente, dazu zufällig drei Nonsense-Aufträge für die Art der Ortschaft (Stadt, Dorf, Weiler, Ort; bei jedem Öffnen neu). Für einen zweiten Bildschirm der Spieler gedacht.
- Reiter «Verwaltung»: Checkbox «ausgehängt» pro Quest der Ortschaft; Liste der Nonsense-Aufträge (ändern, löschen, neu). Ohne eigene Aufträge gelten die Vorlagen der Anwendung (`backend/src/main/resources/quest/notice-jobs.json`); «Vorlagen übernehmen» oder der erste eigene Auftrag kopiert sie in die eigene Liste.
- Die Detailseite zeigt «Am Anschlagsbrett» auch als Checkbox. Eine Quest ohne Ortschaft lässt sich nicht aushängen.
- API: `PUT /api/quests/{id}/posted` (Body `{ posted }`), `GET/POST /api/notice-jobs`, `PUT/DELETE /api/notice-jobs/{id}`, `POST /api/notice-jobs/adopt`. Migration V75 (`quest.posted`, `notice_job_template`).
- Dateien: `usecase/noticeBoard.js` (rein, Tests), `usecase/useNoticeBoard.js`, `ui/NoticeBoardModal.jsx`, `usecase/useQuestDetail.js`, `ui/QuestDetailPage.jsx`.

