# Überblick Karten

# ***Karten***

Auf der Kartenseite zeichnest du eigene Karten: Dörfer, Städte, Ruinen, Battlemaps, Interieurs, Höhlen und Weltkarten. Das Werkzeug dafür heisst Map Maker. Du setzt Stempel (Häuser, Bäume, Möbel), zeichnest Mauern, Strassen und Flüsse und malst mit Pinseln. Der Zauberstab generiert dir auf Knopfdruck eine ganze Ortschaft.

Eine Karte beginnt als Entwurf. Erst wenn du sie veröffentlichst, ist sie live. Eine live Karte mit Ortschaft erscheint auf der Ortskarte der Startseite und der Weltseite. Wie du dort Markierungen, Gebiete und Ebenen setzt, beschreibt [[Überblick Karte]].

**Ein Entwurf speichert automatisch. Du musst nichts von Hand speichern.**

Mehr Details findest du auf diesen Seiten:

- [[Map Maker Werkzeuge]]: Werkzeuge, Bibliothek, Ebenen, Elemente, Gruppen, Drehen und Tastenkürzel
- [[Map Maker Generator]]: Ortschaft und Interieur generieren, Interieurs aller Gebäude, Mit Feldern und Mit Gebäuden füllen, Siedlungsregeln und Veröffentlichen

---

![Kartenliste mit Neue Karte, Entwürfe und Siedlungsregeln](/guide/karten-uebersicht.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Neue Karte | Startet einen Assistenten für eine neue Karte. |
| ② | Entwürfe anpassen | Angefangene Karten weiterzeichnen. |
| ③ | Siedlungsregeln | Vorgaben für Ortschaften, die RealmQuill erzeugt. |
| ④ | Vorhandene Karten | Zeigt die fertigen Karten. |
| ⑤ | Entwürfe | Zeigt die Karten, die noch nicht fertig sind. |
| ⑥ | Suche | Findet eine Karte nach Name, Typ oder Ort. |
| ⑦ | Bearbeiten | Öffnet die Karte im Map Maker. |

## Elemente

### ①②③ Einstieg
Oben stehen drei grosse Buttons:

- Button "Neue Karte": startet den Assistenten für eine neue Karte (siehe unten)
- Button "Entwürfe anpassen": zeigt die angefangenen Karten und offene Änderungen an live Karten. Die Zahl zeigt die Anzahl Entwürfe.
- Button "Siedlungsregeln": öffnet die Regeln für generierte Ortschaften (siehe [[Map Maker Generator]])

### ④⑤⑥⑦ Kartenliste
- Reiter "Vorhandene Karten (n)": alle live Karten
- Reiter "Entwürfe (n)": alle Entwürfe
- Eingabefeld "Name, Typ oder Ort": sucht in der Liste

Jede Karte ist eine Kachel mit Vorschaubild, Name, Kartentyp, Ortschaft und Datum. Ein Schild zeigt den Stand: "Live", "Entwurf" oder "Änderung" (Entwurf einer live Karte).

- Klick auf das Vorschaubild: öffnet die Karte
- Button "Weiterzeichnen": öffnet einen Entwurf im Editor
- Button "Bearbeiten": öffnet einen neuen Entwurf einer live Karte
- Button "Entwurf öffnen": öffnet den schon vorhandenen Entwurf einer live Karte
- Button Kopieren: kopiert die Karte als neuen Entwurf
- Button Löschen: löscht die Karte nach einer Rückfrage

Unter den eigenen Karten steht der Bereich "Generierte Interieurs". Er enthält die Interieurs aus "Interieurs aller Gebäude generieren", je Ortskarte ein aufklappbarer Eintrag "Interieurs von «Name» (n)". Ist die Ortskarte gelöscht, steht dort "Unbekannte Karte". Im Reiter "Entwürfe" hat jede Gruppe den Button "Alle veröffentlichen": Er macht alle Interieurs der Gruppe live, und jeder Shop zeigt danach sein Interieur. Live Interieurs stehen im Reiter "Vorhandene Karten" ebenso in einer eigenen Gruppe.

**Löschst du die Änderung einer live Karte, bleibt die live Karte unverändert. Löschst du eine live Karte, ist auch ihr offener Entwurf weg.**

---

## Neue Karte
Der Assistent führt in sechs kurzen Schritten zur neuen Karte. Alles lässt sich später im Editor ändern. Links siehst du die Schritte, rechts eine Vorschau.

1. "Kartentyp": "Dorf", "Stadt", "Ruine", "Battlemap", "Interieur", "Weltkarte" oder "Höhle". Eine Weltkarte ist 1600 × 1000 km gross (1 km pro Pixel). Der Typ setzt passende Startwerte für Grösse, Massstab, Raster und Untergrund.
2. "Name und Ort": Eingabefeld "Name der Karte", Auswahlfeld "Welt" und Auswahlfeld "Ortschaft". Welt und Ortschaft sind freiwillig.
3. "Grösse und Massstab": Breite, Höhe und Massstab (zum Beispiel "25 cm pro Pixel" für Dörfer)
4. "Raster": Quadrate, Sechsecke oder kein Raster, dazu "Feldgrösse", "Linienfarbe" und "Deckkraft"
5. "Untergrund": Boden, der die ganze Karte füllt, zum Beispiel Wiese, Pflaster oder Holzboden
6. "Übersicht": zeigt alle Angaben. "Ändern" springt zurück zu einem Schritt.

**Willst du die Karte auf der Ortskarte sehen, wähle im Schritt "Name und Ort" eine Ortschaft. Eine Battlemap legst du vorher in der [[Überblick Welt]] an (Rechtsklick auf die Ortschaft, "Neue Battlemap").**

---

## Editor
Der Editor füllt den ganzen Bildschirm.

![Map Maker mit Bibliothek, Karte und Tastenkürzeln](/guide/mapmaker-editor.webp)

### Obere Leiste
- Button "Zur Übersicht": zurück zur Kartenliste
- Name der Karte und Stand ("Entwurf", "Änderung" oder "Live")
- Werkzeuge: Auswählen, Ansicht verschieben, Stempel, Pfad, Fläche, Pinsel, Stempelpinsel, Notiz (siehe [[Map Maker Werkzeuge]])
- Buttons "Rückgängig" und "Wiederholen"
- Buttons "Verkleinern", "Vergrössern" und "Ganze Karte", dazwischen der Zoom in Prozent
- Button "Am Raster einrasten" (Magnet): Stempel und Punkte rasten am Raster ein
- Speicherstand: "Gespeichert", "Änderungen …", "Speichert …", "Nicht gespeichert" oder "Konflikt"
- Button "Ortschaft generieren" (Zauberstab) oder bei einem Interieur "Interieur generieren" (Sessel)
- Button "Interieurs aller Gebäude generieren" (Gebäude, nur bei Dorf und Stadt; siehe [[Map Maker Generator]])
- Button "Karteneinstellungen" (Zahnrad)
- Button "Veröffentlichen": macht den Entwurf zur live Karte (siehe [[Map Maker Generator]])

### Linke Seite
Drei Reiter:

- "Bibliothek": alle Stempel, Texturen und Pinsel
- "Ebenen": die Ebenen der Karte, nach Höhenstufe gruppiert
- "Elemente": alle Elemente der gewählten Ebene als Liste

Ziehe den rechten Rand der linken Seite, um sie breiter oder schmaler zu machen. Ein Doppelklick auf den Rand stellt die Standardbreite wieder her. Der Browser merkt sich die Breite für alle Karten.

### Mitte
Die Zeichenfläche. Das Mausrad zoomt, die mittlere Maustaste oder die Leertaste verschiebt die Ansicht.

### Rechte Seite
Das Eigenschaften-Panel. Es zeigt die Einstellungen des aktiven Werkzeugs oder der gewählten Elemente. Ohne Auswahl zeigt es die Grösse der Karte, die Anzahl Elemente und Ebenen und alle Tastenkürzel.

### Live Karte ansehen
Eine live Karte öffnet sich nur zum Ansehen. Ein Hinweis oben sagt das.

- Button "Bearbeiten" / "Entwurf öffnen": öffnet einen Entwurf. Die live Karte bleibt bis zum nächsten Veröffentlichen unverändert.

### Konflikt
Hast du dieselbe Karte in zwei Fenstern offen, meldet der Editor einen Konflikt.

- Button "Andere Version laden": lädt die Version aus dem anderen Fenster
- Button "Meine Version behalten": überschreibt mit deiner Version

---

## Karteneinstellungen
- Eingabefeld "Name"
- Auswahlfeld "Kartentyp"
- Auswahlfeld "Welt" und "Ortschaft"
- Eingabefelder "Breite" und "Höhe"
- Auswahlfeld "Massstab"
- Bereich "Untergrund": Boden der ganzen Karte
- Button "Übernehmen": speichert die Einstellungen
- Button "Abbrechen"

**Eine kleinere Karte schneidet keine Elemente ab. Elemente ausserhalb bleiben erhalten.**
