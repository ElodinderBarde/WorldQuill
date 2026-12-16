# Shops (`/shops`, `/shops/:shopId`)

Die Slice hat zwei Seiten: die Shop-Übersicht und die Shop-Detailseite. Die Navigation zeigt den Eintrag "Shops" (`/shops`).
Die alte Bedienungsanleitung [Bedienungsanleitung ShopSeite.md](../../../../Dokumente/Bedienungsanleitung%20ShopSeite.md) beschreibt den Ablauf im Kern noch richtig (Doppelklick, Preset, Item hinzufügen, "+ Element"/"- Element"). Bilder und Layout sind nicht mehr aktuell.

## Shop-Übersicht (`/shops`)

### Zweck

Der Spielleiter sieht alle Shops seiner Welt in einer Liste. Er filtert die Liste nach Welt, Fraktion, Art und Ortschaft sowie nach Shoptyp, legt neue Shops an und bearbeitet die Notiz eines Shops. Ein Doppelklick öffnet die Detailseite des Shops.

### User Stories

| ID | User Story | Status |
|---|---|---|
| SHOP-1 | Als Spielleiter möchte ich alle meine Shops mit Typ und Ortschaft sehen, damit ich schnell einen passenden Laden finde. | umgesetzt |
| SHOP-2 | Als Spielleiter möchte ich die Shops nach Welt, Fraktion, Art, Ortschaft und Shoptyp filtern, damit die Liste übersichtlich bleibt. | umgesetzt |
| SHOP-3 | Als Spielleiter möchte ich einen neuen Shop mit Name, Ortschaft, Typ und Notiz anlegen, damit ich spontan neue Läden in die Welt setzen kann. | teilweise |
| SHOP-4 | Als Spielleiter möchte ich die Notiz eines ausgewählten Shops direkt in der Übersicht bearbeiten, damit ich keine Seite wechseln muss. | umgesetzt |
| SHOP-5 | Als Spielleiter möchte ich mit einem Doppelklick die Detailseite eines Shops öffnen, damit ich Bestand und Personal sehe. | umgesetzt |
| SHOP-6 | Als Spielleiter möchte ich einen Shop in einem Dorf anlegen, damit auch kleine Ortschaften Läden haben. | umgesetzt |
| SHOP-7 | Als Spielleiter möchte ich einen Shop löschen, damit ich alte Läden entfernen kann. | offen |

Hinweise zu den Stories:
- SHOP-3 "teilweise": Der neue Shop erscheint erst nach einem Neuladen der Seite in der Liste (`useShops().reload` wird nach dem Anlegen nicht aufgerufen).
- SHOP-6: Filter und Formular bieten alle Ortschaften an (Städte, Dörfer, andere Orte und neue Arten), Quelle `GET /api/maps/places`.
- SHOP-7: Das Backend hat `DELETE /api/shops/{id}`. Die Seite verwendet diesen Endpunkt nicht.

### Bedienung

Filter (oben links):
- Vier Auswahlfelder grenzen den Ort ein, in dieser Reihenfolge: "Welt", "Fraktion", "Art", "Ortschaft". Die leere Wahl ("Alle Welten", "Alle Fraktionen", "Alle Arten", "Alle Ortschaften") schränkt nicht ein.
- Jedes Feld zeigt nur Werte, die nach den Feldern davor noch vorkommen. Beispiel: Nach der Wahl einer Welt zeigt "Fraktion" nur Fraktionen mit Ortschaften in dieser Welt.
- Ändert sich ein Feld, setzt die Seite jedes spätere Feld zurück, dessen Wert nicht mehr passt. Passende Werte bleiben.
- "Ohne Welt" und "Ohne Fraktion" wählen Ortschaften ohne Welt oder ohne Fraktion. Sie stehen am Ende der Liste.
- "Art": Stadt, Dorf, Anderer Ort, Battlemap. Eine unbekannte Art erscheint mit ihrem Rohwert aus dem Backend.
- Ein Shop ohne Ortschaft erscheint nur, wenn kein Ortsfeld gewählt ist.
- "Shoptyp" wählt einen Typ. "Alle Typen" zeigt alle Shops.
- Der Filter arbeitet im Browser auf der geladenen Liste. Die reine Logik liegt in `usecase/placeFilter.js` und `adapter/placeFilterOptions.js`.

Shopliste (rechts):
- Jede Zeile zeigt Name, Typ in Klammern und Ortschaft (jede Art). Der Name kommt aus der Ortsliste, sonst aus `cityName`. `ShopDTO.locationName` ist ungeeignet: Das Backend liefert dort die URL der Ortskarte, wenn eine Karte hinterlegt ist.
- Klick wählt einen Shop. Die Notiz des Shops erscheint unten links.
- Doppelklick öffnet die Detailseite `/shops/{id}`.

Formular "Shop erstellen" (Mitte links):
- Pflichtfelder: Shopname, Ortschaft, Typ. Fehlt ein Feld, erscheint eine Meldung.
- "Ortschaft" zeigt alle Ortschaften, gruppiert nach Fraktion und Art (bei mehreren Welten auch nach Welt), wie im Karten-Assistenten (`maps/adapter/placeGroups.js`).
- Das Feld "Notizen" ist optional. Das Backend speichert den Text als Notiz des Shops.
- "Erstellen" speichert den Shop und leert das Formular.

Notiz (unten links):
- Ohne Auswahl zeigt das Feld den Hinweis "Wähle einen Shop, um Notizen zu bearbeiten."
- "Speichern" schreibt die Notiz. Eine Meldung bestätigt das Ergebnis.

Tastenkürzel, Drag and Drop und Kontextmenü: keine. Das Raster (GridStack) ist statisch.

## Shop-Detailseite (`/shops/:shopId`)

### Zweck

Der Spielleiter sieht einen Shop mit Ort, Notiz, Warenbestand, Mitarbeitenden und Kund:innen. Er füllt den Bestand aus dem Item-Katalog oder über ein Preset nach Shoptyp und ändert Mengen während des Spiels.

### User Stories

| ID | User Story | Status |
|---|---|---|
| SHOP-8 | Als Spielleiter möchte ich den Warenbestand eines Shops mit Preis, Typ, Seltenheit und Menge sehen, damit ich den Spielern das Angebot nennen kann. | umgesetzt |
| SHOP-9 | Als Spielleiter möchte ich Items aus dem Katalog gefiltert auswählen und mit Menge zum Shop hinzufügen, damit ich den Bestand gezielt fülle. | umgesetzt |
| SHOP-10 | Als Spielleiter möchte ich einen Shop über ein Preset (z. B. Taverne, Schmied) mit zufälligen passenden Items füllen, damit ich schnell einen glaubhaften Bestand habe. | umgesetzt |
| SHOP-11 | Als Spielleiter möchte ich die Menge eines Items mit "+" und "-" ändern, damit Käufe der Spieler sofort im Bestand stehen. | umgesetzt |
| SHOP-12 | Als Spielleiter möchte ich Mitarbeitende und Kund:innen des Shops sehen und per Doppelklick den NPC öffnen, damit ich die Figuren im Laden spielen kann. | umgesetzt |
| SHOP-13 | Als Spielleiter möchte ich die Notiz des Shops bearbeiten und vor ungespeicherten Änderungen gewarnt werden, damit kein Text verloren geht. | umgesetzt |
| SHOP-15 | Als Spielleiter möchte ich Innenansichten eines Shops hochladen, damit ich den Spielern den Laden zeigen kann. | umgesetzt |
| SHOP-16 | Als Spielleiter möchte ich Mitarbeitende und Kund:innen direkt im Shop zuordnen (Suche) oder neu anlegen, damit ich das Personal nicht über die NPC-Seite pflegen muss. | umgesetzt |
| SHOP-14 | Als Spielleiter möchte ich Sonderpreis oder Rabatt je Item setzen, damit Händler unterschiedliche Preise haben. | offen |

Hinweise zu den Stories:
- SHOP-14: Die Tabelle `shop_items` hat die Spalten `special_price` und `discount` (Entity `ShopItem`). Frontend und API verwenden sie nicht.

### Bedienung

Kopf (oben links):
- Zeigt Name und Ort des Shops. Ohne Daten erscheint "Bitte versuche es nochmals...".

Notiz (links):
- Textfeld mit "Speichern". Eine Meldung bestätigt das Ergebnis.
- Bei ungespeicherten Änderungen warnt der Browser beim Verlassen der Seite (`useUnsavedChangesWarning`).

Warenbestand (Mitte):
- Die Tabelle zeigt nur Items mit Menge über 0. Ohne solche Items erscheint "Das Geschäft ist zur Zeit ausverkauft."
- Klick auf eine Zeile wählt das Item und zeigt die Beschreibung. Ein zweiter Klick hebt die Auswahl auf.
- "+ Element" und "- Element" ändern die Menge des gewählten Items um 1. Die Menge wird sofort gespeichert. Die Menge sinkt nicht unter 0. Bei Menge 0 verschwindet die Zeile aus der Tabelle.
- "Preset verwenden" öffnet einen Dialog mit 20 Presets (z. B. Taverne, Alchemist, Schmied, Schwarzmarkt). Das Preset wählt zufällig passende Items nach Typ und Seltenheit aus dem Katalog und fügt sie hinzu.
- "Item hinzufügen" öffnet einen Dialog mit dem Item-Katalog. Der Filter ist derselbe wie auf dem Itemboard (Buch, Typ, Seltenheit, Sortierung). Checkbox wählt ein Item (Menge 1), das Feld "Menge" ändert die Menge, Klick auf eine Zeile zeigt die Beschreibung. "Ausgewählte Items hinzufügen" speichert.
- Nach dem Schliessen eines Dialogs lädt die Tabelle neu.

Mitarbeitende (links unten) und Kund:innen (rechts):
- Jeder Eintrag lässt sich aufklappen: Geschlecht, Volk, Alter, Position.
- Doppelklick öffnet die NPC-Detailseite.
- "+" neben dem Titel öffnet die Zuordnung, "−" schliesst sie:
  - Auswahlfeld "Rolle" (Positionen oder Kundentypen), Suchfeld "NPC suchen" (Vor- oder Nachname, ab dem ersten Zeichen). Eigene Positionen tragen den Zusatz "(eigene)".
  - Bei Mitarbeitenden: "+ eigene Position" legt eine eigene Position an und wählt sie (`ui/OwnPositionQuickAdd.jsx`).
  - Klick auf "+ Name" ordnet den NPC mit der Rolle dem Shop zu. Ohne Rolle sind die Treffer gesperrt. NPCs der Liste erscheinen nicht als Treffer.
  - Ein NPC hat genau einen Arbeitsplatz. Die Zuordnung verschiebt ihn aus seinem alten Shop. Der Aufenthaltsort bleibt.
  - "Neuer NPC …" öffnet `/npc/create` mit Ort, Shoptyp, Shop und Rolle (Mitarbeiter oder Kunde) vorausgefüllt.
- "✕" im Eintrag entfernt den NPC aus dem Shop. Der NPC bleibt bestehen.

Tastenkürzel, Drag and Drop und Kontextmenü: keine. Das Raster setzt `staticGrid: false`, aber Ziehen und Grössenänderung bleiben über `disableDrag`/`disableResize` gesperrt. Ob Elemente verschiebbar sein sollen, ist unklar.

Interieur: Das Panel "Interieur" der Detailseite zeigt die Stockwerke des Shops als Liste (Slice `gallery`, Thema `SHOP_INTERIOR`; ein Bild pro Stockwerk).
- Ein Klick auf den Namen öffnet das Stockwerk direkt in der grossen Karte (Markierungen, Gebiete, Reiter der übrigen Stockwerke, „Weltkarte“). Schliessen führt zur Liste zurück; dort im Kartenfenster hochgeladene Stockwerke erscheinen danach in der Liste.
- "▲" und "▼" ändern die Reihenfolge. Sie gilt auch für die Reiter der Karte. Das erste Stockwerk ist das Stockwerk, das die Karte ohne Auswahl zeigt (Doppelklick auf eine Markierung mit Shop).
- "✎" benennt ein Stockwerk um (leer: "Stockwerk n" nach der Position). "✕" löscht es mit Rückfrage; seine Markierungen und Gebiete gehen mit.
- "+ Stockwerk" lädt Bilder hoch, mit optionalem Namen. Ein neues Stockwerk kommt ans Ende.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Routen `/shops` und `/shops/:shopId` |
| `framework/api/shopGateway.js` | Framework | HTTP-Aufrufe für Shops, Shoptypen, Shop-Items, Personal |
| `adapter/shopConverter.js` | Adapter | ShopDTO zu ViewModel, Ortsname eines Shops, Optionen für Typ, Menge |
| `adapter/placeFilterOptions.js` | Adapter | Optionen der Felder Welt, Fraktion, Art, Ortschaft; Bezeichnung der Art (rein) |
| `usecase/useShops.js` | UseCase | Lädt alle Shops |
| `usecase/useShopLookups.js` | UseCase | Lädt Welten, Ortschaften und Shoptypen |
| `usecase/placeFilter.js` | UseCase | Eingrenzung Welt, Fraktion, Art, Ortschaft; Zurücksetzen nicht passender Werte (rein) |
| `usecase/shopFilter.js` | UseCase | Reiner Filter nach erlaubten Ortschaften und Typ |
| `usecase/useShopCreate.js` | UseCase | Formularzustand und Anlegen |
| `usecase/useShopNotes.js` | UseCase | Notiz für Übersicht und Detailseite |
| `usecase/shopNpcAssignment.js` | UseCase | Arbeitsplatz-Body je Liste, Rolle für die NPC-Anlage (rein) |
| `usecase/useShopNpcAssignment.js` | UseCase | Rollen laden, NPC zuordnen oder entfernen |
| `ui/detail/ShopNpcAssign.jsx` | UI | Suche, Rolle und Link „Neuer NPC …“ |
| `framework/api/shopPositionGateway.js` | Framework | Positionen lesen; eigene anlegen, umbenennen, löschen |
| `usecase/shopPositions.js` | UseCase | Bezeichnung „(eigene)“, eigene Positionen, Namensprüfung, Liste ändern (rein) |
| `usecase/useAddedPositions.js` | UseCase | Geladene Positionen plus auf der Seite angelegte |
| `usecase/usePositionQuickAdd.js`, `ui/OwnPositionQuickAdd.jsx` | UseCase, UI | „+ eigene Position“ neben einer Positionsauswahl (Shop-Seite, NPC-Anlage, NPC-Seite) |
| `usecase/useOwnShopPositions.js`, `ui/OwnShopPositionsPanel.jsx` | UseCase, UI | Einstellungen, Eintrag „Positionen“: eigene Positionen anlegen, umbenennen, löschen |
| `usecase/useShopDetail.js` | UseCase | Shop, Mitarbeitende, Kund:innen |
| `ui/detail/ShopInteriorList.jsx` | UI | Stockwerke als Liste (Reihenfolge, Name, Löschen); öffnet `world/ui/LocationMap.jsx` → `ShopInteriorMap` |
| `usecase/useShopItems.js` | UseCase | Bestand laden, Filter "an Lager" |
| `usecase/useShopInventory.js` | UseCase | Auswahl und Mengenänderung |
| `usecase/useAddPresetItems.js` | UseCase | Items per Preset hinzufügen (die manuelle Auswahl ist `item/ui/ItemPickerModal.jsx`) |
| `usecase/shopTypeGroups.js` | UseCase | Feste Gruppe pro Shop-Typ (Läden, Handwerk, Verpflegung ...), gruppierte Auswahllisten |
| `usecase/householdEntries.js` | UseCase | Bewohnte Wohnhäuser als Einträge der Shop-Liste (Gruppe «Wohnen») |
| Backend `resources/shop/stock-presets.json` | Ressource | Sortiment-Vorlagen je Shopart (Typ, Seltenheit, Anzahl) mit zugeordneten Shop-Typen; `GET /api/shop-stock-presets` |
| `usecase/presetItemPicker.js` | UseCase | Reine Zufallsauswahl und Request-Body |
| `ui/board/ShopsPage.jsx` | UI | Seite Shop-Übersicht |
| `ui/board/ShopCreateForm.jsx` | UI | Formular "Shop erstellen" |
| `ui/detail/ShopDetailPage.jsx` | UI | Seite Shop-Detail |
| `ui/detail/ShopItemsPanel.jsx` | UI | Warenbestand mit Buttons |
| `ui/detail/AddItemsModal.jsx`, `AddPresetItemsModal.jsx` | UI | Dialoge zum Hinzufügen |
| `ui/detail/ShopNpcList.jsx` | UI | Liste Mitarbeitende oder Kund:innen |
| `ui/ShopInventorySelect.jsx` | UI | Bestand als Auswahlliste für die Startseite (nicht Teil dieser Seiten) |

Fremde Slices: `item` (Katalog, Filter), `maps` (`getMapWorlds`, `getMapPlaces`, `groupPlaces`), `npc` (`useNpcNavigation`).

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/shop/`. Interactors: `ShopInteractor`, `ShopItemInteractor`, `ShopPositionInteractor` (Positionen; Port `ShopPositionAccess` prüft für den Slice `npc`, ob der Benutzer eine Position zuordnen darf). Mitarbeitende und Kund:innen liefert `NpcQueryInteractor` (Slice `npc`).

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/shops` | Alle Shops des Benutzers |
| GET | `/api/shops/{id}` | Ein Shop (Kopf und Notiz der Detailseite) |
| POST | `/api/shops` | Shop anlegen (Name, Typ, Ort, Notiz) |
| PUT | `/api/shops/{id}/notes` | Notiz speichern, Antwort ShopDTO |
| GET | `/api/shops/{id}/employees` | Mitarbeitende |
| GET | `/api/shops/{id}/customers` | Kund:innen |
| GET | `/api/shop-types` | Shoptypen (Nachschlagetabelle) |
| GET | `/api/shop-employees` | Positionen: allgemeine und eigene, `{ id, position, global }` |
| POST, PUT, DELETE | `/api/shop-employees`, `/api/shop-employees/{id}` | Eigene Position anlegen, umbenennen, löschen (409, solange ein NPC sie hat) |
| GET | `/api/maps/worlds` | Welten für den Filter (Slice `maps`) |
| GET | `/api/maps/places` | Ortschaften aller Arten für Filter, Formular und Shopliste (Slice `maps`) |
| GET | `/api/shop-items/by-shop/{shopId}` | Bestand eines Shops |
| POST | `/api/shop-items` | Liste `{ shopId, itemId, quantity }` hinzufügen |
| PUT | `/api/shop-items/{id}/quantity` | Menge setzen |
| GET | `/api/items`, `/api/items/resources`, `/types`, `/rarities` | Katalog und Filterwerte im Dialog (Slice `item`) |

Nicht verwendet: `DELETE /api/shops/{id}`, `/api/shops/by-campaign/{id}`, `/api/shops/by-location/{id}`, `/api/shop-relations`.

Siehe [API.md](../../../../docs/API.md).

## Daten

- Tabellen: `shop`, `shop_type`, `shop_items`, `shop_relations` (NPC arbeitet oder kauft im Shop), `shop_employee` (Positionen: `owner_id` NULL = allgemein, sonst eigene Position des Benutzers) und `shop_customer` (Kundentypen), `shop_type_position` (Positionen je Shoptyp), Katalog `items`.
- V1: Baseline mit dem Grundschema.
- V4: `shop.note_id` statt Spalte `notes`; die Notiz liegt in `worldnotes_note`.
- V5: `shop.owner_id` (jeder Benutzer sieht nur seine Shops).
- V7: `owner_id` für `shop_items` und `shop_relations`; verwaiste Verweise bereinigt.
- V16, V20: Kartenmarkierungen können auf einen Shop zeigen (nicht Teil dieser Seiten).
- V66: ein Katalog der Positionen (`job_position` in `shop_employee` zusammengeführt, alte Positionen als eigene Positionen der Benutzer).

Siehe [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- `backend/src/test/java/ch/Elodin/RealmQuill/slices/shop/usecase/ShopItemInteractorTest.java`: ein Shop-Item je Request; unbekannter Shop wirft NotFound und speichert nichts.
- `backend/database/migration-test/run-tenant-test.sh`: Mandantentrennung für `/api/shops`, Shop-Notiz, `/api/shop-items/by-shop`, `/api/shop-relations`.
- `backend/database/migration-test/run-migration-test.sh`: ruft alle GET-Endpunkte ohne Pfadvariable auf.
- `backend/src/test/java/ch/Elodin/RealmQuill/slices/shop/usecase/ShopPositionInteractorTest.java`: Sichtbarkeit, eigene Positionen anlegen, umbenennen, löschen, fremde und allgemeine Positionen gesperrt, Löschen einer zugeordneten Position abgelehnt.
- Frontend (`npm test`): `usecase/shopPositions.test.js` (Bezeichnung, eigene Positionen, Namensprüfung), `usecase/placeFilter.test.js` (Eingrenzung, Zurücksetzen, Shopfilter, Shops ohne Ortschaft), `adapter/placeFilterOptions.test.js` (Optionen, Reihenfolge, Bezeichnung der Art, Ortsname des Shops). Keine Tests für `presetItemPicker.js`, obwohl die Funktion für Tests vorbereitet ist.

## Offene Punkte

- Nach "Erstellen" lädt die Shopliste nicht neu.
- Gleiches Item zweimal hinzufügen erzeugt zwei Zeilen in `shop_items`. `ShopItemInteractor.addItemToShop` fasst Mengen nicht zusammen.
- Mengenänderung ist optimistisch. Ein Fehler beim Speichern erscheint nur in der Konsole; die Anzeige bleibt geändert.
- Die Sortiment-Vorlagen liegen im Backend (`shop/stock-presets.json`). Jede Vorlage nennt die Schlüssel der Shop-Typen (`ShopTypeKey`), die sie beim Veröffentlichen einer Karte bekommen (Option «Sortiment»). Sie hängen von den Texten der Item-Typen und Seltenheiten im Katalog ab.
- `ShopController.createShop` und `ShopItemController.addItemsToShop` fangen `Exception` selbst ab (siehe [REFACTORING.md](../../../../docs/REFACTORING.md), Punkt 2).
- Meldungen verwenden `alert` (REFACTORING.md, Punkt 4).
- `special_price` und `discount` sind ungenutzt.
