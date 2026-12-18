# Überblick NPCs

# ***NPC's***

Die NPC-Seite zeigt alle NPCs der aktiven Welt in einer Liste. Als Spielleiter findest du hier schnell den passenden NPC: nach Volk, Klasse, Clan, Ort oder Symbol gefiltert.

Ein Klick zeigt den Steckbrief und die Notiz rechts. Ein Doppelklick öffnet die Detailseite des NPC. Dort änderst du jeden Wert einzeln.

Neue NPCs legst du hier von Hand an. Zufällige NPCs erzeugt der [[Überblick Generator]].

---

![NPC-Liste mit Filter](/guide/npcs-uebersicht.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Filter | Hier suchst du NPCs, zum Beispiel nach Volk oder Name. |
| ② | Steckbrief | Kurzinfo zum NPC, den du in der Liste anklickst. |
| ③ | NPC-Liste | Alle NPCs, die zum Filter passen. |
| ④ | Notiz | Deine Notiz zum gewählten NPC. |

## Elemente

### ① Filter
Mit dem Filter grenzt du die Liste ein. Mehrere Filter wirken zusammen.

- Eingabefeld "Vor- oder Nachname": sucht nach dem Namen
- Auswahlfeld "Volk wählen": nach Volk filtern
- Auswahlfeld "Klasse wählen": nach Klasse filtern. "Keine Klasse" zeigt NPCs ohne Klasse.
- Auswahlfeld "Subklasse wählen": erscheint erst, wenn eine Klasse gewählt ist
- Auswahlfeld "Clan wählen": nach Clan filtern
- Auswahlfeld "Clan-Position": erscheint erst, wenn ein Clan gewählt ist
- Auswahlfeld "Zugeordnet?": Ja / Nein, NPC mit oder ohne Shop
- Auswahlfeld "Bild?": Ja / Nein, NPC mit oder ohne Bild
- Auswahlfeld "Symbol wählen": nach dem Symbol des NPC filtern
- Auswahlfeld "Eigene und generierte": "Nur eigene" oder "Nur generierte" NPCs
- Auswahlfeld "Familie?": Ja / Nein, NPC mit oder ohne Verwandte
- Auswahlfeld "Älteste zuerst": Sortierung, auch "Neueste zuerst" oder "Nach Familie"
- Auswahlfeld "Alle Ortschaften": nach Ortschaft filtern (gruppiert nach Fraktion und Art: Städte, Dörfer, Weiler, Andere Orte; alle Battlemaps in der Gruppe "Battlemaps")
- Button "NPC erstellen": öffnet das Formular für einen neuen NPC (siehe unten)

### ③ NPC-Liste
Der Titel zeigt, wie viele NPCs geladen sind und wie viele der Filter findet, zum Beispiel "NPC-Liste (50 von 320)". Beim Scrollen lädt die Liste weitere NPCs nach.

Die Liste ist als folgende Tabelle unterteilt:

| ☐ | Vorname | Nachname | Volk | Alter | Klasse / Subklasse | Level | Clan | Clan-Position | Standort | Bild | Symbol |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Wert | Wert | Wert | Wert | Wert | Wert | Wert | Wert | Wert | Wert | ✅ / ❌ | Wert |

- Klick auf eine Zeile: zeigt den NPC rechts im Steckbrief und in der Notiz
- Doppelklick auf eine Zeile: öffnet die Detailseite des NPC
- Checkbox in der Zeile: wählt den NPC für eine Sammelaktion
- Checkbox im Tabellenkopf: wählt alle geladenen NPCs

Über der Tabelle stehen die Sammelaktionen:

- Button "Ausgewählte löschen": löscht alle angehakten NPCs
- Button "Alle gefilterten löschen": löscht alle NPCs, die der Filter findet
- Button "Ohne Ort zuordnen": gibt jedem NPC ohne Aufenthaltsort (im aktuellen Filter) einen zufälligen Ort seiner Welt

**Gelöschte NPCs sind mit Familie, Werten und Notiz endgültig weg. Die Seite fragt vorher nach. Prüfe den Filter, bevor du "Alle gefilterten löschen" wählst.**

### ② Steckbrief
Der Steckbrief zeigt den gewählten NPC kurz: Name, Geschlecht, Alter, Volk, Klasse, Hintergrund, Persönlichkeit, Clan und Optik. Ohne Auswahl steht hier "Wähle einen NPC aus".

### ④ Notiz
Ein freies Textfeld für den gewählten NPC.

- Button "Speichern": speichert die Notiz

---

# NPC-Detailseite
Ein Doppelklick in der NPC-Liste öffnet die Detailseite. Hier änderst du jeden Wert einzeln. Du erreichst sie auch über das Kontextmenü im Welt-Baum ("Detailseite öffnen") und über die Mitarbeiterliste eines Shops.

**Ein Klick auf einen Wert oder auf ✎ öffnet die Bearbeitung. Enter oder "Speichern" übernimmt den Wert, Escape oder "Abbrechen" verwirft ihn. Freie Textfelder schlagen bekannte Werte vor.**

![Detailseite eines NPCs](/guide/npc-detail.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Identität | Name, Volk, Geschlecht und Alter. |
| ② | Tagesablauf | Wo der NPC zu welcher Tageszeit ist. |
| ③ | Bild | Das Bild des NPCs. |
| ④ | Persönlichkeit | Wie der NPC denkt und spricht. |
| ⑤ | Kampfwerte | Werte für einen Kampf. |
| ⑥ | Ort und Arbeitsplatz | Wo der NPC wohnt und arbeitet. |
| ⑦ | Notizen | Deine Notizen zum NPC. |
| ⑧ | Optik | Wie der NPC aussieht. |
| ⑨ | Quests | Quests, zu denen der NPC gehört. |
| ⑩ | Stammbaum | Die Familie des NPCs. |

## Elemente

### ① Identität
Name, Geschlecht, Rasse, Hintergrund sowie Alter, Symbol, Clan und Position im Clan.

- Button "Alter, Symbol, Clan ändern": öffnet ein Formular mit Eingabefeld "Alter", Symbolauswahl, Auswahlfeld "Clan" und Eingabefeld "Position im Clan"

### ④ Persönlichkeit
Persönlichkeit, Mag, Abneigungen, Ideale, Schwächen, Gesprächsstil, Betonung und Weitere Beschreibung. Jeder Wert ist einzeln änderbar.

### ③ Bild
Das Bild des NPC. Ein Klick vergrössert das Bild.

### ⑥ Ort und Arbeitsplatz
Zeigt, wo der NPC sich aufhält und wo er arbeitet. Ein Link "Zum Shop ..." öffnet seinen Shop.

- Button "Ändern": öffnet das Formular
  - Auswahlfeld "Aufenthaltsort (wohnt / hält sich auf in)"
  - Checkbox "nur Shops am Aufenthaltsort": kürzt die Liste der Shops
  - Auswahlfeld Shop
  - Auswahl "keine Rolle", "Mitarbeiter" oder "Kunde" und danach die Position
  - Button "+ eigene Position": legt eine eigene Position an. Nur du siehst sie.
- Button "Wohnort ändern": wählt den Wohnort und optional eine Markierung auf der Karte dieses Ortes

### ⑤ Kampfwerte
Stufe, Klasse, Subklasse und Rüstungsklasse sind einzeln änderbar. Darunter stehen die sechs Attributwerte.

- Button "Attributwerte ändern": öffnet die Eingabefelder für ATK, GES, CON, INT, WIS und CHA
- Button "Neu würfeln": würfelt neue Werte. Erst "Speichern" übernimmt sie.

### ⑧ Optik
Kleidungsqualität, Oberteil, Beinkleid, Schmuck, Haarstil, Haarfarbe und (bei männlichen NPCs) Bartstil.

### ⑩ Stammbaum
Zeigt die Familie des NPC als Diagramm. Ein Klick auf einen Verwandten öffnet dessen Seite.

- "Verwandtschaft bearbeiten": klappt das Formular auf
  - Eingabefeld "NPC suchen": sucht nach Vor- oder Nachname
  - Auswahlfeld "Verwandter": wählt einen Treffer
  - Auswahlfeld "ist … von diesem NPC": Art der Verwandtschaft
  - Button "Verwandten hinzufügen"
  - Zahl und Button "Familie generieren": legt so viele neue Verwandte an (1 bis 20). Sie kommen in die Welt und an den Ort dieses NPC

### ⑨ Quests
Zeigt die Quests, in denen der NPC vorkommt, mit seiner Funktion. Ein Klick öffnet die Quest.

- Auswahlfeld "Quest wählen …", Feld "Funktion" (zum Beispiel Auftraggeber) und Button "Zur Quest hinzufügen"
- Button "✕": entfernt den NPC aus der Quest. Quest und NPC bleiben

### ② Tagesablauf
Die Tabelle zeigt, wo der NPC am Morgen, am Mittag, am Abend und in der Nacht ist. Die aktuelle Tageszeit ist mit "(jetzt)" markiert.

| Zeit | Ort | Wo genau | Art | Position |
| --- | --- | --- | --- | --- |
| Tageszeit | Ortschaft | Shop oder Markierung | Arbeit, Gast, Umherziehend, Zuhause | freier Text, z. B. an der Theke |

**Die Auswahlfelder speichern sofort. Das Feld "Position" speichert, wenn du es verlässt.**

### ⑦ Notizen
Ein freies Textfeld für den NPC. Button "Speichern" speichert die Notiz.

---

# NPC erstellen
Der Button "NPC erstellen" öffnet das Formular für einen eigenen NPC. Rechts siehst du laufend eine Vorschau.

### Werte
- Auswahlfeld "Volk" und "Geschlecht": zuerst wählen. Danach sind Vor- und Nachname frei.
- Eingabefelder "Vorname", "Nachname", "Alter", "Background"
- Auswahlfeld "Klasse" und "Subklasse", Eingabefeld "Stufe"
- Eingabefelder für die sechs Attributwerte
- Button "Zufallswerte": würfelt die Attributwerte

### Persönlichkeit
- Eingabefelder "Persönlichkeit", "Weitere Information", "Gefällt", "Gefällt nicht", "Ideale", "Mangel", "Betonung", "Sprechstil"
- Eingabefeld "Notizen"
- Bereich "Verwandtschaft": Verwandte suchen und hinzufügen, wie auf der Detailseite

### Optik und Ort
- Eingabefelder "Kleidungsqualität", "Oberteil", "Beinkleid", "Schmuck", "Haarstil", "Haarfarbe", "Bartstil"
- Auswahlfeld "Aufenthaltsort", danach "Gebäudetyp" und "Gebäude"
- Auswahl "Mitarbeiter" oder "Kunde", danach "Position" oder "Kundentyp"
- Symbolauswahl "Symbol"
- Button "Npc Erstellen": speichert den NPC

**Viele Felder haben einen Button "Preset". Er öffnet eine Liste mit passenden Vorschlägen. Ein Klick auf eine Zeile übernimmt den Wert.**

### Leere Felder
Sind beim Erstellen Felder leer, fragt ein Dialog nach.

- Checkboxen: wählen die Felder, die zufällig passend zu Volk und Geschlecht gefüllt werden
- Button "Füllen und erstellen"
- Button "Leer lassen und erstellen"
- Button "Abbrechen"
