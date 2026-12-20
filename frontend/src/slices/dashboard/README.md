# Dashboard (Slice `dashboard`)

## Zweck

Kennzahlen des Spiels auf einer Seite: Sessions, Quests, Kämpfe, getroffene NPCs, übergebene Items und Notizen. Die Kennzahlen gelten für die aktive Welt oder für alle Welten. Die Anordnung ist fest im Code (`DASHBOARD_LAYOUT`).

## User Stories

| ID | User Story | Status |
|---|---|---|
| DASH-1 | Als Spielleiter möchte ich Kennzahlen meiner Welt sehen (aktive und abgeschlossene Quests, besiegte Gegner, gestorbene Spieler, Sessions, übergebene Items, bekämpfte Monster, getroffene NPCs, Notizen, Wörter in Notizen). | umgesetzt |
| DASH-2 | Als Spielleiter möchte ich zwischen «Diese Welt» und «Alle Welten» umschalten. | umgesetzt |
| DASH-3 | Als Spielleiter möchte ich jede Kennzahl von Hand korrigieren (+1, −1). | umgesetzt |
| DASH-4 | Als Spielleiter möchte ich die Kacheln anordnen und ausblenden. | entfernt (feste Anordnung aus der Layout-Datei) |
| DASH-5 | Als Spielleiter möchte ich auf der Startseite einen NPC als «getroffen» markieren. | umgesetzt |

## Bedienung

- Oben: «Diese Welt» oder «Alle Welten» (gilt in diesem Browser, `dashboard.scope`). Ohne aktive Welt zeigt «Diese Welt» alle Welten, und Zähler mit Welt lassen sich nicht ändern.
- Jede Kachel: Wert, Quelle, Knöpfe −1 und +1. Eine Änderung gilt immer für die aktive Welt, auch in der Ansicht «Alle Welten». Notizen haben keine Welt.
- Gezählte Kennzahlen zeigen nach einer Korrektur «gezählt x, korrigiert +y».
- Standardanordnung (Datei `layout/layout-dashboardjson.json`, 2026-12-20): alle Kacheln in der ersten Reihe, Reihenfolge Sessions, Gestorbene Spieler, Aktive Quests, Abgeschlossene Quests, (frei), Besiegte Gegner, Bekämpfte Monster, Übergebene Items, NPCs getroffen, (frei), Wörter in Notizen, Notizen. Darunter Spiel-Log (8 Spalten) und Statistik (4 Spalten). Den Knopf «Anordnen» gibt es nicht mehr (COMMIT_223). Eine früher gespeicherte Anordnung (Tabelle `grid_layout`, Seite `DASHBOARD`) gilt nicht mehr: Sie überdeckte den neuen Standard, und der Benutzer konnte sie nicht zurücksetzen. Neue Anordnung: Entwurf «Als JSON speichern», Datei an Claude, Werte in `TILE_COLUMN`.

## Quellen der Kennzahlen

| Kennzahl | Quelle |
|---|---|
| Aktive und abgeschlossene Quests | Tabelle `quest` (Status `offen`, `abgeschlossen`) |
| Übergebene Items | Spiel-Log, Art `ITEM_TRANSFER` |
| NPCs getroffen | `npc.met` (Checkbox «Getroffen» neben der Flagge auf der Startseite) |
| Notizen, Wörter in Notizen | `worldnotes_note` des Benutzers; Wörter ungefähr (Leerraum trennt) |
| Besiegte Gegner, bekämpfte Monster | Kampftracker: beim Kampfende (`combatTally`, `recordCombatFigures`) |
| Sessions, gestorbene Spieler | nur von Hand |

Die gespeicherten Zähler (`dashboard_counter`) sind bei gezählten Kennzahlen eine Korrektur, sonst der ganze Wert. Der Wert ist die Summe aller Zeilen; ein Import fügt Zeilen hinzu.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/dashboard` |
| `framework/api/dashboardGateway.js` | Framework | HTTP-Aufrufe |
| `usecase/dashboardFigures.js` | UseCase | Rein: Kennzahlen, Standardlayout, Ansicht, Änderung in die Liste übernehmen (Tests) |
| `usecase/useDashboard.js` | UseCase | Laden, Ansicht wählen, korrigieren |
| `usecase/recordCombatFigures.js` | UseCase | Kampfende zählt Monster und besiegte Gegner |
| `ui/DashboardPage.jsx` | UI | Seite mit Kacheln |

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/dashboard/`. Interactor: `DashboardInteractor`; Zählungen: `JdbcDashboardCounts` (SQL mit eigenem Besitzerfilter). Migration V74.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/dashboard?campaignId=` | Alle Kennzahlen; ohne `campaignId` über alle Welten |
| POST | `/api/dashboard/{figure}/adjust` | Body `{ campaignId, delta }`; Antwort: neuer Wert in dieser Welt |
| PUT | `/api/npcs/{id}/met` | Body `{ met }`; Antwort: der NPC |
