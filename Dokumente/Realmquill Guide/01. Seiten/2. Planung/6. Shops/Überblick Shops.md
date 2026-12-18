# Überblick Shops

# ***Shops***

Die Shopseite zeigt alle Shops und Gebäude deiner Welten. Hier legst du neue Shops an, filterst nach Ortschaft und Typ, schreibst Notizen und löschst Shops, die du nicht mehr brauchst. Ein Doppelklick öffnet den Shop mit Warenbestand, Mitarbeitenden, Kundschaft und Stockwerken.

Was du hier vorbereitest, siehst du während der Sitzung auf der Startseite: Ortschaft wählen, Shoptyp wählen, Shop wählen (siehe [[Überblick Home]]).

---

![Shopliste mit Filter und Shop erstellen](/guide/shops-uebersicht.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Filter | Hier grenzt du die Liste ein, zum Beispiel auf eine Ortschaft. |
| ② | Shopliste | Alle Shops, die zum Filter passen. |
| ③ | Shop erstellen | Formular für einen neuen Shop. |
| ④ | Notizen | Die Notiz zum Shop, den du anklickst. |

## Elemente

### ① Filter
Die Filter bauen aufeinander auf: Wählst du eine Welt, zeigen die anderen Auswahlfelder nur noch passende Einträge.

- Auswahlfeld "Welt": "Alle Welten" oder eine Welt
- Auswahlfeld "Fraktion": "Alle Fraktionen" oder eine Fraktion
- Auswahlfeld "Art": "Alle Arten" oder zum Beispiel Stadt, Dorf, Weiler oder Battlemap
- Auswahlfeld "Ortschaft": "Alle Ortschaften" oder eine Ortschaft; die Ortschaften stehen in Gruppen nach Art ("Städte", "Dörfer", "Weiler", "Andere Orte", "Battlemaps")
- Auswahlfeld "Gruppe": zum Beispiel "Läden & Verkauf", "Handwerk", "Verpflegung & Unterkunft", "Dienstleistungen", "Öffentliche Einrichtungen", "Unterhaltung", "Wohnen", "Sonstiges"
- Auswahlfeld "Shoptyp": "Alle Typen" oder ein einzelner Typ
- Auswahlfeld "Sortierung": "Gruppe und Name" (Standard), "Name", "Ortschaft" oder die meisten Mitarbeiter, Kunden oder Items zuerst

**Die Filter bleiben erhalten, wenn du einen Shop öffnest und danach zurückkehrst.**

### ② Shopliste
Die Liste ist eine Tabelle, sortiert nach dem Auswahlfeld "Sortierung". Wohnhäuser (Gruppe "Wohnen") stehen auch in der Liste, ohne Anzahlen und ohne Checkbox.

| ☐ | Name | Typ | Ortschaft | Mitarbeiter | Kunden | Items |
| --- | --- | --- | --- | --- | --- | --- |
| Checkbox | Wert | Wert | Wert | Anzahl NPCs | Anzahl NPCs | Stückzahl an Lager |

"Items" zählt alle Stück an Lager zusammen (3 Heiltränke und 2 Seile = 5). Fährst du mit der Maus über die Zahl, siehst du, wie viele verschiedene Items es sind.

- Klick auf einen Shop: zeigt seine Notiz und den Button "Shop löschen" im Panel links unten
- Doppelklick auf einen Shop: öffnet die Shop-Detailseite (siehe unten)
- Klick auf ein Wohnhaus: zeigt seine Bewohner. Ein Klick auf einen Namen öffnet den NPC.
- Checkbox in der Zeile: wählt den Shop für das Löschen. Die Checkbox im Tabellenkopf wählt alle Shops der Liste oder keinen.
- Button "Ausgewählte löschen": löscht die gewählten Shops
- Button "Alle gefilterten löschen": löscht alle Shops, die der Filter gerade zeigt (zum Beispiel alle generierten Shops einer Ortschaft)

Vor dem Löschen fragt RealmQuill nach. Mit dem Shop gehen sein Warenbestand, sein Interieur (Stockwerke mit Markierungen) und seine Notiz. **Die NPCs bleiben bestehen: Sie verlieren nur ihren Arbeitsplatz oder ihre Rolle als Kunde.** Eine Markierung auf der Karte bleibt ohne Shop stehen. Änderst du einen Filter, entfernt RealmQuill die Häkchen, damit du keine unsichtbaren Shops löschst.

**Veröffentlichst du die Ortskarte im Map Maker noch einmal, legt RealmQuill für ein Gebäude ohne Shop wieder einen neuen Shop an.**

### ③ Shop erstellen
- Eingabefeld "Shopname"
- Auswahlfeld "Ortschaft": Ortschaft des Shops, nach Welt gruppiert
- Auswahlfeld "Typ": Shoptyp, zum Beispiel Taverne oder Schmied
- Eingabefeld "Notizen": erste Notiz zum Shop
- Button "Erstellen": legt den Shop an

**Einen Shop kannst du auch in der [[Überblick Welt]] anlegen: Rechtsklick auf eine Ortschaft, "Neuer Shop".**

### ④ Notizen
Zeigt die Notiz des gewählten Shops. Ohne Auswahl steht hier "Wähle einen Shop, um Notizen zu bearbeiten."

- Button "Shop löschen": löscht den gewählten Shop nach einer Rückfrage (wie oben beschrieben)
- Button "Speichern": speichert die Notiz

---

# Shop-Detailseite
Ein Doppelklick in der Shopliste öffnet die Detailseite. Hier füllst du den Shop mit Waren und Leuten.

![Detailseite eines Shops](/guide/shop-detail.webp)

**So liest du das Bild:** Die Zahlen im Bild zeigen die Bereiche der Seite. Die Tabelle sagt, wofür jeder Bereich da ist. Weiter unten findest du jeden Bereich mit derselben Zahl genauer erklärt.

| Nr. | Bereich | Wofür |
| --- | --- | --- |
| ① | Kopf | Name und Ortschaft des Shops. |
| ② | Warenbestand | Was der Shop verkauft und wie viel davon da ist. |
| ③ | Notizen | Deine Notiz zum Shop. |
| ④ | Interieur | Die Stockwerke des Shops als Bilder. |
| ⑤ | Mitarbeitende | Die Leute, die hier arbeiten. |
| ⑥ | Kund:innen | Die Leute, die hier einkaufen. |

## Elemente

### ① Kopf
Name und Ortschaft des Shops.

### ④ Interieur
Jedes Bild ist ein Stockwerk des Shops, zum Beispiel Erdgeschoss und Keller. Auf jedem Stockwerk kannst du Markierungen setzen wie auf einer Ortskarte (siehe [[Überblick Karte]]).

- Eingabefeld "Name des Stockwerks (optional)": ohne Namen heisst es "Stockwerk 1", "Stockwerk 2" usw.
- Button "+ Stockwerk": lädt ein Bild als neues Stockwerk hoch
- Klick auf ein Stockwerk: öffnet es als grosse Karte
- Button "▲" / "▼": ändert die Reihenfolge. Die Reihenfolge gilt auch für die Reiter auf der Karte.
- Button "✎": benennt das Stockwerk um
- Button "✕": löscht das Stockwerk

**Ein gelöschtes Stockwerk nimmt seine Markierungen und Gebiete mit.**

Hat das Gebäude des Shops ein live Interieur aus dem Map Maker, steht es als erstes Stockwerk "Erdgeschoss (Karte)" in der Liste (siehe [[Map Maker Generator]]). Fehlt sein Kartenbild noch, steht darunter "Interieur wird gerade fertig generiert, einen Moment bitte." Das Bild entsteht dann als nächstes. Du änderst dieses Stockwerk im Map Maker ("Im Map Maker öffnen"). Markierungen und Gebiete setzt du auf ihm wie auf jedem anderen Stockwerk; sie bleiben, wenn du das Interieur im Map Maker änderst und erneut veröffentlichst. Solange das Kartenbild noch entsteht, sind "+ Markierung" und "+ Gebiet" gesperrt.

### ⑤⑥ Mitarbeitende und Kund:innen
Zwei Listen zeigen die NPCs, die hier arbeiten oder einkaufen. Ein Klick auf den Namen klappt Geschlecht, Volk, Alter und Position auf. Ein Doppelklick öffnet die NPC-Detailseite (siehe [[Überblick NPCs]]).

- Button "+": öffnet die Zuordnung
  - Auswahlfeld "Rolle wählen": zuerst die Rolle wählen
  - Button "+ eigene Position" (nur bei Mitarbeitenden): legt eine eigene Position an
  - Eingabefeld "NPC suchen": sucht einen NPC. Ein Klick auf "+ Name" ordnet ihn zu.
  - Link "Neuer NPC …": öffnet das Formular "NPC erstellen" mit diesem Shop schon ausgefüllt
- Button "−": schliesst die Zuordnung
- Button "✕": entfernt den NPC aus dem Shop. Der NPC selbst bleibt bestehen.

**Ein NPC hat nur einen Arbeitsplatz. Ordnest du ihn hier zu, verlässt er seinen alten Shop.**

### ② Warenbestand
Die Liste ist als folgende Tabelle unterteilt:

| Name | Preis | Typ | Seltenheit | Menge |
| --- | --- | --- | --- | --- |
| Wert | Wert | Wert | Wert | Wert |

- Klick auf ein Item: wählt es und zeigt die Beschreibung
- Button "+ Element": erhöht die Menge des gewählten Items um 1
- Button "- Element": verringert die Menge des gewählten Items um 1
- Button "Preset verwenden": füllt den Shop mit einer fertigen Warenliste. Im Dialog wählst du ein Preset und bestätigst mit "Preset Items hinzufügen".
- Button "Item hinzufügen": öffnet den Item-Katalog (siehe unten)

Ohne Waren steht hier "Das Geschäft ist zur Zeit ausverkauft."

### ③ Notizen
Die Notiz des Shops. Button "Speichern" speichert sie.

---

## Items hinzufügen
Der Dialog zeigt den Item-Katalog mit denselben Filtern wie das [[Überblick Itemboard]].

- Checkbox in der Zeile: wählt das Item
- Eingabefeld "Menge": erscheint beim gewählten Item
- Klick auf eine Zeile: zeigt die Beschreibung
- Button "Ausgewählte Items hinzufügen": fügt alle gewählten Items mit ihrer Menge hinzu

**Die Preise kommen aus dem Itemboard. Setzt du dort einen eigenen Preis, gilt er auch in den Shops.**
