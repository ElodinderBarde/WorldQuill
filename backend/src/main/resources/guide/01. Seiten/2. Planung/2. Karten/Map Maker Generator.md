# Map Maker Generator

# ***Map Maker Generator***

Der Map Maker kann Karten für dich erzeugen: eine ganze Ortschaft mit Strassen, Häusern und Läden, ein Interieur mit Räumen und Möbeln, eine Weltkarte mit Kontinenten und Klimazonen oder eine Fläche voller Felder. Danach änderst du alles von Hand weiter. Beim Veröffentlichen erzeugt der Map Maker auf Wunsch auch Markierungen, Shops und NPCs für die Ortskarte.

Den Aufbau des Editors findest du unter [[Überblick Karten]], die Zeichenwerkzeuge unter [[Map Maker Werkzeuge]].

**Jede Generierung ist ein einziger Schritt. Ctrl+Z entfernt die ganze Generierung wieder.**

---

![Dialog Ortschaft generieren](/guide/mapmaker-generieren.webp)

## Ortschaft generieren
Der Zauberstab in der oberen Leiste öffnet den Dialog. Jedes leere Feld wählt der Generator zufällig. Hat die Karte schon Elemente, kommen die generierten Elemente dazu.

- Auswahlfeld "Ortschaft": "Dorf", "Stadt" oder "Ruine"
- Auswahlfeld "Stil der Stempel": zum Beispiel "Standard"
- Eingabefeld "Einwohner"
- Eingabefeld "Einwohner je Zweckgebäude": Zweckgebäude sind Taverne, Schmiede, Rathaus usw.
- Auswahlfeld "Dichte": "Locker", "Mittel" oder "Dicht"
- Auswahlfeld "Stadtmauer": "Zufällig", "Ja" oder "Nein"
- Auswahlfeld "Form": "Rund um den Platz", "Lang entlang Strasse oder Fluss", "Raster (Planstadt)" oder "Haufendorf"
- Eingabefeld "Tore": 1 bis 6, nur mit Stadtmauer. Jede Hauptstrasse führt durch ein Tor.
- "Gelände": "Zufällig" oder eine Auswahl aus "Wald", "Fluss", "Küste mit Hafen", "Felsen und Hügel" und "Felder"
- Auswahlfeld "Flusslauf": "Durch den Ort" oder "Am Ortsrand", nur mit Fluss
- Eingabefeld "Startwert": gleicher Startwert und gleiche Angaben geben die gleiche Ortschaft
- Checkbox "Läden mit Item-Presets füllen" (Feld "Item-Presets"): wählt beim Veröffentlichen "Shops" und "Sortiment" schon vor. Die Läden erhalten dann Items nach ihrem Ladentyp.
- Button "Generieren"
- Button "Abbrechen"

Nach dem Generieren zeigt eine Meldung, was der Generator gebaut hat, zum Beispiel die Form und den Startwert.

**Hat die Karte eine Ortschaft, gelten die Siedlungsregeln (siehe unten). Geforderte Shops baut der Generator zuerst, verbotene Ladentypen lässt er weg.**

---

## Weltkarte generieren
Bei einer Karte vom Typ "Weltkarte" steht statt des Zauberstabs eine Weltkugel in der oberen Leiste. Sie füllt die Karte mit Meer, Kontinenten, Gebirgen und Klimazonen. Jede Zone ist ein Gebiet mit Umgebungstyp und weichem Rand (zum Beispiel "Wald", "Wüste", "Eis und Schnee"), dazu kommen Flüsse. Oben und unten ist es kalt, in der Mitte warm; Gebirge sind kühler.

- Auswahlfeld "Land": "Wenig Land (Inseln)", "Ausgewogen" oder "Viel Land"
- Auswahlfeld "Kontinente": 1 bis 6 Kerne der Landmassen. Nahe Kerne wachsen zu einem Kontinent zusammen.
- Auswahlfeld "Klima": "Kalt", "Gemässigt" oder "Warm"
- Auswahlfeld "Flüsse": "Keine", "Wenige" oder "Viele". Jeder Fluss fliesst bis ins Meer.
- Eingabefeld "Startwert": gleicher Startwert und gleiche Angaben geben dieselbe Welt
- Button "Generieren"
- Button "Abbrechen"

Danach änderst du die Gebiete wie gemalte Gebiete: Umgebungstyp, weicher Rand und Form in den Eigenschaften.

**Die Weltkarte hat noch keine Städte, Strassen und Namen. Diese setzt du von Hand.**

---

## Interieur generieren
Bei einer Karte vom Typ "Interieur" steht statt des Zauberstabs ein Sessel in der oberen Leiste. Er erzeugt einen Grundriss mit Wänden, Türen, Fenstern, Böden, Raumnamen und Möbeln.

- Auswahlfeld "Gebäudetyp": ein Wohnhaus oder ein Ladentyp, oder "Zufällig"
- Auswahlfeld "Räume": Anzahl Räume oder "Nach Grösse"
- Eingabefeld "Startwert": gleicher Startwert gibt denselben Grundriss
- Button "Generieren"
- Button "Abbrechen"

**Alle Räume sind über Türen erreichbar. Treppen und Obergeschosse erzeugt der Generator noch nicht.**

### Interieurs aller Gebäude generieren
Bei einer Karte vom Typ "Dorf" oder "Stadt" steht in der oberen Leiste der Button "Interieurs aller Gebäude generieren" (Gebäude-Symbol). Er erzeugt für jedes Gebäude der Karte eine eigene Interieur-Karte als Entwurf.

- Der Gebäudetyp kommt vom Gebäude-Flag des Stempels. Ein Bauernhaus gibt ein Wohnhaus, eine Schmiede eine Schmiede. Gebäude ohne passenden Typ erhalten einen Gemischtwarenladen.
- Der Name der neuen Karte ist der Shop-Name oder der Name des Stempels, mit dem Zusatz "(Innen)".
- Gebäude, die schon ein Interieur haben, überspringt der Generator. Ein zweiter Klick erzeugt also nur die Interieurs neuer Gebäude.
- Ein Fortschrittsbalken zeigt das aktuelle Gebäude. "Abbrechen" hält nach dem aktuellen Gebäude an.

Der Button erscheint auch auf einer live Karte, die du nur ansiehst. Die Interieurs erscheinen in der Kartenliste unter "Generierte Interieurs" (siehe [[Überblick Karten]]).

Ein live Interieur gehört zum Shop seines Gebäudes. Der Shop zeigt es als erstes Stockwerk "Erdgeschoss (Karte)" (siehe [[Überblick Shops]]). Zwei Wege machen die Interieurs live:

- Checkbox "Generierte Interieurs mitveröffentlichen" im Dialog "Veröffentlichen" der Ortskarte (Standard ein)
- Button "Alle veröffentlichen" in der Kartenliste, Reiter "Entwürfe", bei jeder Gruppe "Interieurs von «Name»"

Die Kartenbilder der Interieurs entstehen danach im Hintergrund, eines nach dem anderen, auch wenn du die Seite wechselst. Öffnest du einen Shop, dessen Interieur noch wartet, kommt es als nächstes an die Reihe.

**Der Shop braucht die veröffentlichte Ortskarte mit "Shops für Gebäude mit Shop-Typ erstellen". Erst dann kennt der Shop sein Gebäude.**

**Schliesst du den Browser, bevor alle Bilder fertig sind, entstehen die fehlenden Bilder beim nächsten Öffnen des Shops.**

---

## Mit Feldern füllen
Wähle eine Fläche und klicke im Eigenschaften-Panel auf die Ähre. Der Dialog teilt die Fläche in Äcker und Weiden, wie der Generator bei einem Dorf.

- "Feldgrösse": Seitenlänge eines Feldes
- "Richtung": Vorschlag ist die längste Kante der Fläche
- "Abstand zwischen Feldern"
- "Startwert": gleicher Startwert, gleiche Felder
- "Feldarten": "Kornfeld", "Gepflügter Acker", "Grünes Feld", "Weide"
- Checkbox "Hecken um die Felder"
- Checkbox "Gezeichnete Fläche als Untergrund behalten"
- Button "Füllen"
- Button "Abbrechen"

Die Felder liegen direkt über der Fläche und bilden eine Gruppe.

---

## Mit Gebäuden füllen
Wähle eine Fläche und klicke im Eigenschaften-Panel auf das Haus. Der Dialog setzt Häuser des Generators in Reihen dicht nebeneinander in die Fläche.

- "Stil": Stil der Stempel, zum Beispiel "Standard"
- "Gebäudeart": "Wohnhäuser", "Reihenhäuser", "Stadthäuser" oder "Höfe"
- "Richtung der Reihen": Vorschlag ist die längste Kante der Fläche
- "Abstand zwischen Häusern"
- Auswahlfeld "Dichte": "Dicht" (jeder freie Platz bekommt ein Haus), "Normal" oder "Locker" (lassen Plätze leer)
- "Startwert": gleicher Startwert, gleiche Häuser
- Button "Füllen"
- Button "Abbrechen"

Die Häuser einer Reihe stehen mit dem gewählten Abstand nebeneinander, die nächste Reihe folgt mit demselben Abstand. Am Rand der Fläche sucht der Dialog jeden Platz, auf den noch ein Haus passt. Ein Haus steht ganz in der Fläche und hält den Abstand zu den anderen Häusern. Jede zweite Reihe zeigt in die Gegenrichtung, so liegen die Fronten zweier Reihen an derselben Gasse. Die Häuser liegen direkt über der Fläche und bilden eine Gruppe.

**Gebäude mit Zweck (Taverne, Schmiede, ...) setzt "Mit Gebäuden füllen" nicht. Setze sie von Hand oder mit "Ortschaft generieren".**

---

## Veröffentlichen
Der Button "Veröffentlichen" macht den Entwurf zur live Karte. Ist die Karte schon live, ersetzen die Änderungen die live Karte.

Hat die Karte eine Ortschaft, fragt der Dialog, was der Map Maker auf der Ortskarte erzeugen soll:

- Checkbox "Markierungen auf der Ortskarte setzen oder verschieben (Gebäude mit Flag)": eine Markierung pro Gebäude, zum Beispiel Taverne oder Kirche
- Checkbox "Shops für Gebäude mit Shop-Typ erstellen (nur fehlende)": legt für jedes Ladengebäude einen Shop an
- Checkbox "Sortiment für neue Shops aus den Vorlagen des Shop-Typs anlegen": füllt die neuen Shops mit Waren
- Checkbox "NPCs erstellen: Personal neuer Shops, Tagesablauf nach den Siedlungsregeln"
- Eingabefeld "Einwohner für die Wohnhäuser (leer: keine Familien)": verteilt Familien auf die leeren Wohnhäuser
- Button "Veröffentlichen"
- Button "Abbrechen"

Vor dem Veröffentlichen erstellt der Map Maker die Kartenbilder (ein Bild pro Ebene). Die Ortskarte zeigt die neue Karte darum sofort, ohne Wartezeit. Bei einer Änderung einer live Karte ersetzen die neuen Bilder die alten.

Die Karte ist sofort live. Markierungen, Shops und NPCs entstehen danach im Hintergrund. Über der Karte zeigt ein Balken den Stand, zum Beispiel "20 von 45 Gebäude erledigt". Danach erscheint ein Bericht.

- Button "Erneut versuchen": nach einem Fehler
- Button "Ausblenden": schliesst die Meldung

**Erneutes Veröffentlichen erzeugt nichts doppelt. Verschiebst du einen Stempel, wandert seine Markierung mit. Entfernst du einen Stempel, verschwindet seine Markierung; der Shop bleibt, weil er Waren und Notizen haben kann.**

**Bewohnte Häuser bekommen eine Markierung "Wohnhaus Familie ..." auf der Ebene "Wohnhäuser". Diese Ebene ist auf der Ortskarte anfangs ausgeblendet.**

**Gebäude mit Gebäude-Flag (Läden, Tempel, ...) kommen auf die Ebene "Gebäude". Markierungen aus früheren Veröffentlichungen ohne Ebene erhalten sie beim nächsten Veröffentlichen. Eine Ebene, die du selbst gewählt hast, bleibt.**

Die neuen Shops findest du unter [[Überblick Shops]], die neuen NPCs unter [[Überblick NPCs]]. Die Markierungen siehst du auf der Ortskarte (siehe [[Überblick Karte]]).

---

## Siedlungsregeln
Der Button "Siedlungsregeln" auf der Kartenseite öffnet die Regeln für generierte Ortschaften. Ein Beispiel: "Jede konföderierte Stadt hat eine Pontisbank." Ohne Regel erzeugt der Generator nur zufällige Läden.

Die Seite hat vier Reiter.

### Regeln
- Reiter "Regeln (n)": alle Regeln
- Auswahlfeld "Alle Welten": filtert die Regeln nach Welt
- Button "Neue Regel" (ohne Regeln: "Erste Regel anlegen"): öffnet den Dialog "Neue Regel"
- Schalter: schaltet eine Regel ein oder aus
- Buttons Bearbeiten, Kopieren und Löschen

Im Dialog "Neue Regel" / "Regel bearbeiten":

- Eingabefeld "Name"
- Auswahlfeld "Gilt in": eine Welt oder "Alle Welten"
- Eingabefeld "Priorität": höher gewinnt
- "Bedingungen": wann die Regel gilt, nach "Ortsart", "Fraktion" oder "Kartentyp"
- "Läden": Ladentyp mit "Mindestens" und Anzahl oder als verboten, dazu optional feste Namen
- "Spezialregel": freier Text für alles, was die Auswahlfelder nicht abbilden

### Testlauf
- Auswahlfeld "Ortschaft" und "Kartentyp"
- Das Ergebnis erscheint, sobald eine Ortschaft gewählt ist. Es zeigt, welche Läden die Regeln für diese Ortschaft verlangen.
- Button "Neu würfeln": würfelt den Testlauf neu
- Ergebnis: Tabelle mit Ladentyp, Name, Herkunft und Personal. Ein Button würfelt einen anderen Namen.

### Ladentypen und Positionen
Zeigt, welche Positionen (zum Beispiel Wirt, Schankmagd) zu welchem Ladentyp gehören. Diese Positionen bekommt das Personal beim Veröffentlichen.

### Tagesablauf
Zeigt pro Ladentyp die Arbeitszeit und wann der Laden Gäste hat. Nach diesen Regeln bekommt jeder NPC beim Veröffentlichen einen Tagesablauf. Den Tagesablauf eines einzelnen NPC siehst du auf seiner Detailseite (siehe [[Überblick NPCs]]).
