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
| ITEM-9 | Als Spielleiter möchte ich für ein Item einen eigenen Preis setzen, damit meine Shops meine Preise zeigen. Der Katalogpreis bleibt für alle anderen. | umgesetzt |
| ITEM-10 | Als Spielleiter möchte ich pro Welt wählen, ob Preise in Münzen („2 GM 5 SM“) oder nur in Gold („2,5 GM“) erscheinen, damit sie zu meiner Kampagne passen. | umgesetzt |
| ITEM-11 | Als Spielleiter möchte ich die Items der offiziellen Grundregeln (SRD 5.2.1) mit Werten, Gewicht und Preis im Katalog haben, damit ich sie ohne eigene Bücher nutze. | umgesetzt |
| ITEM-12 | Als Spielleiter möchte ich Name und Seltenheit eines Items für mich ändern und zurücksetzen, damit der Katalog zu meiner Welt passt. Der Katalog bleibt für alle anderen. | umgesetzt |
| ITEM-13 | Als Spielleiter möchte ich zu einem Item eine Notiz schreiben, die nur ich sehe. | umgesetzt |
| ITEM-14 | Als Spielleiter möchte ich nach Herkunft filtern (Grundregeln, Bücher, eigene, Homebrew anderer Benutzer). | umgesetzt |
| ITEM-15 | Als Spielleiter möchte ich den Fundort eines Items auf der Karte markieren und für Spieler aufdecken. | offen (keine Spieleransicht der Karte) |

Hinweise zu den Stories:
- ITEM-5 "teilweise": Das Formular hat nur "Buchseite" (`page1`); `page2` und `page3` fehlen. Das neue Item erscheint erst nach einem Neuladen der Seite in der Liste.
- ITEM-6, ITEM-7: Es gibt weder ein Suchfeld noch einen Endpunkt zum Ändern oder Löschen.

## Bedienung

Formular (links oben):
- Felder: Name, Preis (Text in der Währung der aktiven Welt, z. B. „2 GM 5 SM“ oder „2,5“; leer = kein Preis), Typ (Auswahl), Seltenheit (Auswahl oder freie Eingabe), Buch (Auswahl), Buchseite, Einstimmung (Ja/Nein), Beschreibung.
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
- Zeigt Name, Typ, Preis, Seltenheit, Werte (Tabellenwerte und Kategorie offizieller Items), Gewicht und Beschreibung.
- Eigener Preis: Eingabe und „Preis setzen“. Er gilt nur für den eigenen Benutzer, im Katalog und in den Shops; das Detail zeigt „(eigener Preis)“. „Katalogpreis“ entfernt ihn.
- „Ausblenden“ (im Detail) blendet den Eintrag nur für den eigenen Benutzer aus. Er fehlt danach in der Liste und in den Auswahlen (Kampf, Inventar, Shop). Der Filter „Ausgeblendete zeigen“ zeigt ihn mit „(ausgeblendet)“; „Wieder einblenden“ hebt das Ausblenden auf.

Preise:
- Gespeichert in Kupfer (KM 1, SM 10, EM 50, GM 100, PM 1000). Die Anzeige richtet sich nach der aktiven Welt: „Münzen“ zeigt GM, SM, KM („2 GM 5 SM“), „Nur Gold“ zeigt Gold mit Dezimalen („2,5 GM“). Die Wahl steht auf der Seite „Welt“ neben „+ Neue Welt“.
- Eingabe: mehrere Münzen („2 GM 5 SM“, „3 SM + 4 KM“), Tausender mit Punkt oder Apostroph („1.500 GM“), Dezimalen mit Komma. Eine Zahl ohne Münze ist Gold. „Nur Gold“ nimmt nur Gold an. Kleinster Betrag: 1 KM.
- Ohne Preis: „–“. Sortiert nach Preis stehen Items ohne Preis in beiden Richtungen am Ende.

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
| `ui/ItemPriceEditor.jsx` | UI | Eigener Preis im Detail |
| `usecase/useItemPriceEditor.js` | UseCase | Eigenen Preis speichern oder entfernen, Liste nachführen |
| `usecase/itemPrices.js` | UseCase | Rein: Preise eines gespeicherten Items in die Liste übernehmen |
| `usecase/itemCustoms.js` | UseCase | Rein: Herkunft (Filter) und eigene Werte eines gespeicherten Items in die Liste übernehmen |
| `usecase/useItemCustomEditor.js` | UseCase | Eigenen Namen, eigene Seltenheit und Notiz speichern oder zurücksetzen |
| `ui/ItemCustomEditor.jsx` | UI | Eigener Name, eigene Seltenheit und Notiz im Detail |
| `core/usecase/coins.js` | Kern | Rein: Preis formatieren, Eingabe lesen, Preise vergleichen |
| `world/usecase/useCurrency.js` | UseCase (Welt) | Währung der aktiven Welt: `format`, `parse`, `example` |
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
| POST | `/api/items` | Item anlegen (ItemDTO; `priceCopper` = Katalogpreis) |
| PUT | `/api/items/{id}/price` | `{ priceCopper }`: eigener Preis des Benutzers |
| DELETE | `/api/items/{id}/price` | Eigener Preis weg, der Katalogpreis gilt wieder |
| PUT | `/api/campaigns/{id}/currency-mode` | `{ currencyMode }`: COINS oder GOLD_ONLY |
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

- Tabelle `items` (Baseline V1).
- V48: `srd_key`, `content_hash`, `name_en`, `official_ref_id`, `weight_kg`, `details`. Das Backend schreibt beim Start die 473 Items aus `resources/srd/items.json` (Quelle „Offizielle Grundregeln 5.2.1“, für alle sichtbar). Ein Buch-Item mit `official_ref_id` verdeckt seinen offiziellen Zwilling.
- V49: `price_copper` ersetzt `price` (Gold ×100, 0 wird NULL). `user_item_price` (pro Benutzer, in der Sicherung). `campaign.currency_mode`.
- V5: Der Katalog ist für alle Benutzer gemeinsam und hat kein `owner_id`.
- V12: `inventory_item.item_id` verweist auf `items` (Inventar der Spieler).
- V47: `hidden_catalog_entry` (pro Benutzer, `catalog` = `ITEM`): die ausgeblendeten Items. Slice `catalog` im Backend.
- Bei einer Neuinstallation nur mit Struktur (`dnd_3.sql`) ist der Katalog leer (siehe [DATENBANK.md](../../../../docs/DATENBANK.md)).

## Tests

- `backend/src/test/java/ch/Elodin/RealmQuill/slices/item/usecase/ItemInteractorTest.java`: Bücher ohne Doppel, Anlegen übernimmt alle Felder, offizielle Quelle und negativer Preis abgelehnt, Zwillinge, jede Seltenheit einmal.
- `ItemPriceInteractorTest`, `OfficialItemCatalogTest`, `ClasspathOfficialRulesSourceTest` (items.json passt zum Katalog).
- `backend/database/migration-test/run-migration-test.sh`: ruft alle GET-Endpunkte auf.
- Frontend: `coins.test.mjs` im Sicherungsordner von Schritt 106 (`node --test`): Formatieren, Lesen, Fehler, Sortierung, Liste nachführen.

## Offene Punkte

- Nach "Erstellen" lädt die Liste nicht neu.
- Keine Namenssuche, kein Ändern, kein Löschen.
- Typen und Seltenheiten sind freie Texte. `EnumRarity` übersetzt nur die Schlüssel der offiziellen Items in die deutsche Bezeichnung. Eine neue Seltenheit aus dem Formular erweitert die Werteliste ohne Prüfung.
- `getAllTypes` und `getAllRarities` laden den ganzen Katalog und lesen die Werte im Speicher.
- Da der Katalog gemeinsam ist, sieht jeder Benutzer neue Items aller Benutzer. Ob das gewollt ist, ist unklar.
- Das Formular meldet Fehler mit `alert` (auch einen ungültigen Preis).
