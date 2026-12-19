# Spiel-Log

Verwandte Dokumente: [API](../../../../docs/API.md) (Abschnitt "Spiel-Log"), [Datenbank](../../../../docs/DATENBANK.md) (Zeile 37).

## Zweck

Der Spiel-Log hält fest, was in den Sitzungen passiert ist. Die Anwendung schreibt Einträge selbst (Kampfende, Rufänderung, Item-Übergabe, Queststatus). Der Spielleiter ergänzt freie Notizen. Eine Statistik zählt die Einträge.

## User Stories

| ID | User Story | Status |
|---|---|---|
| LOG-1 | Als Spielleiter möchte ich, dass Kampfende, Rufänderungen, Item-Übergaben und Queststatus von selbst im Log stehen, damit ich nach der Sitzung nichts nachtragen muss. | umgesetzt |
| LOG-2 | Als Spielleiter möchte ich freie Einträge schreiben und löschen, damit auch Gespräche und Entscheidungen im Log stehen. | umgesetzt |
| LOG-3 | Als Spielleiter möchte ich die Einträge nach Art filtern und pro Art und Tag gezählt sehen, damit ich einen Überblick über die Kampagne habe. | umgesetzt |

## Bedienung (`/log`, Link "Log")

- Zwei Kacheln im Raster wie auf den anderen Seiten (`GridItem`, `useGridStack`): links "Spiel-Log" (8 Spalten), rechts "Statistik" (4 Spalten). Auf schmalen Bildschirmen stehen sie untereinander. Die Kacheln scrollen einzeln.
- Der Log zeigt die Einträge der aktiven Welt, neueste zuerst (höchstens 200).
- Feld "Was ist passiert?" und "Eintragen": freier Eintrag (bis 500 Zeichen).
- "Art": Filter Notiz, Kampf, Ruf, Item, Quest.
- "✕" löscht einen Eintrag (mit Rückfrage), auch automatische.
- Statistik: Zeitraum 7, 30 oder 90 Tage; Total und Zahl pro Art; Säulen "Einträge pro Tag" mit Tooltip je Tag und Tabelle unter "Als Tabelle".

## Automatische Einträge

| Art | Quelle | Text (Beispiel) |
|---|---|---|
| Kampf | Frontend, "Kampf beenden" (der Kampf lebt nur im Browser) | Kampf beendet nach 3 Runden. Monster: Goblin 1 (besiegt), Goblin 2. |
| Ruf | Backend, Ruf buchen | Ruf von Adrex bei Testclan +2 (+1 durch Ausbreitung): Hilfe beim Fest |
| Item | Backend, Inventar weitergeben | Seil ×2 von Gruppe Helden an Adrex |
| Quest | Backend, Quest abschliessen oder wieder öffnen | Quest „Die Mine“ abgeschlossen. |

Die Slices melden über den Port `core/usecase/gamelog/GameLog` (Backend). Sie hängen nicht vom Spiel-Log-Slice ab. Der Eintrag entsteht in derselben Transaktion: Scheitert die Aktion, gibt es keinen Eintrag. Item-Übergaben und Ruf ohne Clan- oder Fraktionswelt haben keine Welt (Partys gehören keiner Welt an). Einträge ohne Welt erscheinen in jeder Welt.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/log` |
| `framework/api/gameLogGateway.js` | Framework | `/api/game-log` |
| `usecase/gameLogKinds.js` | Use Case | Arten, Beschriftung, Filter (rein) |
| `usecase/useGameLog.js` | Use Case | Liste, Statistik, Eintragen, Löschen |
| `usecase/recordCombatEnd.js` | Use Case | Kampfende melden (vom Kampf-Slice genutzt) |
| `ui/GameLogPanels.jsx`, `ui/GameLogStatistics.jsx`, `ui/GameLog.css` | UI | Panels "Spiel-Log" und "Statistik" mit gemeinsamem Zustand (`useGameLogBoard`); sie stehen im Raster der Dashboardseite (`dashboard/comproot/DashboardWithLog.jsx`) |

## Backend

Slice `gamelog`: `GameLogEntry`, `GameLogEntryGateway`, `GameLogInteractor` (implementiert den Port `GameLog`), `GameLogController`, `GameLogConfig`. Test: `GameLogInteractorTest`.

## Offene Punkte

- Partys gehören keiner Welt an. Mit mehreren Welten erscheinen Item-Übergaben darum in allen Welten. Vorschlag: Partys einer Welt zuordnen.
