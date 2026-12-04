# Itemboard (`/itemboard`)

## Zweck

Der Spielleiter durchsucht den gemeinsamen Item-Katalog. Er filtert nach Buch, Typ und Seltenheit, sortiert nach Preis oder Name und liest die Beschreibung eines Items. Er legt neue Items im Katalog an. Der Katalog ist auch die Quelle für den Warenbestand der Shops.

## User Stories

| ID | User Story | Status |
|---|---|---|
| ITEM-1 | Als Spielleiter möchte ich alle Items mit Typ, Seltenheit und Wert sehen, damit ich Belohnungen und Preise schnell nachschlage. | umgesetzt |
| ITEM-2 | Als Spielleiter möchte ich nach Buch, Typ und Seltenheit filtern, damit ich nur passende Items sehe. | umgesetzt |
| ITEM-3 | Als Spielleiter möchte ich nach Preis oder Name sortieren, damit ich günstige oder bestimmte Items finde. | umgesetzt |
| ITEM-4 | Als Spielleiter möchte ich die Details und die Beschreibung eines Items sehen, damit ich den Spielern die Wirkung vorlesen kann. | umgesetzt |
| ITEM-5 | Als Spielleiter möchte ich ein eigenes Item mit Preis, Typ, Seltenheit, Quelle, Seite und Einstimmung anlegen, damit der Katalog meine Hausregeln enthält. | teilweise |
| ITEM-6 | Als Spielleiter möchte ich nach dem Namen eines Items suchen, damit ich ein bekanntes Item direkt finde. | offen |
| ITEM-7 | Als Spielleiter möchte ich ein Item ändern oder löschen, damit Fehler im Katalog korrigierbar sind. | offen |
| ITEM-8 | Als Spielleiter möchte ich Items für mich ausblenden, damit Listen und Auswahlen nur die Items zeigen, die ich brauche. | umgesetzt |

Hinweise zu den Stories:
- ITEM-5 "teilweise": Das Formular hat nur "Buchseite" (`page1`); `page2` und `page3` fehlen. Das neue Item erscheint erst nach einem Neuladen der Seite in der Liste.
- ITEM-6, ITEM-7: Es gibt weder ein Suchfeld noch einen Endpunkt zum Ändern oder Löschen.

## Bedienung

Formular (links oben):
- Felder: Name, Preis, Typ (Auswahl), Seltenheit (Auswahl oder freie Eingabe), Buch (Auswahl), Buchseite, Einstimmung (Ja/Nein), Beschreibung.
- "Erstellen" speichert das Item. Eine Meldung bestätigt das Ergebnis. Danach leert das Formular nur Name und Beschreibung; die anderen Werte bleiben für das nächste Item.
- Das Formular prüft keine Pflichtfelder.

Filter (links unten):
- "Buch", "Typ", "Seltenheit": Auswahl aus den Werten im Katalog.
- "Sortierung": Preis auf- oder absteigend, A–Z, Z–A.
- Ein Typ-Filter sortiert die Liste zusätzlich nach Name.
- „Ausgeblendete zeigen“ (nur im Board, nicht im Auswahldialog): zeigt auch die ausgeblendeten Items.

Liste (Mitte):
- Spalten: Bezeichnung, Typ, Seltenheit, Wert.
- Klick wählt ein Item. Rechts öffnet sich das Detail.
- Doppelklick hebt die Auswahl auf und schliesst das Detail.

Detail (rechts):
- Zeigt Name, Typ, Preis, Seltenheit und Beschreibung.
- „Ausblenden“ (im Detail) blendet den Eintrag nur für den eigenen Benutzer aus. Er fehlt danach in der Liste und in den Auswahlen (Kampf, Inventar, Shop). Der Filter „Ausgeblendete zeigen“ zeigt ihn mit „(ausgeblendet)“; „Wieder einblenden“ hebt das Ausblenden auf.

Tastenkürzel, Drag and Drop und Kontextmenü: keine.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/itemboard` |
| `framework/api/itemGateway.js` | Framework | HTTP-Aufrufe für Items und Filterwerte |
| `usecase/useItems.js` | UseCase | Lädt den Katalog (auch vom Shop-Slice genutzt) |
| `usecase/useItemLookups.js` | UseCase | Lädt Bücher, Typen, Seltenheiten |
| `usecase/itemFilter.js` | UseCase | Reiner Filter und Sortierung |
| `usecase/useItemBoard.js` | UseCase | Filter und Auswahl der Seite |
| `usecase/useItemForm.js` | UseCase | Formularzustand und Anlegen |
| `ui/ItemBoardPage.jsx` | UI | Seite im Kern-Layout `BoardLayout` |
| `ui/ItemForm.jsx` | UI | Formular für neue Items |
| `ui/ItemFilterPanel.jsx` | UI | Filter (auch im Shop-Dialog genutzt) |
| `ui/ItemList.jsx` | UI | Tabelle der Items |
| `ui/ItemDetail.jsx` | UI | Detailbereich |
| `usecase/itemPicker.js` | UseCase | Reine Funktionen der Auswahl (Item-Id und Menge) |
| `usecase/useItemPicker.js` | UseCase | Gefilterter Katalog mit Auswahl und Menge |
| `ui/ItemPickerModal.jsx` | UI | Dialog „Items wählen“, genutzt von Shop (Bestand) und Spielern (Inventar) |
| `ui/itemModalStyles.js` | UI | Inline-Stile der Item-Dialoge (auch Shop-Presets) |

Die Navigation verlinkt `/Itemboard`. React Router vergleicht Pfade standardmässig ohne Gross-/Kleinschreibung; der Link funktioniert darum.

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/item/`. Interactor: `ItemInteractor`.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/items` | Alle sichtbaren Items ohne die ausgeblendeten (Auswahlen); `?withHidden=true` (Board): alle, je mit `hidden` |
| PUT | `/api/items/{id}/hidden` | `{ hidden }`: Item für den Benutzer aus- oder einblenden |
| POST | `/api/items` | Item anlegen (ItemDTO) |
| GET | `/api/items/resources` | Bücher (verschiedene Werte von `sourceBook`) |
| GET | `/api/items/types` | Typen (verschiedene Werte im Katalog) |
| GET | `/api/items/rarities` | Seltenheiten (verschiedene Werte im Katalog) |

Siehe [API.md](../../../../docs/API.md).

## Datenschutz der Quellbücher

Monster, Items und PDF-Seiten aus gekauften Büchern sind nicht öffentlich. Der Slice `sourceaccess` (Backend) filtert alle Lese-Endpunkte:

- Benutzer mit Rolle ADMIN (der Default-Benutzer) oder TESTER und der Betrieb ohne Login sehen alles (Monster, Items und geteilte PDFs). Die Rolle setzt der Admin auf der Admin-Seite.
- Andere Benutzer sehen nur die Quellbücher, die ihnen die Zugriffsdatei (`SOURCE_ACCESS_FILE`, Vorlage `deploy/source-access.example.json`) freigibt. `"*"` gibt alle Bücher frei.
- Eigene Inhalte sehen alle Benutzer: Einträge ohne Quellbuch und Einträge mit der Quelle „Eigene“ (`SourceGrant.OWN_CREATIONS`, Gross/Klein egal). Dazu die Bücher unter `publicSources`.
- Ein gesperrtes PDF antwortet mit 404 wie ein fehlendes PDF.
- Fehlt die Datei oder ist sie defekt, gelten nur die eigenen Inhalte. Änderungen an der Datei gelten ohne Neustart.

## Daten

- Tabelle `items` (Baseline V1). Keine eigene Migration ändert die Tabelle.
- V5: Der Katalog ist für alle Benutzer gemeinsam und hat kein `owner_id`.
- V12: `inventory_item.item_id` verweist auf `items` (Inventar der Spieler).
- V47: `hidden_catalog_entry` (pro Benutzer, `catalog` = `ITEM`): die ausgeblendeten Items. Slice `catalog` im Backend.
- Bei einer Neuinstallation nur mit Struktur (`dnd_3.sql`) ist der Katalog leer (siehe [DATENBANK.md](../../../../docs/DATENBANK.md)).

## Tests

- `backend/src/test/java/ch/Elodin/RealmQuill/slices/item/usecase/ItemInteractorTest.java`: Bücher ohne Doppel, Anlegen übernimmt alle Felder, jede Seltenheit einmal.
- `backend/database/migration-test/run-migration-test.sh`: ruft alle GET-Endpunkte auf.
- Frontend: keine.

## Offene Punkte

- Nach "Erstellen" lädt die Liste nicht neu.
- Keine Namenssuche, kein Ändern, kein Löschen.
- Typen und Seltenheiten sind freie Texte. Die Enums `EnumItemTypes` und `EnumRarity` im Backend verwendet kein Code. Eine neue Seltenheit aus dem Formular erweitert die Werteliste ohne Prüfung.
- `getAllTypes` und `getAllRarities` laden den ganzen Katalog und lesen die Werte im Speicher.
- Da der Katalog gemeinsam ist, sieht jeder Benutzer neue Items aller Benutzer. Ob das gewollt ist, ist unklar.
- Die Spaltenüberschrift heisst "Bezeichunung" (Tippfehler) und die Sortieroptionen "Price Ascending"/"Price Descending" sind englisch.
