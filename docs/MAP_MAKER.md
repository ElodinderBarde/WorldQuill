# Map Maker in RealmQuill

Übernommen am 2026-12-10 aus `C:/dev/RealmQuillMapMaker` (eigenständiges Projekt, dort README, API und Merge-Notizen).
Navbar: «Karten» in der Gruppe Planung, Seite `/maps`. Siedlungsregeln unter `/maps/regeln`.

## Was übernommen ist

| Teil | Ort |
| --- | --- |
| Backend-Slices | `slices/map`, `slices/mapasset`, `slices/settlement` |
| Migrationen | `V54__drawn_map` bis `V59__map_asset_retired` (Map-Maker-V4 `shop_type` bewusst nicht); `V60__drawn_map_render` |
| System-Stempel | `src/main/resources/map-assets` (Stile Standard und Simpel); der Seeder importiert sie beim Start |
| Dateien | `app.maps.files-directory` (Standard `./data/maps`, Umgebung `MAP_FILES_DIRECTORY`) |
| Frontend-Slices | `src/slices/maps`, `src/slices/settlement`; Routen in `comproot/appRoutes.js` |
| Abhängigkeiten | Backend `imageio-webp`; Frontend `konva`, `react-konva`, `jszip`, `@dnd-kit/*` |

Ersetzte Stubs: Besitzer über `CurrentUserGateway` (`CurrentUserMapOwnerProvider`); Welten, Ortschaften,
Fraktionen und Ladennamen über SQL auf `campaign`, `location`, `city`, `village`, `site`, `faction`, `shop`
(`JdbcMapPlaceDirectory`, `JdbcSettlementPlaceDirectory`, `JdbcShopNameDirectory`). Nur Zeilen des Benutzers.
Lombok gibt es in RealmQuill nicht: Die Entities haben ausgeschriebene Getter und Setter.

## Live Karte und Ortschaft

Eine live Karte mit Ortschaft erscheint auf der Ortskarte (Home, «Grosse Karte», verschachtelte Karten).
- Beim Veröffentlichen rendert der Editor ein Bild pro Ebene (WebP, lange Seite 4096 px; Browser ohne WebP-Encoder
  liefern PNG) und lädt alle zusammen hoch (`PUT /api/maps/{id}/render`, Tabelle `drawn_map_render_layer`, V61).
  Der Hintergrund ist das unterste Bild. Raster- und Notizebenen bekommen kein Bild.
- Seit 2026-12-18 (V87) rendert der Editor die Bilder vor dem Veröffentlichen, aus dem gespeicherten Entwurf, und lädt
  sie mit der Version des Entwurfs hoch (`?version=`, `drawn_map_render_layer.map_version`). `POST /publish` übernimmt
  sie in derselben Transaktion in die live Karte (`MapRenders.adopt`); die alten Bilder und ihre Dateien sind danach
  weg. Betrachter (Ortskarte, Shop) laden damit sofort fertige Bilder. Zeigen die Bilder
  eine ältere Version (Entwurf danach geändert) oder fehlen sie, verliert die live Karte ihre Bilder wie früher, und
  der Editor lädt sie nach dem Veröffentlichen hoch.
- Speicher: Pro live Karte bleibt ein Satz Bilder (ein WebP pro Ebene mit Elementen plus Hintergrund, je nach Inhalt
  etwa 0,1 bis 2 MB bei 4096 px). Während des Veröffentlichens liegen kurz zwei Sätze vor. Schlägt das
  Veröffentlichen nach dem Hochladen fehl (Versionskonflikt, Auftrag läuft), behält der Entwurf seinen Satz, bis ein
  neues Hochladen ihn ersetzt oder der Entwurf gelöscht wird.
- Bilder bekommt eine live Karte, die ein Betrachter zeigt (`usecase/mapPictures.js`, `needsPictures`): Karte einer
  Ortschaft, generiertes Interieur (`sourceMapId`, auch aus einer Stadtkarte ohne Ortschaft) und Weltkarte (Typ `WORLD`
  mit Welt). Bis 2026-12-21 galt nur «mit Ortschaft»: Interieurs einer Karte ohne Ortschaft blieben ohne Bilder.
- Render-Warteschlange (`interiorRenderQueue.js`): Eine Karte, die in diesem Tab schon einmal an der Reihe war, stellt
  ein Betrachter nicht erneut an (`wasTried`). Vorher lief ein Interieur ohne Bilder in eine Endlosschleife (Laden,
  «fertig» ohne Bild, wieder anstellen). Nur ein neues Veröffentlichen (`enqueue`) stellt sie wieder an. Danach zeigt
  die Karte «Kartenbild fehlt, Karte einmal im Map Maker öffnen».
- Der Editor rendert erst, wenn die Stempelbibliothek und alle Stempelbilder geladen sind. Vorher zeigte das Bild nur
  Platzhalter statt Häusern. Live Karten ohne Bild bekommen es beim nächsten Öffnen im Editor.
- Veröffentlichen einer Änderung ersetzt die alten Bilder durch die Bilder des Entwurfs (siehe oben).

Eine live Karte vom Typ `WORLD` mit Welt (`drawn_map.world_id`) ist die Weltkarte dieser Welt (Startseite, Knopf
«Weltkarte», seit 2026-12-21): `GET /api/maps/worlds/{worldId}/live` (204 ohne Karte; mehrere: die zuletzt
veröffentlichte). Sie hat Vorrang vor einem hochgeladenen Weltkartenbild, wie die Karte einer Ortschaft. Eine Karte
eines anderen Typs mit Welt, aber ohne Ortschaft, ist keine Weltkarte. Der Assistent und die Karteneinstellungen
nennen das beim Typ «Weltkarte» unter dem Feld «Welt».

Wird eine Welt gelöscht (`DELETE /api/campaigns/{id}`), gehen alle Karten der Welt und ihrer Ortschaften mit
(Entwürfe zuerst, dann live Karten und generierte Interieurs, je mit Vorschau und Ebenenbildern;
`DrawnMapInteractor.deleteAllOfWorld`, Listener `MapWorldRemoval`).
- Ausnahme: Interieurs, die «Alle veröffentlichen» oder der Dialog der Ortskarte gemeinsam veröffentlicht, haben keinen
  offenen Editor. Ihre Bilder rendert weiter die Warteschlange im Browser (`interiorRenderQueue.js`) nach dem
  Veröffentlichen; ein Shop, dessen Interieur noch kein Bild hat, zieht es in der Warteschlange vor. Grund: Ein Rendern
  vor dem Veröffentlichen würde «Alle veröffentlichen» bei vielen Interieurs um Minuten verzögern.
- Die Ortskarte legt die Bilder übereinander. Das Panel «Kartenebenen» blendet jede Ebene einzeln ein und aus, zum
  Beispiel Kanäle oder Geheimgänge. Ebenen, die im Editor ausgeblendet sind oder nicht auf Ebene 0 liegen, sind zu Beginn
  aus. Die Wahl gilt pro Benutzer und Browser (localStorage `map.drawnLayers`).
- Der Generator legt Strassen und Plätze auf die eigene Geländeebene «Strassen» zwischen «Gelände» und «Objekte».
  Der Benutzer kann sie allein ausblenden oder sperren; auf der Ortskarte ist sie eine eigene Ebene.
- Das Raster der Karte ist eine eigene Ebene «Raster» (SVG, zu Beginn aus) mit Form, Feldgrösse und Farbe aus dem Editor.
- Schalter «Am Raster einrasten» (Magnet, Taste G) in der Werkzeugleiste: gilt für alle Karten in diesem Browser (localStorage `mapMaker.snapOff`). Aus: Stempel, Punkte und Verschieben rasten nicht ein; die Stempelgrösse folgt weiter der Feldgrösse. Alt beim Ziehen hebt das Einrasten für diesen Zug auf.
- Pinselart «Weichzeichnen» (`BRUSH_MODE.SOFTEN`): Der Strich ist selbst unsichtbar und verwischt, was unter ihm auf
  derselben Zeichenfläche liegt (tiefere Ebenen, frühere Elemente der Ebene). «Stärke» steuert den Radius
  (`softenBlurMeters` in `strokes.js`). Braucht `CanvasRenderingContext2D.filter` (Chrome, Edge, Firefox, Safari ab 18).
- Gebiete (Fläche, Feld «Umgebungstyp», `usecase/regions.js`): Grasland, Wald, Tropisch, Steppe, Wüste, Sumpf, Eis und
  Schnee, Tundra, Gebirge, Vulkanland, Stadtgebiet, Meer. Muster und weicher Rand wachsen mit der Kartengrösse.
  Jede Fläche hat das Feld «Weicher Rand» (`fill.featherM`); nur die Füllung wird weich, Umriss und Auswahl bleiben scharf.
- Reihenfolge auf der Ortskarte: live Karte aus dem Map Maker, sonst hochgeladene Karte, sonst alte Datei in `public/Maps`.
  Hat ein Ort mehrere live Karten, gilt die zuletzt veröffentlichte.
- Mit live Karte ersetzt «Im Map Maker öffnen» den Knopf «Karte hochladen».
- Die Marker der Ortskarte hängen an der Ortschaft, nicht am Bild: Marker, die auf einer hochgeladenen Karte gesetzt
  wurden, liegen auf der Map-Maker-Karte an derselben relativen Stelle und müssen verschoben werden.
- Die Auswahl der Ortschaft bei einer neuen Karte ist gruppiert: nach Welt (nur bei mehreren Welten), Fraktion
  («Ohne Fraktion» zuletzt) und Art (Städte, Dörfer, Orte, Battlemaps). Eine Battlemap zeigt ihre Ortschaft in
  Klammern. Beim Kartentyp «Battlemap» stehen die Battlemaps zuoberst. Die Battlemap legt man vorher in der
  Welt-Ansicht an (Rechtsklick auf die Ortschaft, «Neue Battlemap»).

## Veröffentlichen: Markierungen, Shops und NPCs

Der Dialog «Veröffentlichen» fragt bei einer Karte mit Ortschaft, was die Gebäudestempel (Stempel mit Gebäude-Flag
auf Ebene 0) auf der Ortskarte erzeugen. Die Karte wird sofort live. Markierungen, Shops und NPCs erzeugt danach ein
Hintergrundauftrag (`MapPublicationJob`, Art `MAP_PUBLICATION`, siehe `docs/API.md`, Abschnitt «Hintergrundaufträge»):
- Der Auftrag arbeitet je 20 Gebäude in einer eigenen Transaktion ab (`MapPublication.PublicationRun`). Kurze
  Transaktionen halten keine langen Sperren auf `drawn_map`; das Personal dieser 20 Gebäude erzeugt der NPC-Generator
  in einem Durchgang.
- Der Editor zeigt über der Karte den Stand («Wartet, Platz 2», «20 von 45 Gebäude erledigt») und danach den Bericht.
  Nach einem Fehler: «Erneut versuchen». Ein Neuladen der Seite findet den laufenden Auftrag wieder.
- Stoppt das Backend (Deploy), geht der Auftrag zurück in die Warteschlange; das nächste Backend macht weiter. Die
  Verknüpfungen pro Stempel (siehe unten) verhindern doppelte Markierungen, Shops und NPCs.
- Markierungen: eine Markierung pro Gebäude, an der Mitte des Stempels, mit dem Flag des Stempels. Name: Name des Shops,
  sonst Name des Stempels. Standard: an.
- Shops: für Flags mit Shop-Typ (`taverne` = «Taverne», `kraeuter` = «Kräuterladen»). Der Name kommt aus dem
  Namensgenerator der Siedlungsregeln und ist in der Welt eindeutig. Flags ohne Shop-Typ (Kirche, Friedhof) bekommen
  nur eine Markierung. Standard: aus.
- NPCs: generiertes Personal für Shops ohne Mitarbeiter, höchstens drei pro Shop, nach den Positionen des Shop-Typs
  (allgemeine Positionen, Admin-Seite). Ein Shop-Typ ohne Positionen stellt das Standardpersonal ein (Inhaber, Verkäufer,
  Lehrling; V67); der Bericht nennt diese Typen. Das Flag `staffed` allein zählt nicht: ein Shop ohne Mitarbeiter stellt
  wieder ein. Jeder NPC der Ortschaft bekommt einen Tagesablauf (siehe unten). Standard: aus.
- Einwohner (nur mit NPCs): Der Generator speichert die Einwohnerzahl im Kartendokument (`population`); der Dialog
  schlägt sie vor, bei einer gezeichneten Karte ist das Feld leer. Wohnhäuser sind Stempel ohne Gebäude-Flag aus den
  Hausserien (`system-hd-house-`, `-row-`, `-long-`, `-farm-`, `house-small/large/slate`) und eigene Gebäude bis 16 m
  (wie `assetRoles.js`). `HouseholdPlanner` verteilt die Einwohner auf die leeren Wohnhäuser: gemischte Haushalte
  (allein, Paar, Familie mit Kindern, mit Grosseltern), höchstens 8 pro Haus, höchstens 500 Einwohner pro
  Veröffentlichung. Das Personal ohne Wohnung führt die ersten Haushalte an; die Verwandten tragen den Nachnamen des
  Haupts und stehen im Stammbaum. Jedes bewohnte Haus bekommt die Markierung «Wohnhaus Familie X» auf der Ebene
  «Wohnhäuser» (`map_layer.hidden_by_default`, auf der Ortskarte anfangs ausgeblendet). `drawn_map_publication_link`
  merkt sich den Familiennamen (`household_name`, V68): ein bewohntes Haus bekommt keine zweite Familie. Haushalte
  laufen nach den Gebäuden, höchstens 5 pro Transaktion.
- Tagesablauf (`DayPlanner`): Personal arbeitet zu den Arbeitszeiten seines Ladentyps im Shop. Sonst geht ein NPC mit
  einer Wahrscheinlichkeit je Tageszeit als Gast in einen Shop, der dann Gäste hat (gewichtet nach Anziehung), und ist
  sonst zu Hause (Morgen, Abend) oder im Ort (Mittag). Nachts sind alle Einwohner zu Hause. Der häufigste Gast-Shop
  (der vom Abend zuerst) macht ihn zum Stammgast (`shop_customer` «Stammgast», V68). Die Regeln stehen in den
  Siedlungsregeln, Liste «Tagesablauf»: Standard im Code (`DefaultDayRoutines`, Gruppen nach Stichwort im Namen des
  Ladentyps: Taverne, Speisen, Vergnügen, Kirche, Amt, Markt, Handwerk), eigene Regel pro Ladentyp in
  `day_routine_rule` (V68).
- Reisende (nur mit Einwohnern): 2 bis 5 generierte NPCs, Kundenrolle «Reisender» in einem Shop mit Gästen in der
  Nacht (Unterkunft), nur solange dort noch keine Reisenden sind.
- Erneutes Veröffentlichen erzeugt nichts doppelt: `drawn_map_publication_link` (V62) merkt sich pro Stempel Markierung
  und Shop. Die Markierung wandert mit dem Stempel; Name, Notiz und Farbe der Markierung bleiben.
- Ein entfernter Stempel entfernt seine Markierung. Der Shop bleibt, weil er Waren und Notizen haben kann; die Meldung
  nach dem Veröffentlichen nennt ihn.
- Löscht der Benutzer eine Markierung oder einen Shop in RealmQuill, erzeugt das nächste Veröffentlichen sie neu,
  wenn die Checkbox an ist.
- Personal: Jeder NPC bekommt die Position seiner Stelle über ihre ID (`shop_employee`, seit V66 der einzige Katalog der
  Positionen; `shop_type_position` ordnet sie den Shop-Typen zu). Nur NPCs mit Position erscheinen als Mitarbeiter des
  Shops. Das Veröffentlichen legt keine Positionen an.
- Symbole: Jedes Gebäude-Flag hat ein Bild in `world/adapter/mapMarkerView.js`. Shop-Typen ohne eigenes Bild nutzen ein
  ähnliches Bild (`like`) oder das Ladenschild `public/Flags/Map/laden.svg`. Ein eigenes Bild ersetzt später die Zeile.

## Siedlungsregeln im Generator

Hat die Karte eine Ortschaft, holt der Dialog «Ortschaft generieren» vor dem Generieren den Testlauf der Regeln
(`POST /api/settlement-rules/plan`, Kartentyp der Generierung). `settlementRules.js` übersetzt ihn:
- Geforderte Shops werden Zweckgebäude mit dem Flag ihres Ladentyps (Schlüssel des Namens wie `ShopTypeMatch.key`,
  sonst das längste verwandte Flag). Sie zählen in die Zahl der Zweckgebäude und kommen nach den Gebäuden am
  Hauptplatz zuerst an die Reihe. Gibt es mehr geforderte Shops als Zweckgebäude, baut der Generator alle.
- Verbotene Ladentypen fallen aus der Liste der Zweckgebäude. Fordert eine Regel denselben Typ, gilt die Forderung;
  der Bericht nennt den Konflikt aus dem Backend.
- Feste Namen («Pontisbank») stehen am Stempel (`shopName`). Beim Veröffentlichen bekommt der neue Shop diesen Namen
  statt eines generierten (`PublishedBuilding.shopName`, höchstens 80 Zeichen). Das Feld «Shop-Name» im
  Eigenschaften-Panel eines Gebäudestempels ändert oder löscht ihn. Ein bestehender Shop behält seinen Namen.
- Eine Ruine bekommt keine Shops; für sie gelten keine Regeln. Ohne Regeln erzeugt derselbe Startwert dieselbe Ortschaft
  wie vorher.
- Die Flag-Liste hat eine Quelle: `world/usecase/buildingFlagCatalog.js` (Schlüssel, Namen, Bilddateien, ohne Bilder).
  `world/adapter/mapMarkerView.js` ergänzt die Bildpfade, `maps/usecase/buildingFlags.js` nimmt die Liste ohne
  «Battlemap».

## Interieur generieren

- Nur bei Karten vom Typ «Interieur»: Knopf «Interieur generieren» (Sessel) statt «Ortschaft generieren».
- Dialog: Gebäudetyp (Wohnhaus oder Ladentyp aus `interiorSets.js`, sonst zufällig), Zahl der Räume (sonst nach Fläche, etwa 18 m² pro Raum), Startwert.
- Das Gebäude füllt die Karte bis auf 1 m Rand (höchstens 40 × 40 m). Binäre Teilung in Räume (`interiorLayout.js`); jede Teilung bekommt eine Tür, darum sind alle Räume erreichbar. Der Hauptraum liegt an der unteren Wand mit dem Eingang.
- Wände, Türen und Fenster sind Linien (Rolle WALL, DOOR und WINDOW), Böden Flächen mit Muster je Raumart, Raumnamen Notizen. Möbel aus den Interieur-Stempeln (`in-<ding>-<n>`) je Raumart und Gebäudetyp (`interiorRooms.js`, `interiorFurnishing.js`): Wandmöbel mit der Bildoberkante zur Wand, Theken mit Platz dahinter, Tische mit Sitzen, Bänke in Reihen zum Altar, Kleinteile in die Ecken. Vor jeder Tür bleibt eine Zone frei.
- Fenster: höchstens eines pro Raum und Aussenwand (Wahrscheinlichkeit 70 %, Lager 30 %), mit 0,5 m Abstand zu Ecken, Innenwänden und Türen. Vor einem Fenster steht kein Wandmöbel. Die Rolle «Fenster» gibt es auch im Pfad-Werkzeug.
- Ein Schritt für Ctrl+Z (`interiorCommand.js`). Fehlende Stempel nennt die Meldung nach dem Generieren.
- Offen: nur eine Höhenstufe (keine Treppen, kein Obergeschoss), nur rechteckige Gebäude.

## Felspinsel, eckige Enden, Füllen

- Felspinsel (`TOOL.ROUGH`, `usecase/roughBrush.js`): Die gezogene Linie wird auf ein Raster gelegt (10 Zellen pro
  Breite); eine Zelle ist innen, wenn ihr Abstand zur Linie unter der halben Breite liegt, verändert durch Value Noise
  der Position ("Rauheit"). Umrisse wie beim Weltgenerator (`generation/cellOutlines.js`), danach Douglas-Peucker.
  Modus Höhle: eine Fläche mit Feld `cave` ({ wallColor, wallM, outsideColor }) und `fill: null` pro Ebene. Ringe nahe
  am Strich kommen ins selbe Raster (gerade-ungerade-Regel), so verbinden sich Gänge oder werden weggenommen; ferne
  Ringe bleiben unverändert. Darstellung: Kartenrechteck plus Ringe mit `evenodd` schwarz, Wand als Band innerhalb
  der Gänge (Clip). Nur die Wand reagiert auf die Maus. Modus Gelände: eine normale Fläche pro Strich, Löcher gefüllt.
- Pfad `style.cap`: `BUTT` gibt eckige Enden und Ecken (miter); fehlt das Feld, bleibt es rund (alte Dokumente).
- "Füllen" (`editorTools.filledShape`): Fläche aus den Punkten eines Pfads oder Pinselstrichs, direkt darunter.

Offen: Die Höhlenwände zählen noch nicht als Wände für die Sichtlinie eines späteren Exports.

## Weltkarte generieren

Kartentyp `WORLD` (Backend-Enum, keine Migration: `map_type` ist VARCHAR). Der Assistent schlägt 1600 × 1000 km bei
1 km/px vor; das Wasser-Muster wächst mit der Karte (`regions.scaledPattern`). `MAX_SIDE_METERS` ist darum 5000 km;
die Grenze der Canvas-Pixel bleibt die eigentliche Schranke.

`generation/worldGenerator.js` (reine Funktionen, Startwert): Raster mit 160 Zellen über die längere Seite;
Höhenfeld aus Kontinentkernen und Value Noise, Meeresspiegel als Quantil für den Landanteil; Temperatur aus Breite,
Höhe, Klima und Rauschen; Feuchte aus Rauschen und Küstennähe. Daraus der Umgebungstyp der Gebiete (`regions.js`).
Zusammenhängende Zellen werden ein Gebiet: Löcher gefüllt, Umriss aus Zellkanten, Ecken abgeschnitten und vom
Renderer gerundet. Grosse Gebiete zuerst, so liegt ein See oder Wald im Inneren obenauf. Weicher Rand: 0.6 Zellen,
am Kartenrand keiner. Flüsse: Abfluss aus einem Priority Flood vom Meer, also erreicht jeder Fluss das Meer.
`worldCommand.js` legt alles als einen Schritt in die erste Gelände-Ebene.

Die live Weltkarte erscheint als Karte der Welt (siehe «Live Karte und Ortschaft»).
Offen: Städte, Strassen und Namen auf der Weltkarte; Verknüpfung mit den Orten der Welt.

## Bewusst offen

- Sicherung: Die Ebenenbilder live geschalteter Karten (`drawn_map_render_layer`) fehlen in der Sicherung (Grösse);
  der Editor rendert sie beim ersten Öffnen neu. Alle anderen Map-Maker-Tabellen sind enthalten
  (`frontend/src/slices/backup/README.md`).
- Siedlungsregeln im Generator: nur für Karten mit Ortschaft. Gilt eine Regel erst nach dem Generieren (neue Regel,
  andere Fraktion), passt der Benutzer die Karte von Hand an oder generiert neu.
- Die Integrationstests des Map Makers (H2) sind nicht übernommen; die Unit-Tests laufen (`./mvnw test`, `npm test`).

## Prüfung von Hand

1. Backend starten. Im Log: Flyway V54 bis V62 ohne Fehler; `System-Assets: 822 geprüft, …` (beim ersten Start nach 2026-12-11: 491 neu).
   Ein Fehler bei `fk_stjp_shop_type` (V57) bedeutet: `shop_type.shop_type_ID` hat in der Datenbank einen anderen
   Typ als `INT`. Dann die Spalte in V57 an den echten Typ anpassen.
2. «Karten» öffnen, Liste ist leer. «Neue Karte»: Dorf, Welt und Ortschaft wählen (die Listen zeigen deine Welten und Orte).
3. Im Editor zeichnen, Stempel setzen, Zauberstab «Ortschaft generieren». «Gespeichert» erscheint oben rechts.
4. Veröffentlichen, danach «Bearbeiten» (Entwurf), erneut veröffentlichen.
5. «Siedlungsregeln»: Regel anlegen, Testlauf für eine echte Ortschaft. Den Namen eines bestehenden Ladens eingeben:
   Der Hinweis auf den doppelten Namen erscheint.
6. Home: die Ortschaft der live Karte wählen. Die Ortskarte zeigt die gezeichnete Karte, der Knopf heisst «Im Map Maker öffnen».
   Im Panel «Kartenebenen» eine Ebene und das Raster ein- und ausblenden.
7. Karte mit Taverne und Kirche veröffentlichen, Checkboxen Markierungen und Shops an. Die Ortskarte zeigt zwei
   Markierungen; die Taverne ist ein neuer Shop. Stempel verschieben, erneut veröffentlichen: kein zweiter Shop,
   die Markierung ist verschoben.
8. Mit einem zweiten Benutzer: Er sieht weder die Karten noch die Regeln des ersten.

## Standard-Stempel erzeugen

Die System-Stempel entstehen aus Skripten in `tools/map-assets`. Der Seeder importiert beim Start nur geänderte Dateien.

- Befehl im Ordner von RealmQuill: `node tools/map-assets/gen-system-assets.mjs`. Ohne Argument schreibt das Skript
  nach `backend/src/main/resources/map-assets`: `manifest.json` und die SVG-Dateien in einem Unterordner pro
  Abschnitt (`building`, `interior`, `deco`, `structure`, `terrain`, `brush`). Der Schlüssel eines Stempels hängt nicht
  vom Ordner ab.
- `handDrawnStamps.mjs`: die gezeichneten Stempel im Stil Standard (Bäume, Felsen, Zweckgebäude).
- `townHouseStamps.mjs`: 200 Wohngebäude aus Parametern (Form, Dachart, Dachfarbe, Kamin, Gaube, Anbau).
  Der Zufall hat einen festen Startwert. Ein neuer Lauf erzeugt dieselben Dateien.
- `flagStamps.mjs` und die Liste in `gen-system-assets.mjs`: die Stempel im Stil Simpel.
- Neue Einträge kommen ans Ende der Liste. Die Reihenfolge der älteren Einträge bleibt gleich.

Vertrag der Schlüssel (der Generator verlässt sich darauf):

| Präfix | Inhalt | Grösse | Kartentypen |
| --- | --- | --- | --- |
| `hd-house-<n>` | freistehende Wohnhäuser | 6 bis 14 m | Stadt, Dorf, Ruine |
| `hd-row-<n>` | Reihenhäuser ohne Rand links und rechts, ohne Schatten; sie stehen Wand an Wand | 4 bis 8 m breit, 8 bis 14 m tief | Stadt, Dorf |
| `hd-long-<n>` | L-, T-, U-Form, Innenhof, Doppelgiebel, Turm | 12 bis 24 m | Stadt, Dorf, Ruine |
| `hd-farm-<n>` | Scheunen, Langhäuser, Hofgüter, Koppeln | 10 bis 24 m | Dorf, Ruine (Scheunen auch Stadt) |
| `hd-shop-<flag>-<n>` | 3 Gebäude pro Ladentyp (`shopTypeStamps.mjs`, Teile in `shopParts.mjs`); `flag` = Schlüssel des Ladentyp-Namens wie `ShopTypeMatch.key` | 5 bis 50 m | Stadt, Dorf (einige auch Ruine) |
| `ls-cliff-<n>` | Klippen: Geraden, Bögen 25° bis 90°, S-Kurven, Rampe, Auslauf (`landscapeStamps.mjs`) | Feldzahl im Namen | alle Aussenkarten |
| `ls-rock-<n>`, `ls-deco-<n>` | Felsen und Felsgruppen; Baumstumpf, Holzstapel, Steinkreis, Heuhaufen, Wegweiser, Karrenwrack | | alle |
| `ls-hedge-<typ>-<stück>`, `ls-wall-<typ>-<stück>` | Hecken `box`, `wild`, `thorn`; Mauern `drystone`, `town`, `palisade`; Stücke `straight2`, `straight4`, `straight8`, `corner`, `tee`, `end`, `gate` | Feldzahl | Aussenkarten |
| `ls-corner-<n>` | 5 Ecktürme zur Stadtmauer (ersetzen `ls-wall-town-corner`) | 5 × 5 Felder | Stadt, Ruine, Kampfkarte |
| `ls-tree-<typ>-<n>`, `ls-forest-<n>` | 5 Baumtypen (`oak`, `birch`, `fir`, `willow`, `fruit`) mit je 3 Varianten; 9 Waldstücke | | alle |
| `in-<ding>-<n>` | 183 Möbel und Ausstattung im gemalten Stil (`interiorStamps.mjs`, Malhilfen in `interiorPaint.mjs`); Sitz- und Kundenseite unten, Wand oben; Thekenteile schliessen aneinander an | 0,1 bis 6 m | Interieur, Kampfkarte |

- Die Strassenseite ist bei allen diesen Stempeln der untere Bildrand. Dort liegen Treppen und Tore.
- Das Modul erzeugt keine gespiegelten Zwillinge: Anbauten und Flügel stehen immer rechts. Der Generator spiegelt
  und dreht die Stempel selbst.
- Höchstens 300 neue Stempel. Das Skript bricht bei mehr ab.

### Verketten von Klippen, Hecken und Mauern

- 1 Feld = 32 px im Bild; `cells` entspricht genau dem Bild. Bei Nenngrösse haben alle Stücke denselben Massstab.
- Hecken und Mauern: das Band ist 2 Felder dick, die Mittellinie liegt 1 Feld vom Rand. Die Aussenseite (Feld, Zinnen)
  ist immer der obere Bildrand. `corner` und `tee` sind 4 × 4 Felder, `end` 2 × 2 Felder (links offen), `gate` 4 × 2 Felder.
  Ein senkrechtes Stück links: um 270° drehen.
- Klippen: die hohe Seite liegt oben, der Fuss mit Geröll unten. Jedes Stück beginnt links mit waagrechter Kante.
  Das nächste Stück nach einem Bogen wird um den Bogenwinkel gedreht. Gegenrichtung mit «Spiegeln» (M); senkrecht
  spiegeln vertauscht die hohe Seite.
- Bekannt: an Stossstellen auf Bruchteilen eines Pixels zeigt der Browser eine feine Haarlinie; der eingebaute Schatten
  zeigt auch bei gedrehten Stücken nach rechts unten.

## Editor-Werkzeuge (Stand 2026-12-11)

- Layout: der Editor füllt den Bildschirm; Bibliothek, Ebenen, Elemente und Eigenschaften scrollen im eigenen Panel.
- Linke Seitenleiste: 340 px breit; der rechte Rand zieht sie zwischen 260 und 560 px (Pfeiltasten in 20-px-Schritten,
  Doppelklick oder Pos1: Standard). Die Breite gilt für alle Karten in diesem Browser (localStorage
  `mapMaker.sidePanelWidth`, `usecase/sidePanelWidth.js`). Kein seitliches Scrollen; lange Namen enden mit «…».
  Die Bibliothek zeigt so viele Spalten, wie Platz haben. Auf dem Handy bleibt alles wie bisher.
- Reiter «Ebenen»: eine Gruppe pro Höhenstufe (oberste zuerst) mit Kopfzeile: Pfeil zum Zuklappen, Auge für alle
  Ebenen der Stufe, Name und Zahl der Ebenen. Klick auf den Namen macht die Stufe aktiv; die aktive Stufe ist
  hervorgehoben. Die Ebenen stehen eingerückt darunter mit Auge, Schloss und Pfeilen wie bisher; die Pfeile tauschen mit
  der nächsten Ebene derselben Stufe. Raster-Ebenen stehen ausserhalb der Gruppen (sie gelten für die ganze Karte).
  Ausgeblendete Stufen speichert das Dokument (`levels.hidden`, Liste der Stufen; fehlt = keine) und sind wie eine
  ausgeblendete Ebene nicht bearbeitbar und auf der Ortskarte anfangs aus (`usecase/levels.js`). Zugeklappte Gruppen
  merkt sich nur das Panel.
- Reiter «Elemente»: Liste der Elemente der aktiven Ebene mit Suche und Filter nach Art; Klick wählt und zeigt das
  Element, Strg/Shift wählt mehrere.
- Reihenfolge in «Elemente»: der Griff einer Zeile zieht das Element (oder alle gewählten sichtbaren Zeilen) vor oder
  hinter eine andere Zeile; Alt + Pfeil auf/ab verschiebt um eine sichtbare Stelle. Oben in der Liste = zuoberst
  gezeichnet. Die Liste zeigt nur eine Ebene, darum wechselt ein Element dabei nie die Ebene. Mit Filter landen die
  Elemente direkt neben der sichtbaren Zielzeile; ausgeblendete Elemente behalten ihren Platz. Ein Schritt für
  Strg+Z («Reihenfolge ändern»); live und bei gesperrter Ebene gibt es keinen Griff.
- Strecken: Stempel der Bereiche TERRAIN und STRUCTURE sowie Schlüssel mit hedge, wall oder cliff haben Seitengriffe.
  Das Dokument speichert `stretched: true` am Stempel (fehlt = proportional). Eigenschaften: Breite, Länge,
  «Seitenverhältnis zurücksetzen».
- Strassenbeläge: `style.texture` einer Strasse ist `DIRT`, `GRAVEL`, `COBBLESTONE`, `FLAGSTONES` oder `PLANKS`
  (fehlt = einfarbig wie bisher). Der Generator wählt den Belag nach Kartentyp und Strassenstufe.
- Stempelpinsel (K): Vorlagen Wald licht/mittel/dicht (`ls-tree-*`, `hd-tree*`), Steine verteilen (`ls-rock-*`,
  `hd-rock*`, `hd-pebbles`), Büsche. Radius, Dichte, Grösse, Drehung, Spiegeln; Mindestabstand; ein Strich = ein Schritt
  zum Rückgängigmachen.
- Siedlungsgenerator: Zweckgebäude kommen aus `hd-shop-*`. `PURPOSE_ALIASES` in `assetRoles.js` verbindet alte Flags
  (`kraeuter`, `buecherei` …) mit den Ladentyp-Schlüsseln. Werft und Schiffahrt setzt der Generator nicht (er kennt das
  Ufer nicht).
- Stadtkern (`purposePlan.js`): die ersten 3 Flags von `PURPOSE_ORDER` sind immer gewünscht, die übrigen wählt der
  Startwert gewichtet nach Wichtigkeit. Rathaus und Kirche (Stadt) bzw. Kirche und Taverne (Dorf) bauen zuerst und
  stehen damit am Hauptplatz; die Reihenfolge der übrigen Zweckgebäude ist gewichtet zufällig. Zweckgebäude variieren
  in der Grösse und werden auch gespiegelt. Der Hauptplatz liegt leicht neben der Mitte und ist rund, oval oder ein
  abgerundetes Quadrat; Brunnen und Bänke stehen jedes Mal anders. Hauptstrassen beginnen an verschiedenen Punkten im
  Platz, sind gedreht und leicht gebogen. Gleicher Startwert und gleiche Angaben geben weiter dieselbe Ortschaft.
- Flusslauf (Dialog, nur mit Gelände «Fluss»): «Durch den Ort» führt den Fluss knapp am Hauptplatz vorbei durch den
  Kern, «Am Ortsrand» wie bisher, «Zufällig» je zur Hälfte. Der Fluss lässt den Hauptplatz mit einem Kai frei und
  mäandert neben dem Platz nicht. Hauptstrassen und Strassen queren den Fluss auf Brücken (Strassen etwa im rechten
  Winkel), Gassen enden am Ufer. Die Stadtmauer hat dort ein Wassertor; sie besteht dann aus offenen Stücken.
- Form (Dialog, `SETTLEMENT_SHAPE` in `settlementOptions.js`): «Rund um den Platz» (Stern aus Hauptstrassen, mit 30 %
  eine Ringstrasse), «Lang entlang Strasse oder Fluss» (eine Durchgangsstrasse, mit Fluss parallel dazu, kurze
  Seitenstrassen), «Raster (Planstadt)» (vier gerade Hauptstrassen, Seitenstrassen im rechten Winkel, keine Dörfer),
  «Haufendorf» (kurze, gewundene Strassen). «Zufällig» wählt gewichtet nach Ortschaft. Eine Stadt bekommt je nach Form
  zusätzliche kleine Plätze in den Quartieren. Die Form steht in der Meldung nach dem Generieren.
- Tore (Dialog, 1 bis 6, nur mit Stadtmauer): Die Mauerlinie entsteht vor den Strassen (`planWall`). Jede
  Hauptstrasse führt durch ein Tor (Lücke in der Mauer, `roadGates`); die Zahl der Hauptstrassen ist die Zahl der Tore.
  Alle anderen Strassen enden vor der Mauer und queren sie nie, auch nicht an Einmündungen.
- Admin-Seite: Ladentypen, Positionen und ihre Zuordnung (siehe `frontend/src/slices/admin/README.md`, ADM-8, ADM-9).
- Bibliothek: Auswahl «Ladentyp» sortiert passende Interieur-Stempel nach vorne (`usecase/interiorSets.js`), der Rest
  bleibt sichtbar.
- Drehen: Bei einer Auswahl mit Pfad, Fläche, Pinselstrich oder Notiz erscheint ein Rahmen mit rundem Griff; Ziehen dreht
  um die Mitte des Rahmens, Shift in 15°-Schritten (`usecase/rotation.js`). Taste R: 90°; nur Stempel drehen dabei jeder
  an Ort, sonst die ganze Auswahl um ihre Mitte. Notizen bleiben aufrecht und bewegen sich nur.
- Gruppen: «Gruppieren» gibt den Elementen eine gemeinsame `groupId` (`usecase/groups.js`). Klick wählt die ganze Gruppe,
  Alt+Klick ein einzelnes Element; jedes behält sein Aussehen. «Verschmelzen» bleibt für eine Fläche mit einem Aussehen.
  Duplikate bilden eigene Gruppen.
- Mit Gebäuden füllen (Haus bei einer gewählten Fläche, `generation/buildingFill.js`): Reihen in «Richtung der Reihen»,
  die Häuser einer Reihe nebeneinander mit dem Abstand dazwischen; die nächste Reihe beginnt nach dem tiefsten Haus
  der Reihe plus Abstand. Am Rand sucht die Füllung in Schritten von 1 m weiter. Ein Haus steht ganz in der Fläche
  (Ecken drin, keine Kante quert den Umriss) und hält den Abstand. Jede zweite Reihe zeigt in die Gegenrichtung.
  «Dichte»: Dicht (jeder Platz), Normal (85 %), Locker (60 %). Vorher ein Raster aus Bauplätzen in der Grösse des
  grössten Hauses plus Abstand: ein 10 × 5 m Haus belegte einen 13 × 13 m Platz, Plätze über dem Rand blieben leer
  (Test: 120 × 120 m, 10 × 5 m, 3 m Abstand: vorher 57, jetzt etwa 130 von höchstens 138 Häusern).
- Mit Feldern füllen (Ähre bei einer gewählten Fläche): Raster mit Zufall wie der Generator, gedreht nach «Richtung»,
  an der Fläche zugeschnitten (`generation/fieldFill.js`). Zellen über einer Einbuchtung werden geviertelt (höchstens
  zweimal), damit keine Hecke über die Bucht läuft; dort bleibt eine kleine Lücke. Die Felder liegen direkt über der
  Fläche und sind eine Gruppe.
- Gelände-Stempel: Höchstgrösse im Manifest zehnmal grösser (höchstens 10 000 m).
- Bibliothek: Auswahl «Kategorie» filtert nach Gruppe (zum Beispiel «Möbel: alle») oder Unterkategorie («Stühle und
  Bänke»), dazu «Ohne Kategorie». Katalog in `usecase/assetCategories.js` (Gebäude, Strukturen, Deko, Gelände,
  Interieur; Texturen und Pinsel ohne). Das Asset speichert nur den Schlüssel (`map_asset.subcategory`, V80); der
  Server prüft nur die Form. Die mitgelieferten Assets tragen ihn im Manifest (`data.subcategory`); ein Test prüft,
  dass jedes passt. Eigene Assets: Auswahl «Kategorie» im Asset-Dialog. Neue Unterkategorie: im Katalog ergänzen.

## Export für virtuelle Spieltische (Foundry VTT, Universal VTT)

Knopf „VTT-Export“ (Symbol Download) auf jeder Karte der Kartenliste. Ergebnis: ZIP mit `<name>.webp`,
`<name>.foundry.json` (Szene für Foundry 12, geprüft gegen 12.331), `<name>.dd2vtt` (Universal VTT 0.3, Bild
enthalten) und `LIESMICH.txt`.

- Bild: die Ebenenbilder der Höhenstufe 0 (Gelände und Objekte, ohne „zu Beginn aus“), übereinander gelegt.
  Ohne Ebenenbilder meldet der Export „Die Karte hat noch kein Bild“.
- Mauern: Linien mit der Rolle WALL, Stadtmauer-Stempel `ls-wall-*` (Mittellinie der langen Seite), Höhlenumrisse.
- Türen: Linien mit der Rolle DOOR und Tor-Stempel `ls-wall-*-gate`.
- Fenster: Linien mit der Rolle WINDOW. In Foundry: blockiert Bewegung, lässt Sicht und Licht durch.
- Lichter: aus dem Stempelschlüssel (`usecase/vtt/lightSources.js`: Kamin, Herd, Lagerfeuer, Kohlebecken, Fackel,
  Laterne, Schmiede, Ofen, Kerze, Altar, Kronleuchter). Ein neues Licht ist eine neue Zeile dort.
- Raster: erste sichtbare Rasterebene (Quadrat oder Hex mit Spitze oben), sonst Quadrate zu 1,5 m. Einheit `m`.
- Foundry-Szene: Fog of War an (`tokenVision`, `fog.exploration`), Tageslicht mit globalem Licht,
  Flag `realmquill.mapId`.
- Aufbau: `usecase/vtt/vttScene.js` (neutrale Szene, rein), `foundryScene.js` und `universalVtt.js` (Formate, rein),
  `vttPackage.js` (Laden, Bild, ZIP), `useVttExport.js`. Tests: `vttExport.test.js`.
- Mit Verbindung zu Foundry: Knopf „Spieleransicht (Foundry)“ in der grossen Karte, siehe
  `frontend/src/slices/foundry/README.md`.
