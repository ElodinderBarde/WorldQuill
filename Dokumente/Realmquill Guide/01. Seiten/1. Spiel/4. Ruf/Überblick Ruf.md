# Überblick Ruf

# ***Ruf***

Auf der Rufseite führst du den Ruf deiner Gruppe und der einzelnen Charaktere bei Clans, Fraktionen und Religionen.
Du siehst auf einen Blick, wer die Gruppe schätzt und wer sie hasst.

Ein Ruf geht von -1000 bis 1000. Aus dem Wert ergibt sich eine Stufe: Verhasst, Feindselig, Neutral, Freundlich, Geachtet oder Verehrt.

Clans können verbündet oder verfeindet sein. Wenn du den Ruf bei einem Clan änderst, kann die Änderung auf die verbündeten und verfeindeten Clans übergehen. Vor dem Speichern zeigt dir eine Vorschau alle Wirkungen.

**Die Clans und Fraktionen musst du zuerst auf der Clan-Seite anlegen. Siehe [[Überblick Clan]]**

---

![Rufseite mit Ruf-Tabelle](/guide/ruf-uebersicht.webp)

## Elemente

### Clans und Fraktionen
Hier ordnest du jeden Clan einer Fraktion oder Religion zu. Eine Änderung gilt sofort.

- Spalte "Clan": Name des Clans
- Auswahlfeld "Fraktion": Fraktion oder Religion, zu der der Clan gehört. "Keine Fraktion" löst die Zuordnung.
- Checkbox "Gleich": Der Clan und seine Fraktion sind dieselbe Gruppe. Die Grafik zeigt danach nur einen Knoten.

**Bei "Gleich" wird die Notiz des Clans an die Notiz der Fraktion angehängt. Wenn du das Häkchen wieder entfernst, kommt die Notiz nicht zurück.**

### Ruf
Die Tabelle zeigt den Ruf jeder Partei. Jede Zeile ist ein Clan, eine Fraktion oder eine Religion. Die Spalte "Gruppe" zeigt den Ruf der ganzen Gruppe, die weiteren Spalten den Ruf der einzelnen Charaktere.

- Eingabefeld "Name suchen": sucht nach dem Namen der Partei
- Buttons "Alle", "Clans", "Fraktionen", "Religionen", "Alte": zeigen nur Zeilen dieser Art
- Auswahlfeld "Alle Fraktionen": zeigt nur eine Fraktion mit ihren Clans
- Checkbox "nur mit Ruf": blendet Zeilen ohne Ruf aus
- Button "x von y ✕": hebt alle Filter auf

Jede Zelle zeigt die Punkte, die Farbe zeigt die Stufe. Ein Punkt "·" bedeutet: noch kein Ruf.

**Mit einem Klick auf eine Zelle wählst du sie. Danach kannst du den Ruf im Panel "Ruf ändern" anpassen und im Panel "Verlauf" nachlesen.**

### Ruf ändern
Hier änderst du den Ruf der gewählten Zelle.

- Buttons "-100", "-50", "-10", "-1", "+1", "+10", "+50", "+100": setzen die Änderung
- Eingabefeld (Zahl): eigene Änderung eintragen
- Eingabefeld "Grund": warum sich der Ruf ändert, z. B. "Karawane gerettet"
- Checkbox "Auswirkung auf verbündete und verfeindete Clans": die Änderung geht auch auf die Clans über, die mit diesem Clan eine Beziehung haben
- Vorschau: zeigt für jede betroffene Partei den alten Wert, den neuen Wert und die neue Stufe
- Button "Anwenden": speichert die Änderung

**Die Änderung erscheint auch im Log. Siehe [[Überblick Log]]**

### Verlauf
Der Verlauf zeigt alle Änderungen der gewählten Zelle, die neueste zuoberst. Jede Zeile zeigt die Änderung, den neuen Wert, den Grund und die Zeit.

- Button "✕": löscht eine einzelne Buchung
- Button "Eintrag entfernen": löscht den ganzen Ruf dieser Zelle mit allen Punkten und dem Verlauf

### Beziehungen zwischen Clans
Hier legst du fest, wie die Clans zueinander stehen. Die Beziehung bestimmt, wie stark eine Rufänderung auf den anderen Clan übergeht.

- Auswahlfeld "Beziehung" in der Tabelle: Verbündet, Freundlich, Neutral, Rivalisierend oder Verfeindet. Eine Änderung gilt sofort.
- Spalte "Wirkung": mit wie viel Prozent eine Änderung auf den anderen Clan übergeht
- Button "Entfernen": löscht die Beziehung

Neue Beziehung:
- Auswahlfeld "Clan wählen": der erste Clan
- Auswahlfeld "Beziehung": die Art der Beziehung
- Auswahlfeld "anderer Clan": der zweite Clan
- Eingabefeld "Notiz": optionale Notiz
- Button "Hinzufügen": speichert die Beziehung

### Beziehungen als Grafik
Die Grafik zeigt alle Clans, Fraktionen und Religionen mit ihren Beziehungen.

- Kreis: Clan, grosser Kreis: Fraktion, Raute: Religion
- Grüne Linie: verbündet oder freundlich
- Rote Linie: Rivalen oder verfeindet
- Gestrichelte Linie: der Clan gehört zur Fraktion
- Wenn du mit der Maus auf einen Knoten zeigst, hebt die Grafik seine Beziehungen hervor.
- Ein Klick auf einen Knoten wählt seine Zeile in der Tabelle "Ruf".
- Knoten ziehen: ordnet die Grafik nach deinem Wunsch an. Die Anordnung bleibt gespeichert.
- Button "Anordnung zurücksetzen": verwirft deine eigene Anordnung

**Auf der Startseite zeigt das Panel "Ruf" den Ruf der Gruppe bei den Parteien, die du dort wählst. Siehe [[Überblick Home]]**
