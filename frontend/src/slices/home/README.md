# Startseite (`/`)

## Zweck

Die Startseite ist die Arbeitsfläche des Spielleiters während einer Spielsitzung. Sie hat zwei Modi: **Rollenspiel** und **Kampf**. Im Modus Rollenspiel wählt der Spielleiter eine Ortschaft und sieht dort Shops, NPCs, Karte, aktive Quests, Party und Ruf. Im Modus Kampf führt er Initiative, Züge, Runden und Trefferpunkte.

## User Stories

| ID | User Story | Status |
|---|---|---|
| HOME-1 | Als Spielleiter möchte ich eine Ortschaft wählen und ihre Shop-Typen, Shops und NPCs in einer Auswahlkette sehen, damit ich während der Sitzung schnell Antworten habe. | umgesetzt |
| HOME-2 | Als Spielleiter möchte ich ein Item aus dem Inventar eines Shops verkaufen (Menge −1), damit der Bestand stimmt. | umgesetzt |
| HOME-3 | Als Spielleiter möchte ich die Karte der Ortschaft mit Markierungen sehen und bearbeiten, damit ich Orte, Shops und NPCs räumlich zeigen kann. | umgesetzt |
| HOME-4 | Als Spielleiter möchte ich die aktive Quest wählen und ihre Notiz direkt bearbeiten, damit ich den Stand der Quest festhalte. | umgesetzt |
| HOME-5 | Als Spielleiter möchte ich Trefferpunkte und Rüstungsklasse der Party sehen, damit ich den Zustand der Gruppe kenne. | umgesetzt |
| HOME-6 | Als Spielleiter möchte ich den Ruf der Gruppe bei gewählten Clans sehen, damit ich Reaktionen von NPCs ableiten kann. | umgesetzt |
| HOME-7 | Als Spielleiter möchte ich einen Kampf mit Spielern und Monstern führen (Initiative, Züge, Runden), damit ich die Reihenfolge nicht auf Papier führen muss. | umgesetzt |
| HOME-8 | Als Spielleiter möchte ich Schaden und Heilung eintragen, damit die Trefferpunkte der Spieler auch auf der Spielerseite stimmen. | umgesetzt |
| HOME-9 | Als Spielleiter möchte ich Werte von Monstern (RK, TP) aus der Monsterliste übernehmen, damit ich sie nicht abtippen muss. | offen |
| HOME-10 | Als Spielleiter möchte ich einen laufenden Kampf auf einem anderen Gerät fortsetzen, damit ich das Gerät wechseln kann. | offen |
| HOME-11 | Als Spielleiter möchte ich in der grossen Karte eine Markierung oder ein Gebiet in der Liste links anklicken und es auf der Karte hervorgehoben sehen, damit ich es auf einer vollen Karte sofort finde. | umgesetzt |

## Bedienung

Modus wechseln:

- Die Knöpfe **Rollenspiel** und **Kampf** stehen in der Navigation links vom Zahnrad. Sie erscheinen nur auf der Startseite (`HomeModeSwitch`).
- Der Modus bleibt nach dem Neuladen erhalten (Browser-Speicher, Schlüssel `home.mode`).

Modus Rollenspiel, Anordnung:

- Zahnrad-Menü, "Startseite anordnen": Panels ziehen und in der Grösse ändern, "Speichern" legt das Layout je Benutzer in der Datenbank ab (Slice `layout`, siehe dessen README).
- Unter 700 px Breite (Handy) stehen die Panels in einer Spalte untereinander.

Modus Rollenspiel, Ortschaft und Shops:

- **Ortschaften** (mit gewählter Ortschaft: **Wechseln**) öffnet einen Suchdialog mit Städten und Dörfern. Die Auswahl setzt die Ortschaft. Ein Haken markiert die gewählte Ortschaft.
- Unter dem Namen stehen die zuletzt gewählten Ortschaften (höchstens 4, ohne die aktuelle). Ein Klick wechselt direkt. Der Browser speichert nur die Ids (`recentLocationIds`); Namen kommen frisch vom Server, gelöschte Orte fallen weg.
- Die Listen zeigen von links nach rechts: Shop-Typen der Ortschaft, Shops dieses Typs, Mitarbeiter oder Kunden des Shops.
- Der Knopf über der NPC-Liste wechselt zwischen **Mitarbeiter** und **Kunden**.
- Ein Klick auf einen NPC zeigt Bild, Steckbrief mit Flagge und Werte. Ein Doppelklick öffnet die NPC-Detailseite.
- Ein Doppelklick auf einen Shop öffnet die Shop-Seite (`/shops/{id}`).
- Das Shop-Inventar zeigt die Items des gewählten Shops. Ein Klick wählt ein Item. Der Knopf **−1 Menge** verringert den Bestand im Backend.
- Ortschaft, Shop-Typ, Shop und NPC bleiben nach dem Neuladen gewählt (Browser-Speicher).
- Eine andere Ortschaft leert Shop-Typ, Shop, NPC und Item. Ein anderer Shop-Typ leert Shop, NPC und Item. Dieselbe Auswahl noch einmal ändert nichts.

Modus Rollenspiel, Karte (Komponente aus dem Slice `world`, Details in [KARTE.md](../../../../docs/KARTE.md)):

- Die kleine Karte zeigt die Markierungen der Ortschaft. Ein Klick auf eine Markierung mit Shop wählt Shop-Typ und Shop. Ein Klick auf eine Markierung mit NPC zeigt den NPC im Steckbrief.
- **+ Markierung** und danach ein Klick auf die Karte setzt eine neue Markierung. Die grosse Karte öffnet sich mit dem Formular.
- **Grosse Karte** und **Details** öffnen die Arbeitsfläche mit Liste, Karte, Details und Formular.
- Hervorheben (grosse Karte): Ein Klick auf eine Markierung oder ein Gebiet in der Liste links wählt das Element und hebt es auf der Karte hervor (pulsierender Ring, beim Gebiet leuchtender Rand). Die Karte verschiebt sich, bis das Element sichtbar ist, und zoomt bei Bedarf heraus. Ein zweiter Klick auf denselben Eintrag, ein Klick auf die Karte oder Esc beendet das Hervorheben. Auf dem Handy steht die Karte zwischen Details und Liste und rollt nach dem Klick ins Bild.
- **Namen** blendet die Beschriftungen aus. **Filter: … ✕** hebt einen Filter auf.
- Zoom: Strg + Mausrad, Knöpfe +, − und ⤢. Eine vergrösserte Karte lässt sich mit gedrückter Maustaste verschieben.
- Drag and Drop: Im Bearbeiten-Modus und bei einer neuen Markierung lässt sich die Markierung auf der Karte ziehen.
- Ohne Kartenbild der Ortschaft erscheint "Keine Karte verfügbar".

Modus Rollenspiel, Quests, Party und Ruf:

- Die Questliste zeigt die aktiven Quests. Ein Klick wählt die aktive Quest und zeigt ihre Beschreibung.
- Das Notizfeld daneben speichert die Notiz der aktiven Quest.
- Die Party-Übersicht zeigt Name, RK und Trefferpunkte. Die Auswahl filtert nach Party. **Aktualisieren** lädt alle Mitglieder mit D&D-Beyond-Link neu. Ein Doppelklick öffnet die Spielerseite des Charakters.
- Die Rufleisten zeigen den Ruf bei gewählten Clans (nur lesen). **+ Parteien bearbeiten** wählt die Clans, **Fertig** schliesst die Auswahl. Änderungen am Ruf erfolgen auf der Rufseite.

Modus Kampf (Frontend-Slice `combat`, Ablauf in [KAMPF.md](../../../../docs/KAMPF.md)):

- **Spieler:** Party wählen und **Übernehmen** drücken.
- **Monster:** Name (mit Vorschlägen aus der Monsterliste), Anzahl, optional RK, TP und Initiative-Bonus eingeben, **Hinzufügen** drücken. Gleiche Monster bekommen Nummern ("Goblin 1", "Goblin 2").
- **Initiative:** Wert je Teilnehmer eintragen. **Fehlende Initiative würfeln** würfelt W20 plus Bonus für Monster ohne Wert. **×** entfernt einen Teilnehmer.
- **Kampf starten**, **Nächster Zug**, **Zurück** wechseln den Zug und zählen die Runden.
- Bei gleicher Initiative ordnen die Pfeile ▲ ▼ die Teilnehmer. Die Pfeile sind nur bei Gleichstand aktiv.
- **Trefferpunkte:** Zahl eingeben, Enter oder **−** zieht Schaden ab, **+** heilt. Spieler-TP gehen an das Backend. Monster-TP gelten nur im Kampf; ein Monster mit 0 TP ist besiegt.
- **Kampf beenden** fragt nach und entfernt die Monster. Die Spieler bleiben ohne Initiative.

## Aufbau im Frontend

Die Startseite setzt sich vor allem aus Komponenten anderer Slices zusammen. Der Slice `home` enthält nur Seite, Moduswechsel und Auswahlkette.

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/` auf `HomePage` |
| `ui/HomePage.jsx` | UI | Seite; wählt `RoleplayBoard` oder `CombatBoard` nach Modus; Raster mit 100 Spalten (Gridstack) |
| `ui/HomeModeSwitch.jsx` | UI | Knöpfe Rollenspiel/Kampf in der Navigation (eingebunden in `comproot/App.jsx`) |
| `usecase/useHomeMode.js` | UseCase | Gemeinsamer Modus für Navigation und Seite, gespeichert unter `home.mode` |
| `usecase/useHomeSelection.js` | UseCase | Auswahlkette Ortschaft, Shop-Typ, Shop, NPC; Mitarbeiter/Kunden; Item-Menge −1 |
| `adapter/homeConverter.js` | Adapter | Shop-Typen und Shops einer Ortschaft (reine Funktionen) |
| `../combat/ui/CombatBoard.jsx` | UI | Kampfmodus: Spieler, Monster, Initiative-Reihenfolge |
| `../combat/usecase/combat.js` | UseCase | Kampfregeln als reine Funktionen (Reihenfolge, Züge, Runden, Nummern, Monster-TP) |
| `../combat/usecase/useCombat.js` | UseCase | Kampfzustand im Browser-Speicher (`combat.state`) |
| `../world/ui/LocationMap.jsx` | UI (Slice world) | Karte mit Markierungen |
| `../world/ui/LocationSelectorModal.jsx` | UI (Slice world) | Suchdialog für Ortschaften |

Weitere eingebundene Komponenten: `npc` (Bild, Steckbrief, Werte), `shop` (`ShopInventorySelect`), `players` (`PartyOverview`, `HitPointBar`), `quest` (`ActiveQuestPanel`, `ActiveQuestNotes`), `reputation` (`ReputationSliders`).

## Backend und API

Es gibt keinen Backend-Slice `home` und keinen Backend-Slice `combat`. Die Seite verwendet Endpunkte anderer Slices.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/locations` | Ortschaften für den Suchdialog und das Kartenbild (`locationMap`) |
| GET | `/api/shops` | Alle Shops (Filter nach Ortschaft und Typ im Frontend) |
| GET | `/api/shops/{id}/employees` | Mitarbeiter des Shops |
| GET | `/api/shops/{id}/customers` | Kunden des Shops |
| GET | `/api/shop-items/by-shop/{shopId}` | Inventar des Shops |
| PUT | `/api/shop-items/{id}/quantity` | Menge eines Items ändern (−1) |
| GET | `/api/npcs/{id}` | NPC nach Klick auf eine Kartenmarkierung |
| GET | `/api/npcs` | Suche nach NPCs im Markierungsformular (Seiten) |
| GET, POST | `/api/locations/{locationId}/markers` | Markierungen lesen, anlegen |
| PUT, DELETE | `/api/markers/{id}` | Markierung ändern, löschen |
| PUT | `/api/markers/{id}/note` | Notiz der Markierung |
| GET | `/api/quests/active` | Aktive Quests |
| PUT | `/api/quests/{id}/notes` | Notiz der aktiven Quest |
| GET | `/api/player-characters` | Spielercharaktere (Party-Übersicht, Kampf) |
| PUT | `/api/player-characters/{id}/hit-points` | Trefferpunkte eines Spielers (Kampf) |
| GET | `/api/parties` | Partys |
| POST | `/api/parties/{id}/refresh` | Party von D&D Beyond neu laden |
| GET | `/api/clans` | Clans für die Rufanzeige |
| GET | `/api/reputations` | Ruf der Gruppe |
| GET | `/api/monsters` | Monsterliste (Namensvorschläge im Kampf) |

Backend-Slices und wichtige Interactors: `shop` (`ShopInteractor`, `ShopItemInteractor`), `npc` (`NpcQueryInteractor`), `world` (`LocationInteractor`, `MapMarkerInteractor`), `quest` (`QuestInteractor`), `player` (`PlayerCharacterInteractor`, `PartyInteractor`), `reputation` (`ReputationInteractor`), `monster`, `clan`.

Pfadkonvention und Details: [API.md](../../../../docs/API.md).

## Daten

- Ortschaften und Shops: `location`, `city`, `village`, `shop`, `shop_type`, `shop_items`, `shop_relations` (Baseline V1; Besitzer `owner_id` ab V5 und V7).
- Karte: `map_marker` (V16, V17 Flagge als Text, V20 `note_source`), Notizen in `worldnotes_note`.
- Quests: `quest` (V6 Ort über `location.id`, V15 `is_main_quest`).
- Spieler und Partys: `player_character` (V8), `party` (V12).
- Ruf: `reputation`, `reputation_event` (V9, Skala -1000 bis 1000 ab V11).
- Der Kampf speichert nichts in der Datenbank. Der Zustand liegt nur im Browser (`combat.state`).

Übersicht der Migrationen: [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- Frontend: keine. Es gibt keine Tests für `home` und `combat`, obwohl `combat.js` reine Funktionen enthält.
- Backend (betroffene Slices): `MapMarkerInteractorTest`, `ShopItemInteractorTest`, `PartyAndInventoryTest`, `ReputationInteractorTest`, `ReputationRulesTest`.
- Skripte: `backend/database/migration-test/run-player-test.sh` (Trefferpunkte setzen), `run-reputation-test.sh`, `run-tenant-test.sh` (Mandantentrennung Shops).

## Offene Punkte

- Der Kampf gilt nur auf einem Gerät und in einem Browser (`localStorage`). Das Backend speichert nur die TP der Spieler.
- Die Monsterliste hat keine RK und TP. Der Spielleiter trägt die Werte von Hand ein ([KAMPF.md](../../../../docs/KAMPF.md)).
- Der Suchdialog zeigt nur Städte und Dörfer. Andere Orte (`site`, V15) erscheinen dort nicht.
- Die Schnellwahl der Ortschaften gilt je Browser (`localStorage`), nicht je Benutzer.
- Der gespeicherte NPC ist das ganze Objekt (`selectedNpc`), nicht nur die Id. Nach Änderungen an anderer Stelle kann der Steckbrief veraltete Werte zeigen, bis der NPC neu gewählt wird.
- Fehler beim Laden der NPCs und beim Ändern der Item-Menge erscheinen nur in der Browser-Konsole.
- Nur der Modus Rollenspiel lässt sich anordnen, der Modus Kampf nicht.
