# Karte mit Markierungen (Startseite)

Die Karte der gewählten Ortschaft zeigt Markierungen. Eine Markierung hat einen Namen, eine Flagge, optional einen
Shop und einen NPC, und eine Notiz (Markdown).

Flaggen: Stecknadel, **Gebäude** (Bilder in `frontend/public/Flags/Shops`, zum Beispiel Taverne, Schmiede) oder
**NPC-Symbole** (die Symbole der NPC-Flaggen). Im Formular stehen Gebäude und NPC-Symbole in zwei einklappbaren
Gruppen; die Gruppe der gewählten Flagge ist offen. Ein neues Gebäudebild: Datei in den Ordner legen und eine Zeile
in `BUILDING_FLAGS` (`world/adapter/mapMarkerView.js`) ergänzen. Das Backend braucht dafür keine Änderung.

## Bedienung

- **Kleine Karte (Startseite):**
  - Ein Klick auf eine Markierung mit Shop wählt den Shop auf der Startseite (Shop-Typ und Shop in einem Schritt).
  - Ein Klick auf eine Markierung mit NPC zeigt den NPC im Steckbrief der Startseite.
  - „Details“ und „Grosse Karte“ öffnen die grosse Karte.
- **Markierung setzen:** „+ Markierung“ wählen und auf die Karte klicken. Die grosse Karte öffnet sich mit dem
  Formular. Bis zum Speichern lässt sich die neue Markierung auf der Karte ziehen.
- **Bearbeiten:** in der grossen Karte die Markierung wählen, „Bearbeiten“. Im Bearbeiten-Modus lässt sich die
  Markierung auf der Karte an einen neuen Ort ziehen.
- **Zoom:** Strg + Mausrad zoomt um den Mauszeiger, die Seite selbst zoomt und scrollt dabei nicht. Ohne Strg
  scrollt das Mausrad die Seite wie gewohnt. Die Knöpfe +, − und ⤢ (ganze Karte) zoomen ebenfalls.
  Eine vergrösserte Karte lässt sich mit gedrückter Maustaste verschieben.

- **Grosse Karte:** links die Markierungen, nach Symbol gruppiert (Gebäude, NPC-Symbole, Stecknadeln), in der
  Mitte die Karte, rechts Details und Formular.
- **Vorschau:** Mit der Maus über einer Markierung erscheinen Name, Symbol, Shop, NPC und der Anfang der Notiz.
- **Filter:** erst Alle, nur Gebäude oder nur NPC, dann ein einzelnes Symbol. Der Filter gilt auch für die kleine
  Karte (Knopf „Filter: … ✕“ hebt ihn auf).
- **Verknüpfen:** ein Suchfeld für Shops und NPCs. Leer zeigt es Shops und NPCs dieses Ortes, mit Text alle
  Treffer. Ein Klick verknüpft, die Chips lösen die Verknüpfung wieder.
- **Notiz der Markierung:** eigene Notiz, Notiz des Shops oder Notiz des NPC. Bei Shop oder NPC teilen Karte und
  Welt-Ansicht dieselbe Notiz; die eigene Notiz der Markierung bleibt erhalten. Ein Wechsel der Quelle wirkt nach dem
  Speichern; bis dahin ist das Notizfeld gesperrt, damit keine Notiz versehentlich überschrieben wird.
- **Namen:** Knopf „Namen“ (kleine Karte) oder Haken „Namen auf der Karte zeigen“ blendet die Beschriftungen aus.
  Filter und Namen bleiben nach dem Neuladen erhalten.

## Eigene Karte hochladen

- Ohne Karte zeigt die Startseite "Karte hochladen". In der grossen Karte ersetzt "Karte ersetzen" das Bild.
- Eine hochgeladene Karte (Slice `gallery`, Thema `LOCATION_MAP`, ein Bild je Ort) hat Vorrang vor dem Pfad
  `location.location_map` (Bilder in `frontend/public`).
- Die Markierungen bleiben beim Ersetzen an ihrer relativen Position (siehe unten).

## Unterschiedliche Bildformen

Die Position einer Markierung ist ein Anteil des Bildes (0 = linker/oberer Rand, 1 = rechter/unterer Rand),
nicht eine Pixelposition. Das Bild wird ohne Verzerrung in die Fläche eingepasst (quadratisch, breit oder hoch).
Darum sitzt eine Markierung in der kleinen und in der grossen Karte und bei jeder Fenstergrösse an derselben
Stelle. Ein festes Feld in Bildgrösse ist dafür nicht nötig. Die Mitte des Symbols liegt genau auf der Position;
der Name hängt darunter. Darum wandert ein Symbol beim Zoomen nicht.

## Technik

- Tabelle `map_marker` (Flyway V16, V17): Position `pos_x`/`pos_y` (0 bis 1, CHECK), `flag` (NPC-Symbol a bis z,
  Gebäude-Schlüssel wie `taverne` oder leer),
  `shop_id`/`npc_id` (ON DELETE SET NULL), Notiz über `note_id`. Die Markierungen gehören zur `location` und
  verschwinden mit ihr.
- Endpunkte: `GET/POST /api/locations/{locationId}/markers`, `PUT/DELETE /api/markers/{id}`,
  `PUT /api/markers/{id}/note`. Löschen entfernt auch die Notiz.
- Frontend: `world/usecase/mapGeometry.js` (Einpassen, Zoom um den Zeiger, Grenzen, Anteil), `useMapView.js`,
  `useMapMarkers.js`, `ui/MapView.jsx`, `ui/LocationMap.jsx`.
