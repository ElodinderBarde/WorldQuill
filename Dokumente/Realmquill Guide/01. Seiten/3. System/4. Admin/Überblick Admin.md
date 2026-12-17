# Überblick Admin

# ***Admin***

Die Seite Admin ist das Werkzeug des Betreibers. Hier schaltest du neue Funktionen frei, verwaltest die Benutzer und hältst die gemeinsamen Listen sauber, die alle Benutzer teilen. 
Normale Benutzer sehen den Link "Admin" in der Navigationsleiste nicht.

**Nur Benutzer mit der Rolle ADMIN sehen und öffnen diese Seite.**

Die Bereiche sind Grid-Elemente wie auf den anderen Seiten. Ihre Anordnung legt die Funktion "Seite anordnen (Entwurf)" fest.

---

## Elemente

### Funktionen
Eine Tabelle mit einer Zeile pro Funktion (zum Beispiel Itemboard, Monster).

- Checkbox "Aktiv": schaltet die Funktion für alle ein oder aus
- Checkbox "Alle": gibt die Funktion jedem Benutzer
- Auswahlfeld "Gruppe": gibt die Funktion zusätzlich einer Rolle (zum Beispiel TESTER). "nur Admins" heisst: keine weitere Rolle

**Admins haben jede aktive Funktion.**

### Benutzer
Eine Tabelle mit einer Zeile pro Benutzer.

- Auswahlfeld "Rolle": USER, TESTER oder ADMIN
- Checkbox "Listen gesperrt": der Benutzer kann keine neuen Werte in die gemeinsamen Listen eintragen
- Checkbox "Nur Lesen": das Konto kann nichts ändern (zum Beispiel ein Demo-Konto)
- Button "Vorlage kopieren": fügt die Startdaten der Vorlage einem bestehenden Konto hinzu

**Deine eigene Rolle ADMIN kannst du nicht entfernen. So bleibt immer ein Admin.**

### Update
Zeigt die laufende Version und wie viele Benutzer in den letzten 15 Minuten aktiv waren.

### Angemeldet
Zeigt die Zahl der angemeldeten Benutzer und eine Liste mit ihren Namen. Als angemeldet gilt, wer in den letzten 15 Minuten etwas in RealmQuill gemacht hat. Neben dem Namen steht, wie lange das her ist.

**Die Liste aktualisiert sich jede Minute. Nach einem Update auf dem Server beginnt sie leer.**

### Anmeldungen
Erfolgreiche und fehlgeschlagene Anmeldungen der letzten 90 Tage und gesperrte Namen. Nach 5 falschen Passwörtern in 15 Minuten ist ein Name 15 Minuten gesperrt.

### Statistik der Tester
Zeigt pro Benutzer, wie viele Welten, Notizen, Quests, NPCs und weitere Einträge er angelegt hat.

- Auswahlfeld: "Nur Tester", "Alle Benutzer" oder ein einzelner Benutzer

### Gemeinsame Listen
Die Listen der NPC-Merkmale (zum Beispiel Namen, Aussehen, Sprechstile) gelten für alle Benutzer. Hier entfernst du unpassende Einträge.

- Auswahlfeld "Liste": wählt die Liste
- Auswahlfeld "Alle Ersteller": zeigt nur die Einträge eines Benutzers
- Auswahlfeld Sortierung: "Nach Ersteller", "Nach Eintrag" oder "Reihenfolge der Liste"
- Eingabefeld "Suchen": sucht in den Einträgen
- Button "Ausblenden" / "Einblenden": blendet einen Eintrag für alle Benutzer ausser seinem Ersteller aus. NPCs, die ihn verwenden, behalten ihn
- Button "✕": löscht einen Eintrag. Das geht nur, wenn ihn niemand verwendet

### Ladentypen und Positionen
Die Ladentypen und die allgemeinen Positionen gelten für alle Benutzer.

- Eingabefeld "Ladentyp suchen": sucht einen Ladentyp
- Ladentyp links wählen: zeigt rechts seine Positionen. Diese Positionen stellt der Generator beim Veröffentlichen einer Karte als Personal ein
- Button "Umbenennen": ändert den Namen eines Ladentyps oder einer Position
- Positionen anlegen, umbenennen und entfernen

**Einen Ladentyp, den ein Laden oder eine Siedlungsregel verwendet, kannst du nicht entfernen, nur umbenennen.**

**Eine Position, die ein NPC hat, kannst du nicht entfernen, nur umbenennen.**

**Ein Ladentyp ohne Position bekommt beim Veröffentlichen einer Karte kein Personal.**

Die eigenen Positionen der Benutzer erscheinen hier nicht: [[Überblick Positionen]]
