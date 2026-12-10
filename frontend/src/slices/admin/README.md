# Admin (`/admin`)

## Zweck

Werkzeuge des Betreibers: Funktionen pro Rolle freischalten (Feature-Flags), Rollen und Sperren der Benutzer, Statistik der Tester, unpassende Einträge der gemeinsamen Listen ausblenden oder entfernen, Update-Prüfung (vorbereitet).

## User Stories

| ID | User Story | Status |
|---|---|---|
| ADM-1 | Als Admin möchte ich Funktionen (Itemboard, Monster, Seite anordnen) pro Rolle freischalten, damit Tester neue Funktionen zuerst sehen. | umgesetzt |
| ADM-2 | Als Admin möchte ich einem Benutzer die Rolle USER, TESTER oder ADMIN geben. | umgesetzt |
| ADM-3 | Als Admin möchte ich einen Benutzer für die gemeinsamen Listen sperren, damit er keine unpassenden Werte mehr einträgt. | umgesetzt |
| ADM-4 | Als Admin möchte ich unpassende Einträge aus den gemeinsamen Listen entfernen. | umgesetzt (nur unbenutzte Einträge) |
| ADM-5 | Als Admin möchte ich sehen, ob eine neue Version bereitsteht. | vorbereitet (keine Quelle ohne Server) |
| ADM-6 | Als Admin möchte ich die gemeinsamen Listen nach Ersteller filtern und einzelne Einträge für alle ausser dem Ersteller ausblenden, damit unpassende Werte verschwinden, ohne NPCs zu verändern. | umgesetzt (Ersteller ab V63 bekannt) |
| ADM-7 | Als Admin möchte ich pro Tester sehen, wie viele Welten, Notizen, Quests, NPCs (davon generiert) und weitere Einträge er angelegt hat. | umgesetzt |

## Regeln

- Rollen: USER, TESTER, ADMIN. Ein Admin hat jede aktive Funktion.
- Feature-Flag: „Aktiv“ aus schaltet die Funktion für alle aus. „Alle“ gibt sie jedem Benutzer. „Gruppe“ gibt sie zusätzlich einer Rolle; „nur Admins“ = keine Gruppe.
- Die Flags blenden Seiten, Links, Tour-Stationen und Menüeinträge aus. Sie schützen keine Daten: Das Backend liefert Items und Monster weiter, weil zum Beispiel die Shops Items brauchen.
- Ein Admin kann seine eigene Rolle ADMIN nicht entfernen. So bleibt immer ein Admin.
- Gemeinsame Listen: die 24 Listen der NPC-Merkmale (Namen, Aussehen, Sprechstile …). Sie haben kein owner_id und gelten für alle Benutzer.
- Ausblenden (gemeinsame Listen): Der Eintrag fehlt in Auswahllisten, Zufallswahl und Generator aller Benutzer ausser dem Ersteller. NPCs, die ihn verwenden, zeigen ihn weiter. Ein ausgeblendeter Eintrag ohne bekannten Ersteller (vor V63) fehlt für alle Benutzer. Löschen geht weiterhin nur bei unbenutzten Einträgen.
- Statistik: Anzahl der vorhandenen Zeilen pro Benutzer, gelöschte zählen nicht. „davon generiert“ (`npc.from_generator`) und „Listen-Einträge“ zählen ab V63. Der Filter zeigt zuerst nur die Tester.
- Ohne Login (lokaler Betrieb) gilt der einzige Benutzer als Admin.

## Aufbau

- `framework/api/adminGateway.js`: Endpunkte (siehe docs/API.md, Abschnitt Admin).
- `usecase/access.js`: `FEATURE`, `isAllowed`, `AccessContext`, `useAccess`.
- `usecase/sharedLists.js`: die gemeinsamen Listen, Anzeige, Suche und Filter nach Ersteller (Tests: `sharedLists.test.js`).
- `usecase/userStatistics.js`: Spalten, Filter und Summe der Statistik (Tests: `userStatistics.test.js`).
- `ui/AccessProvider.jsx`: lädt `/api/access` nach dem Login (comproot `App.jsx`).
- `ui/AccessGate.jsx`: zeigt eine Seite nur mit dem Recht (Regeln in `comproot/routeAccess.js`).
- `ui/AdminPage.jsx`: Panels Funktionen, Benutzer, Update, Statistik der Tester, Gemeinsame Listen.
