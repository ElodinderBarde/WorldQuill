# Map Maker Werkzeuge

# ***Map Maker Werkzeuge***

Diese Seite beschreibt die Werkzeuge im Editor des Map Makers: wie du Stempel setzt, Mauern und Strassen ziehst, Flächen und Pinselstriche malst und deine Karte mit Ebenen ordnest. Den Aufbau des Editors findest du unter [[Überblick Karten]].

**Jede Änderung lässt sich mit Ctrl+Z rückgängig machen und mit Ctrl+Y wiederholen.**

---

![Map Maker mit Werkzeugleiste oben und Bibliothek links](/guide/mapmaker-editor.webp)

## Werkzeuge
Die Werkzeuge stehen in der oberen Leiste. Der Buchstabe in Klammern ist das Tastenkürzel.

- "Auswählen" (V): wählt Elemente. Ziehen über leere Fläche zieht einen Rahmen. Shift + Klick wählt mehrere.
- "Ansicht verschieben" (H oder Leertaste): verschiebt die Ansicht, ohne etwas zu ändern
- "Stempel" (S): setzt das gewählte Asset aus der Bibliothek. Jeder Klick setzt einen Stempel. Esc beendet.
- "Pfad (Mauer, Strasse, Fluss)" (L): zeichnet Linien. Jeder Klick setzt einen Punkt.
- "Fläche" (F): zeichnet eine Fläche mit Füllung, zum Beispiel Wiese, Wasser oder Pflaster
- "Pinsel" (B): malt frei mit einer Pinselspitze oder einem Muster
- "Stempelpinsel (Wald, Steine, Büsche streuen)" (K): streut viele Stempel auf einmal
- "Felspinsel (Höhlenwände, Gelände, Klippen)" (W): malt Höhlengänge, Geländestücke mit rauem Rand oder Hangkanten
- "Notiz" (N): setzt eine Notiz auf die Karte

**Beim Pfad und bei der Fläche gilt: Klicken setzt Punkte. Doppelklick oder Enter beendet. Ein Klick auf den ersten Punkt schliesst die Form. Die Rücktaste entfernt den letzten Punkt, Esc bricht ab.**

### Stempel
- Ein Asset in der Bibliothek anklicken, dann auf die Karte klicken
- Oder das Asset direkt aus der Bibliothek auf die Karte ziehen

### Pfad
Im Eigenschaften-Panel stellst du den Pfad vor dem Zeichnen ein.

- Auswahlfeld "Art": "Mauer", "Tür", "Fenster", "Strasse", "Fluss" oder "Linie". Die Art setzt Farbe und Breite.
- "Farbe" und "Breite"
- "Belag" (nur bei Strassen): zum Beispiel Erde, Kies, Kopfsteinpflaster, Steinplatten oder Holzbohlen
- "Gestrichelt"
- "Eckige Enden": die Linie endet genau am Endpunkt, auch die Ecken sind eckig. Gut für lose Mauerstücke. Ohne Haken sind Enden und Ecken rund.
- "Ecken abrunden": macht aus geraden Ecken Bögen

### Fläche
- "Form": "Frei", "Rechteck", "Ellipse", "Stern" oder "Sechseck". Shift macht Formen gleichmässig.
- Füllung: Farbe, Muster oder Textur
- "Deckkraft" und "Weicher Rand": ein weicher Rand lässt die Fläche sanft in die Umgebung übergehen
- "Umgebungstyp": für Welt- und Regionskarten, zum Beispiel Wald, Wüste, Gebirge oder Meer

### Pinsel
- Pinselart "Spitze": malt mit einer Farbe
- Pinselart "Muster": malt mit einem Muster, zum Beispiel Wiese
- Pinselart "Verblenden": macht die aktive Ebene durchsichtig, wo du malst
- Pinselart "Weichzeichnen": verwischt, was unter dem Strich liegt
- "Form": frei, als Linie oder als Form
- "Spitze": weitere Spitzen findest du in der Bibliothek im Bereich "Pinsel"
- "Pinselgrösse", "Deckkraft" bzw. "Stärke"

**Ctrl beim Ziehen malt eine gerade Linie.**

### Stempelpinsel
- Auswahlfeld "Vorlage": "Wald licht", "Wald mittel", "Wald dicht", "Steine verteilen" oder "Büsche"
- "Pinselradius" und "Dichte"
- "Kleinste Grösse" und "Grösste Grösse"
- Checkboxen "Zufällig drehen" und "Zufällig spiegeln"

Ein Zug ist ein Schritt für Rückgängig. Ziehst du nochmals darüber, füllt der Pinsel nur Lücken.

### Felspinsel
Du ziehst eine Linie. Der Felspinsel malt daraus eine Form, die der Linie nur ungefähr folgt.

- "Höhle": Ziehen malt einen Gang mit Wänden. Ausserhalb der Höhle ist alles Fels (schwarz). Neue Gänge verbinden sich mit der Höhle der Ebene; eine Schleife lässt in der Mitte einen Felspfeiler stehen.
- "Gelände": Ziehen malt ein Geländestück mit rauem Rand, zum Beispiel Felsen oder Gefälle. Füllung und "Mit Umriss" stellst du wie bei der Fläche ein. Hier wird nichts schwarz.
- "Breite": Breite des Gangs oder des Stücks
- "Rauheit": 0 gibt einen glatten Rand, ein hoher Wert einen stark unregelmässigen
- Checkbox "Wegnehmen" (nur Höhle): der Strich füllt Fels auf, statt einen Gang zu öffnen
- "Klippe": Ziehen zeichnet eine Hangkante mit dem Bild der geraden Klippe aus der Bibliothek. Das Bild wiederholt sich entlang der Linie und folgt ihren Bögen. Die hohe Seite liegt links der Zeichenrichtung.
  - Auswahlfeld "Klippe": "Klippe gerade" mit 2, 4, 8 oder 12 Feldern. Längere Stücke wiederholen sich weniger sichtbar.
  - Eingabefeld "Breite": Breite des Klippenbandes

Eine Klippe ist ein Element "Klippe" auf der Gelände-Ebene, unter den Gebäuden. Ihre Punkte verschiebst du wie bei einem Pfad. Im Eigenschaften-Panel änderst du "Klippe" und "Breite"; der Button "Seite wechseln" tauscht die hohe und die tiefe Seite. Bögen, Ecken und Enden setzt du als Klippen-Stempel dazu ("Klippe Bogen", "Klippe Ecke", "Klippe Auslauf"): Sie haben dieselbe Grafik.

**Der Geländemodus malt eine Fläche von oben, zum Beispiel ein Felsfeld. Für eine Hangkante mit Abbruchwand nimmst du den Modus "Klippe".**

Die Höhle ist ein Element "Höhle" in der Ebene "Gelände". Wählst du ihre Wand an, änderst du "Wandfarbe", "Wandstärke" und "Fels aussen".

Checkbox "Wie Klippen zeichnen" (Feld "Felsstruktur", Standard: ein): Fels und Wand erhalten eine Steinstruktur, die Wand eine dunkle Abbruchkante und einen hellen Grat. So sehen die Wände wie die gezeichneten Klippen der Bibliothek aus. Ohne Haken zeichnet der Map Maker flache Farben.

**Elemente in Ebenen über der Höhle bleiben auch auf dem Fels sichtbar, zum Beispiel das Raster. Den Boden der Gänge malst du mit Pinsel oder Fläche über der Höhle.**

### Notiz
Ein Klick auf die Karte setzt eine Notiz. Den Text und die Farbe änderst du danach im Eigenschaften-Panel.

**Notizen sind nur für dich. Sie erscheinen nicht auf der Ortskarte und zählen nicht für die Generierung.**

---

## Elemente bearbeiten
Wählst du ein oder mehrere Elemente, zeigt das Eigenschaften-Panel oben eine Reihe Buttons:

- Duplizieren (Ctrl+D)
- Ganz nach vorne / Ganz nach hinten
- Drehen: dreht um 90° (Taste R)
- Spiegeln (Taste M, nur Stempel)
- Mit Feldern füllen (Ähre, nur bei einer Fläche): siehe [[Map Maker Generator]]
- Mit Gebäuden füllen (Haus, nur bei einer Fläche): siehe [[Map Maker Generator]]
- Füllen (Farbeimer, nur bei einem Pinselstrich oder Pfad): legt eine Fläche in der Form der Linie direkt darunter. Die Linie bleibt als Umriss. Die Füllung kommt vom Werkzeug "Fläche"; danach ist die neue Fläche gewählt, und du änderst sie im Eigenschaften-Panel.
- Gruppieren / Gruppierung aufheben
- Verschmelzen: macht aus mehreren Flächen oder Pinselstrichen ein Element
- Löschen (Entf)

Darunter stehen die Werte des Elements, zum Beispiel "Ebene", "Grösse (längere Seite)", "Drehung", "Deckkraft", "Farbe" oder "Breite".

### Verschieben
- Element mit der Maus ziehen
- Pfeiltasten: kleiner Schritt, mit Shift ein grosser Schritt
- Alt beim Ziehen: rastet für diesen Zug nicht am Raster ein

### Drehen
Bei Pfaden, Flächen, Pinselstrichen und Notizen erscheint ein Rahmen mit einem runden Griff. Ziehen am Griff dreht frei um die Mitte. Mit Shift dreht der Griff in 15°-Schritten. Taste R dreht um 90°: Stempel drehen dabei jeder an seinem Ort, sonst dreht die ganze Auswahl um ihre Mitte.

### Strecken
Gelände- und Strukturstempel (zum Beispiel Hecken, Mauern, Klippen) haben Griffe an den Seiten. Damit streckst du den Stempel. Im Eigenschaften-Panel stehen dann "Breite", "Länge" und der Button "Seitenverhältnis zurücksetzen".

### Gruppen
"Gruppieren" hält mehrere Elemente zusammen. Ein Klick wählt die ganze Gruppe, sie lässt sich zusammen verschieben und drehen. Jedes Element behält sein Aussehen.

- Alt + Klick: wählt ein einzelnes Element in der Gruppe

**Verschmelzen ist etwas anderes: Es macht aus mehreren Flächen eine einzige Fläche mit einem Aussehen.**

### Shop-Name
Ein Gebäudestempel (zum Beispiel eine Taverne) hat das Feld "Shop-Name". Beim Veröffentlichen bekommt der neue Shop diesen Namen. Leer wählt der Namensgenerator einen Namen.

---

## Bibliothek
Die Bibliothek enthält alle Assets. Oben wählst du den Bereich: "Gebäude", "Strukturen", "Deko", "Gelände", "Interieur", "Texturen" oder "Pinsel".

- Eingabefeld "Suchen": sucht nach Namen
- Auswahlfeld "Kategorie": "Alle", eine ganze Gruppe (zum Beispiel "Möbel: alle") oder eine Unterkategorie (zum Beispiel "Stühle und Bänke"). "Ohne Kategorie" zeigt Assets ohne Kategorie.
- Auswahlfeld Stil: zum Beispiel "Standard" oder "Simpel"
- Auswahlfeld "Ladentyp" (nur bei Interieur): sortiert die passenden Möbel nach vorne
- Checkbox "Nur passend zu «Kartentyp»": zeigt nur Assets, die zum Kartentyp passen
- Button Reihenfolge ändern: danach ziehst du die Assets in deine Reihenfolge. Sie gilt nur für dich.
- Stift auf einem Asset: öffnet "Bearbeiten" (Name, Kategorie, Stil, Grösse, Kartentypen)
- Button "Asset hochladen": lädt ein eigenes Bild hoch (SVG, PNG oder WebP, höchstens 5 MB, Ansicht von oben)
- Button "Pinsel importieren" (nur im Bereich "Pinsel"): übernimmt Pinsel aus GIMP, Photoshop, Krita oder Bilddateien

**Beide Buttons gibt es auch bei einer Live-Karte. Die Bibliothek gehört dir, nicht der Karte.**

**Ein Klick auf eine Textur wählt das Flächenwerkzeug mit dieser Textur. Ein Klick auf einen Pinsel wählt den Pinsel mit dieser Spitze.**

---

## Ebenen
Eine Karte besteht aus Ebenen. Jede Ebene hat eine Art: "Gelände", "Objekte", "Raster" oder "Notizen". Neue Elemente kommen in die aktive Ebene, wenn sie passt.

- Auswahlfeld "Höhenstufe": wählt die Stufe, die du bearbeitest. Brücken, Dächer und Obergeschosse liegen höher, Keller tiefer.
- Checkbox "Höhere Stufen ausblenden (sonst transparent)"
- Auswahlfeld Art und Button "Ebene": legt eine neue Ebene an

Die Liste zeigt eine Gruppe pro Höhenstufe, die oberste zuerst, zum Beispiel "Obergeschoss (+1)", "Boden (0)" und "Untergrund (-1)". Die Kopfzeile der aktiven Höhenstufe ist hervorgehoben. In der Kopfzeile:

- Pfeil: klappt die Gruppe zu oder auf
- Auge: blendet alle Ebenen der Höhenstufe auf einmal aus oder ein
- Klick auf den Namen: macht die Höhenstufe aktiv
- Zahl: Anzahl Ebenen der Stufe, "leer" ohne Ebene

Darunter stehen die Ebenen der Höhenstufe, eingerückt:

- Auge: wechselt zwischen "Sichtbar", "Teilweise (transparent)" und "Ausgeblendet"
- Klick auf den Namen: macht die Ebene aktiv
- Schloss: sperrt die Ebene gegen Änderungen
- Pfeile: ändern die Reihenfolge der Ebenen innerhalb der Höhenstufe

Raster-Ebenen stehen über den Gruppen, weil das Raster für die ganze Karte gilt.

**Eine ausgeblendete Höhenstufe speichert der Map Maker mit der Karte. Ihre Ebenen lassen sich nicht bearbeiten und sind auf der Ortskarte zu Beginn ausgeblendet.**

Einstellungen der aktiven Ebene:

- "Name" und "Höhenstufe"
- Bei einer Raster-Ebene: "Rasterform", "Feldgrösse", "Linienfarbe", "Deckkraft" und Checkbox "Einrasten"
- Button "Mit «Ebene» zusammenführen": verschiebt alle Elemente in die Ebene darunter
- Button "Ebene löschen"

**Ebenen erscheinen auch auf der Ortskarte. Dort blendet das Panel "Kartenebenen" jede Ebene einzeln ein und aus, zum Beispiel Geheimgänge.**

---

## Elemente
Der Reiter "Elemente" listet alle Elemente einer Ebene.

- Auswahlfeld Ebene: wählt die Ebene
- Eingabefeld "Suchen" und Auswahlfeld "Alle Arten": filtern die Liste
- Klick auf ein Element: wählt es und zeigt es auf der Karte. Ctrl oder Shift wählt mehrere.
- Griff links: zieht das Element nach oben oder unten. Oben in der Liste heisst zuoberst auf der Karte. Alt + Pfeil verschiebt um eine Stelle.
- Button Löschen: löscht das Element

---

## Tastenkürzel

| Taste | Wirkung |
| --- | --- |
| V | Auswählen |
| H oder Leertaste | Ansicht verschieben |
| S | Stempel |
| L | Pfad |
| F | Fläche |
| B | Pinsel |
| K | Stempelpinsel |
| W | Felspinsel |
| N | Notiz |
| Ctrl+Z / Ctrl+Y | Rückgängig / Wiederholen |
| Entf | Löschen |
| Ctrl+D | Duplizieren |
| Ctrl+A | Alles in der Ebene wählen |
| Pfeiltasten | Bewegen (Shift: weiter) |
| R | Drehen |
| M | Spiegeln |
| G | Am Raster einrasten ein / aus |
| 0 | Ganze Karte zeigen |
| Mausrad | Zoom |
| Mittlere Maustaste | Ansicht ziehen |
