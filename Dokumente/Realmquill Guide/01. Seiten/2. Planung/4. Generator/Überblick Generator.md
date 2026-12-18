# Überblick Generator

# ***Generator***

Der Generator erzeugt einen zufälligen NPC. Das hilft dir, wenn die Spieler plötzlich mit jemandem sprechen wollen, den du nicht geplant hast. Oder wenn du eine Ortschaft schnell mit Leuten füllen willst.

Du bestimmst selbst, wie viel Zufall du willst: Leere Felder füllt der Generator zufällig. Ausgefüllte Felder bleiben fest. Auf Wunsch erzeugt der Generator auch eine Familie mit Stammbaum.

**Erst der Button "Speichern" schreibt den NPC in deine Welt. Vorher ist er nur eine Vorschau.**

---

![NPC-Generator](/guide/generator-uebersicht.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Optionen | Hier legst du fest, was für einen NPC du willst. |
| ② | Vorschau | Der neue NPC, bevor du ihn speicherst. |
| ③ | Familie | Verwandte, die der Generator mit erzeugt. |

## Elemente

### ① Optionen
Jedes Feld zeigt "zufällig", solange es leer ist. Ein ausgefülltes Feld ist mit "fest" markiert und bleibt bei jedem neuen Generieren gleich.

#### Person
- Auswahlfeld "Volk"
- Auswahlfeld "Geschlecht"
- Eingabefeld "Vorname" und "Nachname"
- Eingabefeld "Alter"

#### Klasse und Werte
- Checkbox "Mit Klasse": ohne Haken bekommt der NPC keine Klasse
- Auswahlfeld "Klasse" und "Subklasse"
- Auswahlfeld "Stufe"
- Eingabefelder STR, DEX, CON, INT, WIS, CHA: ein leeres Feld ("W") wird gewürfelt

#### Zugehörigkeit und Familie
- Auswahlfeld "Clan"
- Eingabefeld "Clanrolle"
- Auswahlfeld "Symbol": Symbol des NPC für die Karte und die Listen
- Checkbox "Hat Familie": erzeugt Verwandte zum NPC
- Eingabefeld "Mitglieder": Anzahl Verwandte
- Checkbox "Familie mit Klasse": die Verwandten bekommen auch eine Klasse

#### Persönlichkeit
- Eingabefelder "Hintergrund", "Persönlichkeit", "Weitere Info", "Gefällt", "Gefällt nicht", "Ideale", "Mangel", "Betonung", "Sprechstil"

#### Aussehen
- Eingabefelder "Kleidungsqualität", "Oberteil", "Beinkleid", "Schmuck", "Haarstil", "Haarfarbe", "Bartstil"

Neben jedem Textfeld steht ein Button "…". Er öffnet eine Liste mit Vorschlägen, passend zu Volk und Geschlecht. Ein Klick auf eine Zeile übernimmt den Wert.

**Schreibst du einen eigenen Text in ein Feld, legt "Speichern" ihn als neuen Vorschlag an. Du kannst ihn danach wieder verwenden.**

- Button "Generieren": erzeugt einen NPC mit den gewählten Optionen
- Button "Alle Felder leeren": setzt alle Felder zurück auf "zufällig"

---

### ② Vorschau
Rechts steht der erzeugte NPC als Charakterblatt: Name, Alter, Volk, Geschlecht, Clan, Hintergrund, Klasse, Persönlichkeit, Sprechstil, Aussehen und eine Tabelle mit den Werten (STR bis CHA, AC und Stufe).

- Button "KI-Porträt": erzeugt ein Bild des NPC. Der Button ist nur aktiv, wenn ein KI-Bildgenerator eingerichtet ist.
- "Bild-Prompt": klappt die Beschreibung auf, die für das Bild verwendet wird. Du kannst sie auch in ein anderes Bildprogramm kopieren.
- Button "Regenerieren": erzeugt einen neuen NPC mit denselben Optionen
- Button "Speichern": speichert den NPC in der aktiven Welt. Mit Familie heisst der Button "Speichern (mit n Verwandten)" und speichert alle Verwandten mit.

Nach dem Speichern zeigt der Button "Gespeichert". Der NPC erscheint danach auf der Seite [[Überblick NPCs]].

---

### ③ Familie
Dieses Panel erscheint, wenn "Hat Familie" aktiv ist und ein NPC generiert ist. Es zeigt die Verwandten in Gruppen (zum Beispiel Eltern, Geschwister, Kinder) und als Stammbaum.

- Klick auf einen Verwandten: zeigt sein Charakterblatt in der Vorschau
- Button "Zurück zu ...": zeigt wieder den Haupt-NPC
- Button "Familie neu generieren": erzeugt neue Verwandte, der Haupt-NPC bleibt

**Fehlen Verwandte, sagt ein Hinweis warum. Zum Beispiel gibt es für das Volk keine freien Namen mehr, oder ein sehr junger NPC hat keine Kinder.**
