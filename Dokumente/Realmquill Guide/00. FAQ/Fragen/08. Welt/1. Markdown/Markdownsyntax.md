# Markdownsyntax

# Markdown selbst schreiben

Markdown ist ein mächtiges Werkzeug welches erlaubt verschiedene Texthervorhebungen vorzunehmen: 

Wenn beim schreiben keine Hilfen vorhanden sind können die Schreibweisenb dieser trotzdem verwendet und genutzt werden

---


## Kategorien

### Überschriften

Eine Überschrift beginnt mit `#` und einem Leerzeichen. Je mehr `#`, desto kleiner die Überschrift (bis 6).

```
# Die Stadt Elodin
## Hafen
### Taverne "Zum lahmen Gaul"
```

In der Leseansicht klappt ein Klick auf eine Überschrift den Text darunter auf oder zu. Unterüberschriften klappen mit. Hat ein Text mindestens zwei Überschriften, stehen oben die Buttons "Alle aufklappen" und "Alle zuklappen".

### Textvisualisierung

Hervorhebungen im Text:

```
**fett**
*kursiv*
***fett und kursiv***
++unterstrichen++
~~durchgestrichen~~
`Code im Text`
```

**Bei ++unterstrichen++ darf kein Leerzeichen direkt innerhalb der Zeichen stehen. Kombiniert mit fett schreibst du `**++Text++**`, nicht umgekehrt.**

Schriftart, Grösse und Farbe für einen Textteil:

```
{Der König ist tot}(font=fraktur; size=1.5; color=#8b0000)
{Geheime Notiz}(font=handschrift)
{Wichtig}(color=red)
```

- font, nach Gruppen:
  - Klar: klar, schreibmaschine
  - Mit Serifen: buch, antiqua, titel
  - Schreibschrift: kalligrafie, zierschrift, schwung, pinsel, handschrift
  - Historisch: fraktur, papyrus
  - titel, zierschrift, schwung und pinsel liefert RealmQuill mit. Sie sehen auf jedem Gerät gleich aus. Die anderen sind Schriften des Computers, ein fehlender Font wird durch einen ähnlichen ersetzt.
- size: eine Zahl als Faktor der Textgrösse (zum Beispiel 0.8, 1.5, 2, 3) oder mit Einheit, zum Beispiel 24px
- color: eine Farbe als Code (#8b0000) oder als englischer Name (red, gold, darkgreen)

Du kannst auch nur einen der drei Werte angeben. Mehrere Werte trennst du mit `;`.

**Innerhalb der geschweiften Klammern wirkt kein weiteres Markdown (zum Beispiel fett oder Links).**

Trennlinie (eine Zeile mit drei Strichen):

```
---
```

### Listen

Aufzählung:

```
- Schwert
- Schild
  - mit Wappen
```

Nummerierte Liste:

```
1. Zur Taverne gehen
2. Den Wirt befragen
3. In den Keller steigen
```

Checkliste:

```
- [ ] Karte der Höhle zeichnen
- [x] NPC "Brom" anlegen
```

Tabelle (die zweite Zeile trennt den Kopf von den Zeilen):

```
| Name | Klasse | Stufe |
| --- | --- | --- |
| Arwen | Waldläuferin | 3 |
| Brom | Kämpfer | 4 |
```

### Spezialblöcke

Zitat:

```
> Wer den Turm betritt, kehrt nicht zurück.
```

Hinweisbox (Callout): ein Zitat, das mit `[!typ]` beginnt. Nach dem Typ folgt ein Titel (optional).

```
> [!warning] Falle
> Der Boden gibt nach. Rettungswurf Geschicklichkeit SG 13.
```

Typen und Farben (die Farben kommen aus dem Theme):
- `note`, `info`, `abstract`, `summary`, `example`: Notiz, Info, Zusammenfassung, Beispiel (Akzentfarbe)
- `tip`, `success`: Tipp, Erfolg (Farbe "Gut / Heilung", standardmässig grün)
- `question`, `warning`: Frage, Warnung (zwischen Grün und Rot, standardmässig orange)
- `danger`, `bug`: Gefahr, Fehler (Farbe "Warnung / Schaden", standardmässig rot)
- `quote`: Zitat (Farbe des Nebentexts)

Ein unbekannter Typ wird zu einer Notiz.

Ohne Titel zeigt die Box den Namen des Typs, zum Beispiel "Warnung".

Codeblock: Text zwischen zwei Zeilen mit drei Backticks. Der Text erscheint unverändert in fester Schrift.

````
```
Hier steht Text genau so, wie er geschrieben ist.
```
````

### Verlinkungen

Wiki-Link auf eine andere Notiz (Titel der Notiz in doppelten eckigen Klammern):

```
[[Die Stadt Elodin]]
```

Wiki-Link mit eigenem Anzeigetext:

```
[[Die Stadt Elodin|die Hauptstadt]]
```

Wiki-Link auf einen Abschnitt (Überschrift) einer Notiz:

```
[[Die Stadt Elodin#Hafen]]
```

Bild einbinden (das Bild muss bei den Bildern der Notizen hochgeladen sein; du kannst ein Bild auch direkt in das Textfeld ziehen oder mit Strg+V einfügen; PNG, JPEG oder WebP, höchstens 10 MB):

```
![[taverne.webp]]
```

Bild mit Breite in Pixeln:

```
![[taverne.webp|300]]
```

Link auf eine Internetseite:

```
[D&D Beyond](https://www.dndbeyond.com)
```

**Beim Tippen von `[[` schlägt der Editor passende Titel vor.**

**In einer Tabellenzelle beendet `|` die Zelle. Ein Wiki-Link mit eigenem Anzeigetext funktioniert dort darum nicht.**
