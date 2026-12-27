# Überblick Players

# Spielerseite

Die Spielerseite ermöglicht es die eigenen Spieler zu verwalten. 

Öffentlich geschaltete Spieler auf DnD Beyond können hier importiert werden und einer Gruppe hinzugefügt werden. 
Dies dient dazu die Spieler und Gruppen zu überblicken und die Welt Mehrfachverwendbar zu gestallten, damit die Logs, Quests sowie Notizen nach Party zu trennen. 

---

![Spielerseite mit Spielerkacheln](/guide/players-uebersicht.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Spieler | Alle Spielfiguren als Kacheln, mit Filter und dem Knopf "+". |
| ② | Partys | Die Gruppen, zu denen du Spielfiguren zusammenfasst. |


## Elemente

### ① Filter
Um Mehrere Spieler innerhalb dieser Welt übersichtlich zu halten gibt es hier die möglichkeit nach seinen Spielern zu suchen oder nach seinen Partys sowie aktiven Partys zu Filtern. 

- Eingabefeld: Erlaubt nach Spielernamen zu suchen
- Partyfilter: Nach vordefinierter Spielergruppe Filtern
- Klassenfilter: Nach Spielerklasse Filtern

### Spielerkachel: 

- Charaktername
- Spielername (DnD_Beyond Username oder händisch eingetragen)
- Partyzugehörigkeit
- Aktuelle Lebenspunkte 
- Lebenspunkte hinzufügen oder entfernen
- Angriffsliste
- Bonusaktionenliste
- Reaktionenliste

**Diese werte wurden entweder von DnD-Beyond oder aus der importierten PDF geladen und hier geänderte Daten verändern die Ursprungsdaten nicht!**

## + Button 
 - öffnet die drei Wege zu einem neuen Charakter (ohne Spieler sind sie immer offen)

## Neuer Charakter
- 1. D&D Beyond: Eingabefeld für den Link, Button "Von D&D Beyond laden" überprüft und importiert den Link
- 2. Charakterbogen als PDF: Button "PDF auswählen …" öffnet das Browserimportfenster. Hier kann im Explorer ein PDF gewählt werden, welches importiert werden soll.
- 3. Von Hand anlegen: Button "Charakter anlegen …" öffnet den Bogen. Für jedes Regelwerk (DSA, Vampire, Mass Effect …): Regelwerk eintragen, freie Felder mit Wert oder Formel (z. B. `= abrunden((Mut - 10) / 2)`), Vorlagen für DSA 5 und Vampire V5. Ohne Regelwerk gilt D&D 5e mit den bekannten Werten.

**PDF's dürfen keine Bilder oder Scans sein und sind nur mit den DnD Beyond Charactersheets getestet**

---
## ② Party
- Eingabefeld: Erlaubt das erstellen neuer Gruppen mit dem eingegebenen Gruppennamen
- Button "Party anlegen": bestätigt den eingegeben Namen und erstellt eine Party

## Gruppenkachel: 

- Gruppenname
- Value Aktiv -> Ja/nein
- Mitgliederanzahl
- Gruppenkasse
- Mitgliedername

- Button Gruppe aktualisieren: Holt bei von DnD Beyond importierte Spielern die aktuellen werte (Lvl, stats, leben etc)
- Button "Kasse/Invbentar öffnen/schliessen" : erlaubt es das Gruppeninventar anzupassen
- Button "Aktiv/nicht mehr aktiv" : Setzt die Spielergruppe als Aktiv / inaktiv und bildet sie auf der Home seite ab
- Button "Auflösen" Löscht die Party

---
## Detailseite eines Charakters
Doppelklick auf eine Spielerkachel öffnet die Detailseite.

- "Angriffe und Fähigkeiten": Angriffe, Aktionen, Zauber, Merkmale und Talente des Charakters. Der Import übersetzt die englischen Namen von D&D Beyond ins Deutsche, wenn die offiziellen Regeln (SRD 5.2.1) oder der Itemkatalog den Namen kennen; sonst bleibt der englische Name. Klick auf einen Namen zeigt die Beschreibung, ohne eigene Beschreibung den Text aus den Regeln.
- Button "Fähigkeit hinzufügen": Zauber, Klassenmerkmale und Talente aus den Regeln suchen und hinzufügen, oder eine eigene Fähigkeit mit freiem Text anlegen. Eigene Fähigkeiten bleiben beim nächsten Import.
- "Charakterbogen": die freien Felder mit den Ergebnissen der Formeln. Button "Bogen bearbeiten" ändert Name, Regelwerk, Werte und Felder.
- "Notizen": eigene Notizen zum Charakter, dieselben wie in der Welt-Ansicht.
- "Geldbörse": die Münzen der Weltwährung.

