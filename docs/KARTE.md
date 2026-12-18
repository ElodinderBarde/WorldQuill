# Karte mit Markierungen (Startseite)

Die Karte der gewählten Ortschaft zeigt Markierungen. Eine Markierung hat einen Namen, eine Flagge, optional einen
Shop und einen NPC, und eine Notiz (Markdown).

Flaggen: Stecknadel, **Gebäude** (Tokens in `frontend/public/Flags/Shops/<schlüssel>.webp`, zum Beispiel Taverne,
Schmied, und in `frontend/public/Flags/Map`: Hafen, Clanhaus, Arena, Burg als SVG, Stadt, Dorf, Ruine, Battlemap als
WebP), **Spezial** (nur für den Spielleiter: versteckter Gegenstand, Quest, versteckter Ort, Gefahr, Attentäter, Schatz,
Portal, Person in Not, Galgen, Fluch; violett, getrennt von den NPC-Symbolen) oder **NPC-Symbole** (die Symbole der
NPC-Flaggen). Quelle der Liste: `world/usecase/buildingFlagCatalog.js` und `npc/usecase/npcSymbols.js`; ein neues Bild
braucht dort eine Zeile, das Backend prüft nur die Form des Schlüssels.

- **Farbe:** acht feste Farben (`MARKER_COLORS`), unabhängig vom Theme. Eine Stecknadel hat die Farbe als Punkt,
  ein Symbol einen farbigen Rand. Ohne Farbe gilt die Akzentfarbe des Themes.
- **Clan:** eine Markierung kann auf einen Clan zeigen. Ein Clanhaus mit Clan zeigt das Clanwappen (Galerie,
  `CLAN_CREST`); ohne Wappen das Haus.
- **Symbolgrösse:** Auswahl in der Werkzeugleiste der kleinen Karte (Klein, Mittel, Gross, Sehr gross), gespeichert im
  Browser. Standard ist Mittel (vorher waren die Symbole zu klein). Im Formular stehen Gebäude und NPC-Symbole in zwei einklappbaren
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
- **Hervorheben:** Ein Klick auf einen Eintrag der Listen "Markierungen" oder "Gebiete" wählt das Element und hebt es
  auf der Karte hervor: Eine Markierung bekommt einen pulsierenden Ring, ein Gebiet einen leuchtenden Rand. Die Karte
  verschiebt sich weich, bis das Element mit etwas Rand sichtbar ist. Ein schon sichtbares Element bewegt die Karte
  nicht. Ein Gebiet, das bei der aktuellen Vergrösserung nicht ganz Platz hat, zoomt die Karte so weit wie nötig heraus;
  hineingezoomt wird nie. Das Hervorheben endet mit einem zweiten Klick auf denselben Eintrag (die Auswahl bleibt), mit
  einem Klick auf die Karte, mit Esc oder beim Schliessen der grossen Karte. Ohne Bewegung (Systemeinstellung
  "Bewegung reduzieren"): Ring und Rand stehen still, die Karte springt ohne Übergang.
  Ausgeblendete Elemente: Die Listen zeigen nur sichtbare Elemente. Blendet der Benutzer danach die Ebene, die
  Untergruppe, die Gebiete aus oder setzt einen Filter, bleibt das hervorgehobene Element sichtbar, und ein Hinweis
  oben links nennt es ("… ist ausgeblendet und nur hervorgehoben sichtbar"). Endet das Hervorheben, verschwindet es.
  Handy (bis 700 px): Die grosse Karte steht in einer Spalte (Kopf mit Werkzeugen und Details, Karte mit 65vh, Liste)
  und rollt als Ganzes; nach dem Klick in der Liste rollt die Karte ins Bild. Der Map Maker (Editor) ist unverändert.
- **Vorschau:** Mit der Maus über einer Markierung erscheinen Name, Symbol, Shop, NPC und der Anfang der Notiz.
- **Filter:** erst Alle, nur Gebäude oder nur NPC, dann ein einzelnes Symbol. Der Filter gilt auch für die kleine
  Karte (Knopf „Filter: … ✕“ hebt ihn auf).
- **Verknüpfen:** ein Suchfeld für Shops und NPCs. Leer zeigt es Shops und NPCs dieses Ortes, mit Text alle
  Treffer. Ein Klick verknüpft, die Chips lösen die Verknüpfung wieder. Die Karte der Welt-Ansicht lädt die Shops
  selbst (`SettlementMapSection`); vorher bot sie nur NPCs und Orte an, und ein Shop-Interieur war dort nicht erreichbar.
- **Notiz der Markierung:** eigene Notiz, Notiz des Shops oder Notiz des NPC. Bei Shop oder NPC teilen Karte und
  Welt-Ansicht dieselbe Notiz; die eigene Notiz der Markierung bleibt erhalten. Ein Wechsel der Quelle wirkt nach dem
  Speichern; bis dahin ist das Notizfeld gesperrt, damit keine Notiz versehentlich überschrieben wird.
- **Namen:** Knopf „Namen“ (kleine Karte) oder Haken „Namen auf der Karte zeigen“ blendet die Beschriftungen aus.
  Filter und Namen bleiben nach dem Neuladen erhalten.
- **Filtergruppen:** Eine Filtergruppe ist eine benannte Menge von Symbolen (z. B. „Einkaufen“ = Taverne, Bogner,
  Kräuter). „+ Gruppe“ legt eine an, „✎“ ändert oder löscht die gewählte. Die Gruppen liegen pro Benutzer in der
  Datenbank (`map_filter_group`, V31) und gelten für alle Karten und Geräte. Gespeichert im Browser wird nur die
  Wahl (`groupId`); eine gelöschte Gruppe filtert nicht mehr. Endpunkte: `GET/POST /api/map-filter-groups`,
  `PUT/DELETE /api/map-filter-groups/{id}`.

## Weltkarte, Orte und Interieurs

Alle Karten nutzen dieselben Funktionen: Markierungen, Symbole, Farben, Filter und Notizen.

- **Weltkarte:** Der Knopf „Weltkarte“ öffnet die Karte der aktiven Welt. Ohne Bild zeigt er „Weltkarte hochladen“.
- **Ort verknüpfen:** Im Formular wählt „Führt zu Ort“ einen Ort. Für Städte auf der Weltkarte gibt es die Symbole
  „Stadt“, „Dorf“ und „Burg / Festung“. Battlemaps stehen in der Liste als „Battlemap · Name (Ortschaft)“: eine
  Markierung auf der Ortskarte führt so zur Battlemap (zum Beispiel die Taverne). Eine Battlemap hat wie jede Ortschaft
  eine eigene Karte, Markierungen, Shops und Bewohner.
- **Doppelklick:** Ein Doppelklick auf eine Markierung öffnet die Karte dahinter. Zuerst gilt der verknüpfte Ort,
  sonst das Interieur des verknüpften Shops. In den Details macht der Knopf „Karte öffnen“ dasselbe.
  Während ein Formular offen ist, wechselt die Karte nicht (sonst gehen die Eingaben verloren).
- **Zurück:** „← Zurück“ schliesst die geöffnete Karte. Wählt der Benutzer einen anderen Ort, beginnt die
  Navigation neu.
- **Stockwerke:** Jedes Interieur-Bild eines Shops (Galerie `SHOP_INTERIOR`) ist ein Stockwerk. Die Beschriftung
  des Bildes ist der Name des Reiters, sonst „Stockwerk n“. „+ Stockwerk“ lädt ein weiteres Bild hoch. Jedes
  Stockwerk hat eigene Markierungen. Ein gelöschtes Stockwerk entfernt seine Markierungen und deren Notizen.
  Das Karten-Stockwerk «Erdgeschoss (Karte)» (live Interieur aus dem Map Maker) hat ebenfalls eigene Markierungen
  und Gebiete (Bereich `drawnFloor`, Spalte `drawn_map_id`, V86). Sie hängen an der Interieur-Karte: Erneutes
  Veröffentlichen behält sie, Löschen der Karte löscht sie über den Fremdschlüssel (offen: eigene Notizen dieser
  Markierungen bleiben ohne Markierung zurück).
  Die Reihenfolge der Reiter und der Name stellt die Liste „Interieur“ auf der Shop-Seite ein (▲, ▼, ✎). Ein Klick
  dort öffnet das Stockwerk direkt in der grossen Karte (`ShopInteriorMap`, ohne kleine Karte).

## Gebiete

- **Zeichnen:** In der grossen Karte startet „+ Gebiet“ das Zeichnen. Jeder Klick auf die Karte setzt einen
  Eckpunkt. „Fertig“ (ab 3 Punkten) öffnet das Formular: Name, Farbe (8 feste Farben) und Deckkraft (5 bis 100 %).
  Die Karte zeigt Farbe und Deckkraft sofort.
- **Auswählen:** Ein Klick in ein Gebiet oder auf den Eintrag in der Liste „Gebiete“. Bei überlappenden Gebieten
  gilt das neuere. Ziehen über einem Gebiet verschiebt weiterhin die Karte.
- **Ändern:** „Bearbeiten“ ändert Name, Farbe und Deckkraft. „Form neu zeichnen“ setzt alle Eckpunkte neu.
- **Ein- und ausblenden:** Der Knopf „Gebiete“ (kleine und grosse Karte). Die Wahl bleibt nach dem Neuladen.
  Der Knopf „Namen“ blendet auch die Namen der Gebiete aus.
- Gebiete gibt es auf allen Karten: Ort, Weltkarte, Stockwerk und Karten-Stockwerk.

## Ebenen

- Eine Ebene ist eine benannte Gruppe von Markierungen und Gebieten, zum Beispiel "Politik", "Handel" oder
  "Geheimnisse". So stehen Gebiete für verschiedene Zwecke (Königreiche, Stadtviertel, Klima) getrennt.
- Die Ebenen gelten pro Benutzer für alle Karten (wie die Filtergruppen). Tabelle `map_layer` (V41).
- **Zuordnen:** Im Formular einer Markierung und eines Gebiets wählt "Ebene" eine Ebene oder "Ohne Ebene".
- **Ein- und ausblenden:** Die grosse Karte zeigt links oben "Ebenen" mit einer Checkbox pro Ebene und "Ohne Ebene".
  Die Zahl in Klammern zählt die Markierungen und Gebiete dieser Karte. Mehrere Ebenen sind gleichzeitig sichtbar.
  Seit Schritt 210 gilt die Wahl pro Benutzer und Karte und bleibt in der Datenbank (`map_view_state`, V88). Eine
  Karte ohne gespeicherte Wahl startet mit den alten Browser-Werten (`map.hiddenLayers`, `map.hiddenLayerSymbols`).
- **Listen nach Ebenen:** Die Listen "Markierungen" und "Gebiete" der grossen Karte sind nach Ebenen gruppiert
  ("Ohne Ebene" zuletzt), die Markierungen in der Ebene nach Symbol (Untergruppe). Jeder Ebenenkopf hat einen Pfeil
  zum Zuklappen, ein Auge und die Anzahl ("gezeigt/alle", wenn etwas ausgeblendet ist). Auch jede Untergruppe, jede
  Markierung und jedes Gebiet hat ein Auge. Ein ausgeblendetes Element bleibt grau in der Liste, damit es wieder
  eingeblendet werden kann. Das Auge der Ebene und die Checkbox im Bereich "Ebenen" schalten dasselbe.
- **Kleine Karte:** "Ausgeblendet: … ✕" zählt Ebenen, Untergruppen und Elemente und zeigt alles wieder (Ebenen mit
  "anfangs ausgeblendet" bleiben aus).
- **Hervorheben:** Ein Klick auf ein ausgeblendetes Element in der Liste hebt es hervor; es erscheint mit dem Hinweis
  oben links, solange es hervorgehoben ist (wie in Schritt 206).
- **Ändern:** "+ Ebene" legt eine an, ✎ benennt um, ✕ löscht. Der Name ist pro Benutzer eindeutig (bis 40 Zeichen).
  Eine gelöschte Ebene lässt ihre Markierungen und Gebiete bestehen, ohne Ebene (`ON DELETE SET NULL`).
- Filter (Art, Symbol, Filtergruppe) und Ebenen wirken zusammen: Eine Markierung erscheint nur, wenn beide sie zeigen.

## Eigene Karte hochladen

- Ohne Karte zeigt die Karte (Startseite und Welt-Ansicht) "Karte hochladen". Der Knopf steht auch in der Werkzeugleiste
  der kleinen Karte und in der grossen Karte. Nach dem Upload heisst er "Karte ersetzen".
- Eine hochgeladene Karte (Slice `gallery`, Thema `LOCATION_MAP`, ein Bild je Ort) hat Vorrang vor dem alten Pfad
  `city.citymap` bzw. `village.villagemap` (Bilder in `frontend/public/Maps`). Ein Ort mit nur dem alten Pfad gilt als
  ohne eigene Karte; der Knopf heisst dann "Karte hochladen". Fehlt die alte Datei, bleibt die Fläche leer, bis eine
  Karte hochgeladen ist.
- Während des Uploads zeigt ein Balken den Fortschritt; Bilder über 10 MB weist die Seite vor dem Senden ab.
- Die Markierungen bleiben beim Ersetzen an ihrer relativen Position (siehe unten).

## Unterschiedliche Bildformen

Die Position einer Markierung ist ein Anteil des Bildes (0 = linker/oberer Rand, 1 = rechter/unterer Rand),
nicht eine Pixelposition. Das Bild wird ohne Verzerrung in die Fläche eingepasst (quadratisch, breit oder hoch).
Darum sitzt eine Markierung in der kleinen und in der grossen Karte und bei jeder Fenstergrösse an derselben
Stelle. Ein festes Feld in Bildgrösse ist dafür nicht nötig. Die Mitte des Symbols liegt genau auf der Position;
der Name hängt darunter. Darum wandert ein Symbol beim Zoomen nicht.

## Technik

- Tabelle `map_marker` (Flyway V16, V17, V28: `color` = Schlüssel der Palette, `clan_id` ON DELETE SET NULL): Position `pos_x`/`pos_y` (0 bis 1, CHECK), `flag` (NPC-Symbol als Schlüssel wie `katze`, bis V69 Buchstabe a bis z,
  Gebäude-Schlüssel wie `taverne` oder leer),
  `shop_id`/`npc_id` (ON DELETE SET NULL), Notiz über `note_id`.
- Karte einer Markierung (V29, `MapScope`): genau eine der Spalten `location_id` (Ort), `campaign_id` (Weltkarte)
  oder `image_id` (Stockwerk, Galerie-Bild). Der Use Case prüft das, denn MySQL erlaubt kein CHECK auf
  FK-Spalten mit ON DELETE-Aktion. Ort und Welt löschen ihre Markierungen per FK. Beim Stockwerk ruft die Galerie
  vorher `GalleryImageRemovalListener` auf (`MarkerFloorRemoval`), damit auch die Notizen gehen.
  `linked_location_id` (ON DELETE SET NULL): Ort, den ein Doppelklick öffnet.
- Endpunkte: `GET/POST /api/locations/{locationId}/markers`, `GET/POST /api/worlds/{campaignId}/markers`,
  `GET/POST /api/floors/{imageId}/markers`, `PUT/DELETE /api/markers/{id}`, `PUT /api/markers/{id}/note`.
  Löschen entfernt auch die Notiz.
- Frontend: `world/usecase/mapGeometry.js` (Einpassen, Zoom um den Zeiger, Grenzen, Anteil, `focusView` für das
  Hervorheben), `usecase/mapHighlight.js` (Hervorheben: Umschalten, Rechteck des Elements, ausgeblendetes Element
  zeigen), `useMapView.js`,
  `useMapMarkers.js` (nach Scope), `useMapSource.js` (Bild und Scope eines Rahmens), `adapter/mapFrames.js`
  (Rahmen: Ort, Welt, Shop), `usecase/useMapTrail.js` (Navigationsstapel), `ui/MapView.jsx`, `ui/LocationMap.jsx`
  (`LocationMap` für Orte, `ShopInteriorMap` für ein Interieur direkt in der grossen Karte; beide über `MapNavigator`).
- Bildthema `WORLD_MAP` (ein Bild je Welt, `subjectId` = Kampagne).
- Ebenen: Tabelle `map_layer` (V41), Spalte `layer_id` in `map_marker` und `map_zone`. Endpunkte
  `GET/POST /api/map-layers`, `PUT/DELETE /api/map-layers/{id}`; Markierung und Gebiet nehmen `layerId` an (eine Ebene
  eines anderen Benutzers: 404). Frontend: `adapter/mapLayerView.js` (Sichtbarkeit, Gruppen, Zähler),
  `usecase/useMapLayers.js`, `ui/MapLayerPanel.jsx`.
- Ausgeblendetes pro Karte (V88): Tabelle `map_view_state` (eine Zeile pro Benutzer und Karte, Kartenspalten wie
  `map_zone`, Listen als JSON: `hidden_layers`, `hidden_symbols`, `hidden_markers`, `hidden_zones`). Endpunkte
  `GET/PUT /api/{locations|worlds|floors|drawn-floors}/{id}/view-state`; `GET` ohne Zeile: `stored: false`. Nicht in
  der Sicherung (Anzeigeschalter; die Ids im JSON passen nach einem Import nicht). Backend: `MapViewStateInteractor`.
  Frontend: `adapter/mapVisibility.js` (Baum der Listen, Sichtbarkeit), `usecase/useMapViewState.js` (Laden,
  verzögertes Speichern), `ui/MapListLayer.jsx` (Auge, Ebenenkopf).
- Gebiete: Tabelle `map_zone` (V30), Eckpunkte als JSON-Array `[{x, y}]` (Anteile 0 bis 1). Endpunkte
  `GET/POST /api/{locations|worlds|floors}/{id}/zones`, `PUT/DELETE /api/zones/{id}`. `MapScopes` prüft und
  setzt die Karte für Markierungen und Gebiete. Frontend: `adapter/mapZoneView.js` (Geometrie, Treffer per
  Ray Casting), `usecase/useMapZones.js`, `ui/MapZonePanel.jsx`; die SVG-Ebene in `MapView` hat keine
  Zeiger-Ereignisse, ein Klick sucht das Gebiet über die Geometrie.
