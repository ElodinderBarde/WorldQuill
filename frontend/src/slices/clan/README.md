# Clan (`/clan`)

## Zweck

Der Spielleiter wählt einen Clan aus einer Liste und sieht dessen Eckdaten, Notiz und Mitglieder. Er bearbeitet die Notiz des Clans und die Notizen einzelner Mitglieder. Ein Doppelklick auf ein Mitglied öffnet die NPC-Detailseite.

## User Stories

| ID | User Story | Status |
|---|---|---|
| CLAN-1 | Als Spielleiter möchte ich alle meine Clans in einer Liste sehen, damit ich schnell einen Clan auswähle. | umgesetzt |
| CLAN-2 | Als Spielleiter möchte ich Name, Familienclan, Anzahl Mitglieder und Hauptsitz eines Clans sehen, damit ich den Clan im Spiel beschreiben kann. | umgesetzt |
| CLAN-3 | Als Spielleiter möchte ich die Notiz eines Clans in einem Dialog bearbeiten und vor dem Verwerfen gefragt werden, damit kein Text verloren geht. | umgesetzt |
| CLAN-4 | Als Spielleiter möchte ich die Mitglieder mit Position, Volk, Level und Arbeitsort sehen, damit ich die Struktur des Clans kenne. | umgesetzt |
| CLAN-5 | Als Spielleiter möchte ich die Notiz eines Mitglieds direkt in der Mitgliedertabelle bearbeiten, damit ich nicht zur NPC-Seite wechseln muss. | umgesetzt |
| CLAN-6 | Als Spielleiter möchte ich per Doppelklick auf ein Mitglied die NPC-Detailseite öffnen, damit ich alle Werte des NPC sehe. | umgesetzt |
| CLAN-7 | Als Spielleiter möchte ich Mitglieder verwalten (aufnehmen, entfernen, Position ändern), damit der Clan aktuell bleibt. | offen |
| CLAN-8 | Als Spielleiter möchte ich auf dieser Seite einen neuen Clan anlegen, damit ich nicht in die World-Ansicht wechseln muss. | offen |

Hinweise zu den Stories:
- CLAN-7: Der Button "Mitglieder verwalten" und der Button "✏" in der ersten Spalte der Mitgliedertabelle haben keine Funktion. Mitglieder lassen sich in der World-Ansicht per Drag and Drop einem Clan zuordnen (siehe `docs/API.md`, World-Ansicht).
- CLAN-8: Das Backend hat `POST /api/clans`, die Seite hat kein Formular. Die World-Ansicht kann Clans anlegen.

## Bedienung

Clanliste (links):
- Klick wählt einen Clan. Ohne Auswahl zeigt der Detailbereich "Wähle einen Clan aus der Liste."

Clandetails (oben rechts):
- Zeigt Name, Familienclan (Ja/Nein/Unbekannt), Mitglieder (gezählt aus den NPCs) und Hauptsitz (Stadt oder Dorf).
- Rechts steht die Notiz des Clans als Text. Ohne Notiz erscheint ein Platzhalter.
- "Notizen vergrößern" öffnet den Notiz-Dialog. Der Dialog lädt den Text neu vom Server. Speichern und Schliessen mit geändertem Text fragt nach einer Bestätigung. Nach dem Speichern lädt der Clan neu.
- "Mitglieder verwalten": ohne Funktion.

Mitgliedertabelle (unten rechts):
- Spalten: Name, Level, Position (Standard "Mitglied"), Volk, Arbeit/Aufenthaltsort, Notizen (gekürzt auf 40 Zeichen).
- "✏ Notizen" öffnet einen Dialog für die Notiz des NPC. Speichern und Schliessen mit geändertem Text fragt nach einer Bestätigung.
- Doppelklick auf eine Zeile öffnet `/npc/{id}`.
- Die erste Spalte "✏": ohne Funktion.

Tastenkürzel, Drag and Drop und Kontextmenü: keine.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/clan` |
| `framework/api/clanGateway.js` | Framework | HTTP-Aufrufe für Clans und Clan-Notiz |
| `adapter/clanConverter.js` | Adapter | Anzeige Familienclan und Hauptsitz |
| `usecase/useClanBoard.js` | UseCase | Clans laden, Auswahl, Clan neu laden |
| `usecase/useClanNotes.js` | UseCase | Notiz des Clans im Dialog |
| `usecase/useClanMembers.js` | UseCase | Mitglieder laden, Notiz eines Mitglieds bearbeiten |
| `ui/ClanPage.jsx` | UI | Seite im GridStack-Raster |
| `ui/ClanDetails.jsx` | UI | Eckdaten, Notiz, Notiz-Dialog |
| `ui/ClanMembersTable.jsx` | UI | Mitgliedertabelle mit Notiz-Dialog |

Fremde Slices: `npc` (`getNpcsByClan`, `updateNpcNotes`).

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/clan/`. Interactor: `ClanInteractor`. Mitglieder liefern `NpcQueryInteractor` und `NpcWriteInteractor` (Slice `npc`).

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/clans` | Alle Clans des Benutzers (ClanDTO) |
| GET | `/api/clans/{id}` | Ein Clan (nach dem Speichern der Notiz) |
| GET | `/api/clans/{id}/notes` | Notiz als Text (nicht JSON) |
| PUT | `/api/clans/{id}/notes` | Notiz speichern, Body `{ notes }` |
| GET | `/api/npcs/by-clan/{clanId}` | Mitglieder eines Clans (Slice `npc`) |
| PUT | `/api/npcs/{id}/notes` | Notiz eines Mitglieds (Slice `npc`) |

Nicht verwendet: `GET /api/clans/names`, `GET /api/clans?familyClan=`, `POST /api/clans`. Die Clan-Beziehungen (`/api/clan-relations`, Slice `reputation`) erscheinen auf der Ruf-Seite, nicht hier.

Siehe [API.md](../../../../docs/API.md).

## Daten

- Tabelle `npc_clan`; Mitglieder über `npc.clan_id`; Notiz in `worldnotes_note`.
- V2: Spalte `npc_clan.member_count` und defekte Trigger entfernt. Die Anzahl zählt jetzt eine `@Formula` in `Clan`.
- V4: `npc_clan.note_id` statt Spalte `notes`.
- V5: `npc_clan.owner_id` (jeder Benutzer sieht nur seine Clans).
- V7: verwaiste `npc_clan.location_id` bereinigt, Fremdschlüssel angelegt.
- V15: `npc_clan.faction_id`; V19: `faction.core_clan_id` (beide auf dieser Seite nicht angezeigt).

Siehe [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- Backend: kein Unit-Test für `ClanInteractor`.
- `backend/database/migration-test/run-tenant-test.sh`: ein Benutzer sieht die Clans eines anderen Benutzers nicht.
- `backend/database/migration-test/run-reputation-test.sh`: verwendet `GET /api/clans` als Vorbereitung.
- `backend/database/migration-test/run-migration-test.sh`: ruft alle GET-Endpunkte ohne Pfadvariable auf.
- Frontend: keine.

## Offene Punkte

- "Mitglieder verwalten" und der Button "✏" in der Mitgliedertabelle sind ohne Funktion.
- Kein Anlegen, Ändern oder Löschen von Clans auf dieser Seite.
- `ClanController.createClan` bindet das JSON direkt an die Entity `Clan` (Mass Assignment, siehe [REFACTORING.md](../../../../docs/REFACTORING.md), Punkt 1).
- `GET /api/clans/{id}/notes` liefert Text statt JSON und weicht damit von den anderen Notiz-Endpunkten ab.
- Fraktion und Kern-Clan (V15, V19) fehlen in der Anzeige.
- Die Spalte "Arbeit / Aufenthaltsort" zeigt nur `shopRelation`, nicht den Aufenthaltsort aus V21 (`npc.location_id`).
