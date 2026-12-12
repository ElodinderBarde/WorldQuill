# Admin (`/admin`)

## Zweck

Werkzeuge des Betreibers: Funktionen pro Rolle freischalten (Feature-Flags), Rollen und Sperren der Benutzer, Statistik der Tester, unpassende Einträge der gemeinsamen Listen ausblenden oder entfernen, Ladentypen und ihre Positionen pflegen, Update-Prüfung (vorbereitet).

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
| ADM-8 | Als Admin möchte ich die Ladentypen anlegen, umbenennen und entfernen, damit alle Benutzer passende Typen wählen. | umgesetzt (Entfernen nur bei unbenutzten Typen) |
| ADM-9 | Als Admin möchte ich pro Ladentyp die Positionen festlegen, die er einstellt, und die Positionen selbst pflegen, damit der Generator passendes Personal erzeugt. | umgesetzt |

## Regeln

- Rollen: USER, TESTER, ADMIN. Ein Admin hat jede aktive Funktion.
- Feature-Flag: „Aktiv“ aus schaltet die Funktion für alle aus. „Alle“ gibt sie jedem Benutzer. „Gruppe“ gibt sie zusätzlich einer Rolle; „nur Admins“ = keine Gruppe.
- Die Flags blenden Seiten, Links, Tour-Stationen und Menüeinträge aus. Sie schützen keine Daten: Das Backend liefert Items und Monster weiter, weil zum Beispiel die Shops Items brauchen.
- Ein Admin kann seine eigene Rolle ADMIN nicht entfernen. So bleibt immer ein Admin.
- Gemeinsame Listen: die 24 Listen der NPC-Merkmale (Namen, Aussehen, Sprechstile …). Sie haben kein owner_id und gelten für alle Benutzer.
- Ausblenden (gemeinsame Listen): Der Eintrag fehlt in Auswahllisten, Zufallswahl und Generator aller Benutzer ausser dem Ersteller. NPCs, die ihn verwenden, zeigen ihn weiter. Ein ausgeblendeter Eintrag ohne bekannten Ersteller (vor V63) fehlt für alle Benutzer. Löschen geht weiterhin nur bei unbenutzten Einträgen.
- Statistik: Anzahl der vorhandenen Zeilen pro Benutzer, gelöschte zählen nicht. „davon generiert“ (`npc.from_generator`) und „Listen-Einträge“ zählen ab V63. Der Filter zeigt zuerst nur die Tester.
- Ladentypen und Positionen gelten für alle Benutzer (allgemeine Positionen: `shop_employee` mit `owner_id` NULL, seit V66). Daneben legt jeder Benutzer eigene Positionen an (Einstellungen, „Positionen“); sie erscheinen hier nicht. Namen werden getrimmt; ein Name darf nur einmal vorkommen, Gross-/Kleinschreibung und Akzente zählen nicht („Kräuterhaus“ = „krauterhaus“). Ladentyp höchstens 45, Position höchstens 50 Zeichen.
- Ladentyp entfernen: nur, wenn kein Laden und keine Siedlungsregel (aller Benutzer) ihn verwendet. Sonst antwortet das Backend 409 mit der Anzahl. Es verschiebt keine Läden auf einen anderen Typ, weil die Läden anderen Benutzern gehören. Ein verwendeter Typ lässt sich umbenennen.
- Umbenennen: Läden und Regeln behalten den Typ (Verweis über die ID). Karten-Stempel finden den Typ über den Schlüssel des Namens (klein, Umlaute als ae/oe/ue, andere Zeichen als „_“); die Seite zeigt, wenn sich der Schlüssel ändert.
- Position entfernen: nach Rückfrage; entfernt sie auch aus allen Ladentypen. Hat ein NPC (eines beliebigen Benutzers) die Position, lehnt das Backend ab (409 mit Anzahl); dann nur umbenennen.
- Ein Ladentyp ohne Position bekommt beim Veröffentlichen einer Karte kein Personal (Hinweis im Bericht). Der Filter „Ohne Position“ zeigt diese Typen.
- Ohne Login (lokaler Betrieb) gilt der einzige Benutzer als Admin.

## Aufbau

- `framework/api/adminGateway.js`: Endpunkte (siehe docs/API.md, Abschnitt Admin).
- `usecase/access.js`: `FEATURE`, `isAllowed`, `AccessContext`, `useAccess`.
- `usecase/sharedLists.js`: die gemeinsamen Listen, Anzeige, Suche und Filter nach Ersteller (Tests: `sharedLists.test.js`).
- `usecase/userStatistics.js`: Spalten, Filter und Summe der Statistik (Tests: `userStatistics.test.js`).
- `usecase/shopCatalog.js`: Suche, Filter „Ohne Position“, Positionen eines Typs, Stempel-Schlüssel (Tests: `shopCatalog.test.js`).
- `ui/AccessProvider.jsx`: lädt `/api/access` nach dem Login (comproot `App.jsx`).
- `ui/AccessGate.jsx`: zeigt eine Seite nur mit dem Recht (Regeln in `comproot/routeAccess.js`).
- `ui/AdminPage.jsx`: Panels Funktionen, Benutzer, Update, Statistik der Tester, Gemeinsame Listen, Ladentypen und Positionen.
- `ui/ShopCatalogPanel.jsx`: Ladentypen (Liste mit Suche, gewählter Typ mit Positionen als Chips und Feld mit Vorschlägen) und Positionen.
- `ui/useChange.js`: führt eine Änderung aus und hält ihren Fehler.
- Backend: `slices/settlement` (`ShopTypeAdminInteractor`, `JdbcShopTypeAdminGateway`, `ShopTypeAdminController`).
