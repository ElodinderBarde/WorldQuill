# Monster (`/monster`, `/monster/testsetup`)

Die Slice hat zwei Seiten: das Monsterboard (`/monster`, Eintrag "Monster" in der Navigation) und eine Testseite für das Board-Layout (`/monster/testsetup`, ohne Eintrag in der Navigation).

## Monsterboard (`/monster`)

### Zweck

Der Spielleiter durchsucht den gemeinsamen Monster-Katalog. Er filtert nach Buch, Herausforderungsgrad und Schlagwort und öffnet die Quellenseiten eines Monsters als PDF. Er legt neue Monster im Katalog an.

### User Stories

| ID | User Story | Status |
|---|---|---|
| MONSTER-1 | Als Spielleiter möchte ich alle Monster mit Herausforderungsgrad, Schlagworten und Shiftable sehen, damit ich passende Gegner finde. | umgesetzt |
| MONSTER-2 | Als Spielleiter möchte ich nach Buch, Herausforderungsgrad und Schlagwort filtern, damit ich Begegnungen schnell plane. | umgesetzt |
| MONSTER-3 | Als Spielleiter möchte ich nach Name, Herausforderungsgrad, Favorit oder Shiftable sortieren, damit wichtige Monster oben stehen. | umgesetzt |
| MONSTER-4 | Als Spielleiter möchte ich die Quellenseiten eines Monsters im eigenen PDF des Quellbuchs öffnen, damit ich die Werte nicht im Buch suchen muss. | umgesetzt |
| MONSTER-5 | Als Spielleiter möchte ich ein neues Monster mit Quelle, Seiten, Schlagwort und Beschreibung anlegen, damit der Katalog meine eigenen Gegner enthält. | teilweise |
| MONSTER-6 | Als Spielleiter möchte ich ein Monster als Favorit markieren oder die Markierung entfernen, damit ich oft genutzte Monster finde. | teilweise |
| MONSTER-7 | Als Spielleiter möchte ich nach dem Namen eines Monsters suchen, damit ich ein bekanntes Monster direkt finde. | offen |
| MONSTER-8 | Als Spielleiter möchte ich Monster für mich ausblenden, damit Listen und Auswahlen nur die Monster zeigen, die ich brauche. | umgesetzt |

Hinweise zu den Stories:
- MONSTER-5 "teilweise": Das neue Monster erscheint erst nach einem Neuladen der Seite (`MonsterBoardPage` übergibt kein `onCreated`).
- MONSTER-6 "teilweise": Favorit lässt sich nur beim Anlegen setzen. Das Backend hat `PUT /api/monsters/{id}/favorite`, die Seite verwendet ihn nicht.
- MONSTER-7: Das Backend kann `GET /api/monsters?name=...`. Die Seite hat kein Suchfeld.

### Bedienung

Formular (links oben):
- Felder: Name, Herausforderungsgrad (Schritt 0.1), Schlagwort, Buch (Auswahl), Seite 1 bis 3, Shiftable, Favorit, Beschreibung.
- "Erstellen" speichert das Monster. Unter dem Formular erscheint eine Erfolgs- oder Fehlermeldung. Danach ist das Formular leer.

Filter (links unten):
- "Buch", "Herausforderungsgrad", "Schlagwort": Auswahl aus den Werten im Katalog. Das Schlagwort passt auch als Teil eines längeren Schlagwort-Texts.
- "Sortierung": A–Z, Z–A, HG aufsteigend, HG absteigend, Favoriten zuerst, Shiftable zuerst.
- „Ausgeblendete zeigen“: zeigt auch die Monster, die der Benutzer ausgeblendet hat.
- Ein gewähltes Monster, das der Filter ausblendet, verschwindet auch aus dem Detail.

Liste (Mitte):
- Spalten: Name, Herausforderungsgrad, Schlagworte, Shiftable.
- Klick wählt ein Monster. Rechts öffnet sich das Detail.
- Doppelklick hebt die Auswahl auf.
- Beim Laden erscheint "Laden...", bei einem Fehler eine Meldung an Stelle der Liste.

Detail (rechts):
- Zeigt Schlagwort, Herausforderungsgrad, Quelle, Quellenseiten, Shiftable und Beschreibung.
- "Seiten anzeigen" öffnet den PDF-Dialog.
- „Ausblenden“ (im Detail) blendet den Eintrag nur für den eigenen Benutzer aus. Er fehlt danach in der Liste und in den Auswahlen (Kampf, Inventar, Shop). Der Filter „Ausgeblendete zeigen“ zeigt ihn mit „(ausgeblendet)“; „Wieder einblenden“ hebt das Ausblenden auf.

PDF-Dialog:
- Lädt zuerst nur die Quellenseiten des Monsters: Der Server schneidet sie aus dem Buch (einige 100 KB bis wenige MB statt des ganzen Buchs). Die Seiten sind aufsteigend, jede einmal.
- Je Quellenseite gibt es einen Button, der auf diese Seite springt (im kleinen PDF ist Seite 120 zum Beispiel Seite 1).
- „Ganzes Buch öffnen“ lädt das ganze PDF auf der gewählten Seite (zum Blättern); „Nur Monsterseiten“ wechselt zurück. Ein Monster ohne Seiten öffnet direkt das ganze Buch.
- Die Seitenzahlen sind Seiten der PDF-Datei (1 = erste Seite der Datei), nicht die gedruckten Seitenzahlen. Liegt eine Seite hinter dem Ende des PDFs, nennt der Dialog die Seitenzahl des PDFs.
- Der Browser behält die PDFs und fragt beim nächsten Öffnen mit dem ETag nach; ist die Datei gleich, lädt er nichts neu.
- Das eigene PDF des Benutzers hat Vorrang vor dem geteilten PDF des Admins.
- Fehlt das PDF, nennt der Dialog beide Wege: eigenes PDF unter Zahnrad → „Quellbücher“ mit dem Namen der Quelle, oder (Admin) die Datei `<Quelle>.pdf` im Ordner des Backends.
- Hat das Monster keine Quelle, erscheint "Das Monster hat keine Quelle."

Tastenkürzel, Drag and Drop und Kontextmenü: keine.

## Eigene Quellbücher (Zahnrad → „Quellbücher“)

Jeder Benutzer lädt eigene PDF-Kopien hoch. Nur er sieht sie.
- Liste mit Name, Grösse und „✕“ (Löschen mit Rückfrage); oben der belegte Platz.
- PDF wählen, Name prüfen (Vorschlag: Dateiname; beim Tippen die Quellen der Monster), „Hochladen“ mit Fortschrittsbalken.
- Der Name muss der Quelle der Monster entsprechen, sonst findet „Seiten anzeigen“ das PDF nicht. Gross- und Kleinschreibung zählt nicht.
- Gleicher Name: Rückfrage, dann ersetzt das neue PDF das alte.
- Grenzen: 100 MB pro Datei (Cloudflare nimmt pro Anfrage höchstens 100 MB an), 500 MB pro Benutzer. Der Browser prüft vor dem Senden.
- Ein eigenes PDF schaltet die Monster des Buchs nicht frei. Welche Monster ein Benutzer sieht, regelt weiterhin die Zugriffsdatei (siehe „Datenschutz der Quellbücher“).
- Das Monsterboard ist ein Feature-Flag (`MONSTER_BOARD`), seit V46 für alle Benutzer eingeschaltet. Der Admin kann es auf der Admin-Seite einschränken.

## Testseite Board-Layout (`/monster/testsetup`)

### Zweck

Die Seite zeigt, wie die Kern-Komponenten `BoardLayout`, `BoardForm`, `FilterPanel`, `EntityList` und `DetailPanel` zusammenarbeiten. Sie arbeitet nur mit 55 festen Beispiel-Monstern im Browser und spricht das Backend nicht an. Für das Spiel hat sie keinen Nutzen.

### User Stories

| ID | User Story | Status |
|---|---|---|
| MONSTER-8 | Als Entwickler des Tools möchte ich die generischen Board-Komponenten mit Beispieldaten sehen, damit ich das Layout ohne Backend prüfen kann. | umgesetzt |
| MONSTER-9 | Als Entwickler des Tools möchte ich auf der Testseite Einträge anlegen, filtern und auswählen, damit ich das Zusammenspiel von Formular, Filter, Liste und Detail teste. | umgesetzt |
| MONSTER-10 | Als Entwickler des Tools möchte ich, dass Testdaten nach dem Neuladen wieder im Ausgangszustand sind, damit kein Test Daten in der Datenbank hinterlässt. | umgesetzt |
| MONSTER-12 | Als Spielleiter möchte ich Bilder zu einem Monster hochladen, damit ich den Spielern das Monster zeigen kann. | umgesetzt |
| MONSTER-11 | Als Spielleiter möchte ich die Testseite nicht in der Navigation sehen, damit ich sie nicht mit dem echten Monsterboard verwechsle. | umgesetzt |

### Bedienung

- Formular: Name, HG, Typ (Humanoid, Drache, Untot). Ein neuer Eintrag kommt nur in den Speicher des Browsers.
- Filter: Typ und HG. Die Filterwerte sind fest (Typ: drei Werte, HG: 1, 2, 10) und decken nicht alle Beispieldaten ab.
- Liste: Klick wählt, Doppelklick hebt die Auswahl auf.
- Detail: Name, Herausforderungsgrad, Typ.
- Die Seite ist nur über die direkte Adresse erreichbar.

Bilder: Unter der Beschreibung steht die Galerie des Monsters (Slice `gallery`, Thema `MONSTER`). Ein Monster aus einem gesperrten Quellbuch hat auch keine sichtbaren Bilder (404).

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Routen `/monster` und `/monster/testsetup` |
| `framework/api/monsterGateway.js` | Framework | HTTP-Aufrufe für Monster, Filterwerte, Quellbücher (PDF als Blob) |
| `adapter/monsterConverter.js` | Adapter | Formular zu Request, Seitenliste, Anzeige Shiftable |
| `usecase/useMonsterBoard.js` | UseCase | Laden, Filter, Auswahl, Fehlertext |
| `usecase/monsterFilter.js` | UseCase | Reiner Filter und Sortierung |
| `usecase/useMonsterLookups.js` | UseCase | Bücher, Herausforderungsgrade, Schlagworte |
| `usecase/useMonsterForm.js` | UseCase | Formularzustand und Anlegen |
| `usecase/usePdfViewer.js` | UseCase | Welches Monster im PDF-Dialog steht |
| `usecase/useSourceBookPdf.js` | UseCase | Seiten des Monsters oder ganzes Buch laden, Objekt-URL, fehlende Datei erkennen (404) |
| `framework/api/ownSourceBookGateway.js` | Framework | Eigene Quellbücher: Liste, Upload mit Fortschritt, Löschen |
| `usecase/ownSourceBookRules.js` | UseCase | Prüfung vor dem Upload (PDF, Grösse, Kontingent, Name), MB-Text (rein) |
| `usecase/useOwnSourceBooks.js` | UseCase | Liste, Upload, Löschen, Fortschritt |
| `ui/OwnSourceBooksPanel.jsx` | UI | Einstellungsfenster „Quellbücher“ (registriert in `comproot/App.jsx`) |
| `usecase/useTestBoard.js`, `testBoardData.js` | UseCase | Zustand und Beispieldaten der Testseite |
| `ui/MonsterBoardPage.jsx` | UI | Seite Monsterboard |
| `ui/MonsterForm.jsx`, `MonsterFilterPanel.jsx`, `MonsterList.jsx`, `MonsterDetail.jsx` | UI | Bereiche des Boards |
| `ui/PdfViewer.jsx` | UI | PDF-Dialog |
| `ui/TestBoardPage.jsx` | UI | Testseite |

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/monster/`. Interactor: `MonsterInteractor` (Ausblenden über `HiddenCatalogInteractor` im Slice `catalog`), `SourceBookInteractor` (welches PDF, Seiten des Monsters; Port `SourceBookPages` mit Adapter `PdfBoxSourceBookPages`, Cache-Ordner `app.source-book-pages.directory`), `OwnSourceBookInteractor` (eigene PDFs, Port `SourceBookFiles` mit Adapter `FileSystemSourceBookFiles`, Ordner `app.own-source-books.directory`). Port `SourceBookStorage` mit Adapter `FileSystemSourceBookStorage` (Ordner `app.source-books.directory`, Standard `./data/source-books`, Umgebungsvariable `SOURCE_BOOKS_DIRECTORY`).

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/monsters` | Alle sichtbaren Monster ohne die ausgeblendeten (Auswahlen, z. B. Kampf); `?withHidden=true` (Board): alle, je mit `hidden` |
| PUT | `/api/monsters/{id}/hidden` | `{ hidden }`: Monster für den Benutzer aus- oder einblenden; fremdes Buch ohne Freigabe: 404 |
| POST | `/api/monsters` | Monster anlegen (201) |
| GET | `/api/monsters/books` | Bücher aus dem Katalog |
| GET | `/api/monsters/challenge-ratings` | Herausforderungsgrade aus dem Katalog |
| GET | `/api/monsters/keywords` | Schlagworte (Spalte mit Komma getrennt, einzeln geliefert) |
| GET | `/api/monsters/source-books` | `{ books, location }`: vorhandene PDFs und Ordner |
| GET | `/api/monsters/source-books/{name}` | PDF eines Quellbuchs, zuerst das eigene; fehlt es: 404 |
| GET | `/api/monsters/{id}/source-pages` | Nur die Seiten des Monsters als kleines PDF (Cache auf dem Server); keine Seiten oder Seite hinter dem Ende: 400 |
| GET, POST | `/api/own-source-books` | Eigene Quellbücher: Liste mit Platz und Grenzen; Upload (Multipart `name`, `file`) |
| DELETE | `/api/own-source-books/{id}` | Eigenes Quellbuch löschen |

Nicht verwendet: `GET /api/monsters?name=`, `/by-keyword/{keyword}`, `/by-challenge-rating/{cr}`, `PUT /{id}/favorite`.

Die Testseite verwendet kein Backend.

Siehe [API.md](../../../../docs/API.md), Abschnitt "Quellbuecher (Monster)".

## Datenschutz der Quellbücher

Monster, Items und PDF-Seiten aus gekauften Büchern sind nicht öffentlich. Der Slice `sourceaccess` (Backend) filtert alle Lese-Endpunkte:

- Benutzer mit Rolle ADMIN (der Default-Benutzer) oder TESTER und der Betrieb ohne Login sehen alles (Monster, Items und geteilte PDFs). Die Rolle setzt der Admin auf der Admin-Seite.
- Andere Benutzer sehen nur die Quellbücher, die ihnen die Zugriffsdatei (`SOURCE_ACCESS_FILE`, Vorlage `deploy/source-access.example.json`) freigibt. `"*"` gibt alle Bücher frei.
- Eigene Inhalte sehen alle Benutzer: Einträge ohne Quellbuch und Einträge mit der Quelle „Eigene“ (`SourceGrant.OWN_CREATIONS`, Gross/Klein egal). Dazu die Bücher unter `publicSources`.
- Ein gesperrtes PDF antwortet mit 404 wie ein fehlendes PDF.
- Fehlt die Datei oder ist sie defekt, gelten nur die eigenen Inhalte. Änderungen an der Datei gelten ohne Neustart.

## Daten

- Tabelle `monster` (Baseline V1). Keine eigene Migration ändert die Tabelle.
- V5: Der Katalog ist für alle Benutzer gemeinsam und hat kein `owner_id`.
- Die PDF-Dateien liegen nicht in der Datenbank, sondern im Dateisystem des Backends. Dateiname = Name der Quelle + `.pdf`.

Siehe [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- Backend: keine Unit-Tests für `MonsterInteractor`, `SourceBookController` oder `FileSystemSourceBookStorage`.
- `backend/database/migration-test/run-migration-test.sh`: ruft alle GET-Endpunkte ohne Pfadvariable auf (dazu gehören `/api/monsters` und `/api/monsters/source-books`).
- Frontend: keine.

## Offene Punkte

- Nach "Erstellen" lädt die Liste nicht neu.
- Kein Suchfeld, obwohl das Backend die Namenssuche kann.
- Favorit lässt sich nach dem Anlegen nicht ändern.
- `isShiftable` und `isFavorite` sind Zahlen (0/1), keine Wahrheitswerte.
- Keine Ändern- und Löschfunktion.
- `getKeywords`, `getChallengeRatings` und `getBooks` laden den ganzen Katalog.
- Die Testseite gehört fachlich nicht zur Monster-Slice. Sie ist ein Beispiel für die Kern-Komponenten.
