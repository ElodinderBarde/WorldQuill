# Ruf (`/reputation`)

Verwandte Dokumente: [API](../../../../docs/API.md) (Abschnitt "Ruf"), [Architektur](../../../../ARCHITEKTUR.md) (Abschnitt "Rufsystem"), [Datenbank](../../../../docs/DATENBANK.md).

## Zweck

Die Seite zeigt den Ruf der Gruppe und jedes Spielercharakters bei Clans, politischen Fraktionen und Religionen. Der Spielleiter ändert einen Ruf mit Grund und sieht vorher alle Wirkungen. Eine Änderung breitet sich über die Beziehungen zwischen Clans aus. Der Spielleiter pflegt diese Beziehungen und die Zuordnung der Clans zu Fraktionen auf derselben Seite.

## User Stories

| ID | User Story | Status |
|---|---|---|
| REP-1 | Als Spielleiter möchte ich den Ruf der Gruppe und jedes Charakters bei allen Clans und Fraktionen in einer Tabelle sehen, damit ich Reaktionen von NPCs einschätzen kann. | umgesetzt |
| REP-2 | Als Spielleiter möchte ich einen Ruf mit Betrag und Grund ändern, damit ich Folgen von Taten festhalte. | umgesetzt |
| REP-3 | Als Spielleiter möchte ich vor dem Anwenden alle Wirkungen sehen, auch auf verbündete und verfeindete Clans, damit ich keine ungewollten Änderungen mache. | umgesetzt |
| REP-4 | Als Spielleiter möchte ich den Verlauf eines Rufs mit Gründen sehen, damit ich weiss, wie ein Wert entstanden ist. | umgesetzt |
| REP-5 | Als Spielleiter möchte ich Beziehungen zwischen Clans festlegen, damit sich eine Änderung richtig ausbreitet. | umgesetzt |
| REP-6 | Als Spielleiter möchte ich die Beziehungen als Grafik sehen, damit ich die politische Lage überblicke. | umgesetzt |
| REP-7 | Als Spielleiter möchte ich Clans einer Fraktion oder Religion zuordnen, damit Grafik und Filter die Struktur zeigen. | umgesetzt |
| REP-8 | Als Spielleiter möchte ich die Tabelle nach Name, Art, Fraktion und vorhandenem Ruf filtern, damit ich in grossen Welten schnell finde. | umgesetzt |
| REP-9 | Als Spielleiter möchte ich eine einzelne falsche Buchung im Verlauf löschen, damit ich einen Fehler korrigiere, ohne den ganzen Ruf zu verlieren. | umgesetzt |
| REP-10 | Als Spielleiter möchte ich die Knoten der Grafik verschieben, und die Anordnung soll erhalten bleiben, damit die Grafik meiner Vorstellung der Welt entspricht. | umgesetzt |
| REP-11 | Als Spielleiter möchte ich einen Clan mit einer Fraktion oder Religion gleichsetzen, damit doppelt angelegte Gruppen in der Grafik nur einmal erscheinen. | umgesetzt |

## Bedienung

- Tabelle "Ruf" (oben links):
  - Zeilen: Clans, Fraktionen, Religionen und alte Einträge (Partei als Text oder an einen Ort gebunden, grau markiert).
  - Spalten: "Gruppe" und je Spielercharakter eine Spalte.
  - Zelle: Wert und Farbe der Stufe. "·" bedeutet: noch kein Ruf. Klick wählt die Zelle.
  - Filter: Textfeld "Name suchen", Schaltflächen Alle, Clans, Fraktionen, Religionen, Alte, Auswahl einer Fraktion (mit ihren Clans), Kontrollkästchen "nur mit Ruf". Die Schaltfläche "n von m ✕" hebt den Filter auf.
- "Ruf ändern" (oben rechts):
  - Zeigt die gewählte Zelle mit aktuellem Wert und Stufe.
  - Schnellwerte −100, −50, −10, −1, +1, +10, +50, +100 oder freie Zahl.
  - Feld "Grund" (höchstens 255 Zeichen).
  - Kontrollkästchen "Auswirkung auf verbündete und verfeindete Clans" (nicht bei Fraktionen).
  - Die Vorschau lädt automatisch bei jeder Änderung von Betrag, Grund oder Ausbreitung: vorher, nachher, Änderung und neue Stufe je betroffener Partei.
  - "Anwenden" speichert. Die Schaltfläche ist nur mit Vorschau aktiv.
  - Alte Einträge ohne Clan kann der Benutzer nicht ändern.
- "Beziehungen zwischen Clans" (Mitte links):
  - Liste der Beziehungen. Das Auswahlfeld ändert die Art sofort (Verbündet, Freundlich, Neutral, Rivalisierend, Verfeindet). Daneben der Anteil in Prozent und der alte Freitext. "Entfernen" löscht die Beziehung.
  - Formular: Clan, Beziehung, anderer Clan, Notiz, "Hinzufügen". Gleiche Clans sind gesperrt.
- "Verlauf" (Mitte rechts): Änderungen der gewählten Zelle, neueste zuerst, mit Betrag, neuem Wert, Grund und Zeitpunkt. Folgeänderungen aus der Ausbreitung sind markiert. "Eintrag entfernen" löscht den Ruf mit Verlauf (mit Rückfrage). "✕" in einer Zeile löscht nur diese Buchung (mit Rückfrage). Folgebuchungen bei verbundenen Clans werden mitgelöscht. Danach rechnet das Backend die Werte aus den restlichen Buchungen neu (mit den Grenzen −1000 bis 1000).
- "Beziehungen als Grafik" (unten links): SVG mit Clans, Fraktionen und Religionen. Mauszeiger auf einem Knoten hebt seine Nachbarn hervor. Klick wählt in der Tabelle die Zelle "Gruppe" dieser Zeile. Verdeckt der Filter die Zeile, hebt die Seite den Filter auf. Ziehen verschiebt einen Knoten (Maus, Stift oder Finger); auf einem Knoten mit Fokus verschieben die Pfeiltasten um 10 Einheiten. Die Position wird sofort pro Benutzer gespeichert. "Anordnung zurücksetzen" (mit Rückfrage) stellt die automatische Anordnung für alle Knoten wieder her.
- "Clans und Fraktionen" (unten rechts): je Clan ein Auswahlfeld für die Fraktion. Eine Änderung speichert sofort. Die Spalte "Gleich" setzt Clan und Fraktion oder Religion gleich (mit Rückfrage): Die Grafik zeigt dann nur einen Knoten, und die Beziehungen des Clans hängen an diesem Knoten. Technisch wird der Clan zum Kern-Clan der Fraktion (wie "Clan zusammenführen" im Welt-Baum). Seine Notiz wird an die Notiz der Fraktion angehängt. Lösen stellt die Notiz nicht wieder her. Eine Fraktion hat höchstens einen Kern-Clan; die Checkbox der übrigen Clans ist dann gesperrt.
- Das Raster ist statisch. Tastenkürzel und Kontextmenüs gibt es nicht. Drag and Drop gibt es nur in der Grafik.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/ReputationPage.jsx` | UI | Seite, Raster mit sechs Bereichen |
| `ui/ReputationMatrix.jsx` | UI | Tabelle Parteien x Gruppe/Charaktere |
| `ui/ReputationFilter.jsx` | UI | Filter der Tabelle |
| `ui/ReputationChangePanel.jsx` | UI | Änderung mit Vorschau |
| `ui/ReputationHistory.jsx` | UI | Verlauf, Buchung oder Eintrag entfernen |
| `ui/ClanRelationEditor.jsx` | UI | Beziehungen zwischen Clans |
| `ui/RelationGraph.jsx` | UI | Grafik der Beziehungen (SVG) |
| `ui/useNodeDrag.js` | UI | Knoten ziehen (Pointer Events, Klick oder Ziehen) |
| `usecase/graphLayout.js` | Use Case | Gespeicherte Positionen anwenden, begrenzen, Request-Körper, Pfeiltasten (rein) |
| `usecase/useGraphLayout.js` | Use Case | Positionen laden, speichern, zurücksetzen |
| `ui/ClanFactionPanel.jsx` | UI | Clan einer Fraktion zuordnen |
| `ui/ReputationSliders.jsx` | UI | Schieberegler für die Startseite (nicht auf dieser Seite) |
| `usecase/useReputation.js` | Use Case | Zustand: Laden, Auswahl, Vorschau, Anwenden, Beziehungen, Fraktionen |
| `usecase/reputationMatrix.js` | Use Case | Zeilen, Spalten, Auswahl, Request-Körper (rein) |
| `usecase/reputationFilter.js` | Use Case | Filterregeln (rein) |
| `usecase/relationGraph.js` | Use Case | Layout der Grafik (rein, Kreise innen und aussen) |
| `usecase/reputationSliders.js`, `usecase/useHomeReputation.js` | Use Case | Ruf auf der Startseite |
| `adapter/reputationView.js` | Adapter | Texte der Stufen und Beziehungen, CSS-Klassen |
| `framework/api/reputationGateway.js` | Framework | `/api/reputations`, `/api/clan-relations`, `/api/factions` |

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/reputations` | Alle Ruf-Einträge des Benutzers |
| GET | `/api/reputations/{id}/events` | Verlauf eines Eintrags, neuester zuerst |
| POST | `/api/reputations/changes/preview` | Wirkungen einer Änderung, ohne Speichern. Body `{ reputationId, clanId, factionId, playerCharacterId, change, reason, spread }` |
| POST | `/api/reputations/changes` | Änderung speichern mit Verlauf |
| DELETE | `/api/reputations/{id}` | Ruf-Eintrag entfernen |
| DELETE | `/api/reputations/events/{eventId}` | Eine Buchung mit ihren Folgebuchungen entfernen, Werte neu berechnen |
| GET | `/api/clan-relations` | Beziehungen zwischen Clans mit Anteil in Prozent |
| PUT | `/api/clan-relations` | Beziehung anlegen oder ersetzen (eine je Clan-Paar) |
| DELETE | `/api/clan-relations/{a}/{b}` | Beziehung entfernen |
| GET | `/api/factions` | Fraktionen (Slice `world`, `FactionController`) |
| PUT | `/api/factions/clans/{clanId}` | Clan einer Fraktion zuordnen (Slice `world`) |
| GET | `/api/clans` | Clans (Slice `clan`) |
| GET | `/api/player-characters` | Spalten der Tabelle (Slice `player`) |

Backend-Slice: `slices/reputation`. Controller: `ReputationController`, `ClanRelationController`. Interactors: `ReputationInteractor` (Vorschau und Anwenden, Verlauf mit Verweis auf die Ursache), `ClanRelationInteractor`. Fachregeln in `reputation/entity`: `Reputation` (Grenzen −1000 bis 1000), `ReputationTier`, `ClanRelation`, `ReputationSpread` (ein Schritt, beide Richtungen, die stärkere Beziehung gewinnt).

Regeln laut Code:

- Stufen (Untergrenze): Verhasst ab −1000, Feindselig ab −599, Neutral ab −199, Freundlich ab 200, Geachtet ab 600, Verehrt ab 900.
- Ausbreitung: Verbündet 50 %, Freundlich 25 %, Neutral 0 %, Rivalisierend −25 %, Verfeindet −50 %.

## Daten

- V9: `reputation.player_character_id` (NULL = Gruppe), Tabelle `reputation_event` (Verlauf mit Ursache), `reputation_conflict.relation` (ALLY bis ENEMY, aus altem Freitext abgeleitet).
- V11: Skala −1000 bis 1000 statt −100 bis 100. Bestehende Werte und Verlauf mal 10.
- V19: `reputation.faction_id` (Ruf mit einer Fraktion, ON DELETE CASCADE).
- V7: `owner_id` für `reputation` und `reputation_conflict`.
- Weitere Tabellen: `npc_clan` (Clans, `faction_id` aus V15), `faction` (V15, `kind` aus V18).

## Tests

- Backend Unit-Tests: `ReputationRulesTest` (4 Tests: Grenzen, Stufen, Ausbreitung in beide Richtungen, kleine Änderung ohne Ausbreitung), `ReputationInteractorTest` (5 Tests: Vorschau ohne Speichern, Anwenden mit Verlauf, ohne Ausbreitung, ungültige Änderungen).
- Integrationstest: `backend/database/migration-test/run-reputation-test.sh` (nach `run-migration-test.sh`).
- Frontend: keine.

## Offene Punkte

- [API.md](../../../../docs/API.md) (Abschnitt "Ruf") und [ARCHITEKTUR.md](../../../../ARCHITEKTUR.md) (Abschnitt "Rufsystem") nennen noch die Skala −100 bis 100 und die alten Stufengrenzen. Code und V11 verwenden −1000 bis 1000.
- [API.md](../../../../docs/API.md) nennt im Body der Änderung kein Feld `factionId`. Das Frontend sendet es für Fraktionszeilen.
- Ruf mit Fraktionen breitet sich nicht aus. Fraktionen haben keine Beziehungen.
- Alte Einträge (Partei als Text oder an einen Ort gebunden) kann der Benutzer nur ansehen und löschen, nicht ändern.
- Die Vorschau lädt bei jeder Eingabe im Feld "Grund" erneut, ohne Verzögerung (kein Debounce).
- Die Seite verwendet die Backend-Tabelle `reputation_conflict` für die Beziehungen. Der alte generische Endpunkt `/api/reputation-conflicts` ist ersetzt.
