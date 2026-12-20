# Layout (Slice `layout`)

## Zweck

Der Benutzer ordnet die Panels einer Seite selbst an. Das Layout liegt je Benutzer in der Datenbank (Tabelle `grid_layout`), nicht in einem Cookie und nicht im Browser. Darum gilt es auf jedem Gerät und braucht keinen Cookie-Hinweis. Den Slice nutzt die Startseite (Modus Rollenspiel). Die Seite `DASHBOARD` in der API bleibt, das Dashboard liest sie nicht mehr.

## User Stories

| ID | User Story | Status |
|---|---|---|
| LAYOUT-1 | Als Spielleiter möchte ich die Panels der Startseite verschieben und in der Grösse ändern, damit die Seite zu meinem Bildschirm passt. | umgesetzt |
| LAYOUT-2 | Als Spielleiter möchte ich, dass mein Layout auf jedem Gerät gilt, damit ich es nur einmal einrichte. | umgesetzt |
| LAYOUT-3 | Als Spielleiter möchte ich zur Standard-Anordnung zurückkehren, damit ein misslungenes Layout keine Folgen hat. | umgesetzt |
| LAYOUT-4 | Als Spielleiter möchte ich auch andere Seiten anordnen. | nur Startseite (Dashboard seit COMMIT_235 fest im Code) |
| LAYOUT-5 | Als Spielleiter möchte ich Panels ausblenden und wieder einblenden. | umgesetzt |

## Bedienung

- Das Raster ist gesperrt. Zahnrad-Menü, "Startseite anordnen" öffnet die Startseite und entsperrt das Raster. Erst dann erscheint die Leiste über dem Raster.
- Die Panels lassen sich ziehen und an der Ecke in der Grösse ändern.
- «Sichtbar» (in der Leiste beim Anordnen): Checkbox pro Panel (Feld `label` im Standardlayout). Ein Wechsel speichert sofort die aktuellen Positionen und baut das Raster neu auf (`gridKey`). Ein ausgeblendetes Panel behält seine letzte Position (`hidden` in der Position, `GridItem hidden`).
- Ohne gespeichertes Layout zeigt die Seite das ursprüngliche Layout (`HOME_LAYOUT`).
- "Speichern" schreibt das Layout in die Datenbank. "Abbrechen" stellt das gespeicherte Layout wieder her. "Standard" löscht das gespeicherte Layout (mit Rückfrage).
- Unter 700 px Breite (Handy) steht jedes Panel in einer Spalte. Dort ist Anordnen nicht möglich, denn die eine Spalte ist nicht das Layout der Seite.
- Im Modus Kampf wartet die Anfrage, bis der Modus Rollenspiel sichtbar ist.

## Entwurf auf jeder Seite (vorübergehend)

Ziel: Der Benutzer ordnet jede Seite einmal an. Die Positionen werden die neuen Standardwerte im Code. Danach entfernt Claude den Entwurf, und nur die Startseite bleibt anordenbar.

- Zahnrad-Menü, "Seite anordnen (Entwurf)": entsperrt das Raster der offenen Seite (auch statische Raster).
- "Als JSON speichern" geht nicht in die Datenbank und ändert die Anordnung nicht. Es lädt `layout-<pfad>.json` in die Downloads: `page`, `columns`, `cellHeight`, `viewportWidth` und je Panel `index` (Reihenfolge im JSX), `id`, `label` (erste Überschrift), `x`, `y`, `w`, `h`.
- "Beenden" sperrt das Raster wieder, die Positionen bleiben bis zum Neuladen. "Verwerfen" lädt die Seite neu. Ein Seitenwechsel beendet den Entwurf.
- Nichts davon geht in die Datenbank.
- Dateien: `usecase/layoutDraft.js`, `usecase/usePageDraft.js`, `framework/gridDraft.js`, `ui/PageDraftBar.jsx`, `core/ui/layout/gridRegistry.js`.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `framework/api/layoutGateway.js` | Framework | HTTP-Aufrufe, `LAYOUT_PAGE` |
| `framework/gridStackLayout.js` | Framework | Einziger Zugriff auf GridStack: Positionen lesen und setzen, Anordnen ein und aus |
| `usecase/gridLayoutRules.js` | UseCase | Reine Funktion: gespeichertes Layout über das Standardlayout legen |
| `usecase/useGridLayout.js` | UseCase | Laden, Anordnen, Speichern, Abbrechen, Standard |
| `usecase/arrangeRequest.js` | UseCase | Anfrage "anordnen" vom Einstellungsmenü an die Startseite |
| `usecase/useArrangeHomeEntry.js` | UseCase | Eintrag "Startseite anordnen" im Einstellungsmenü |
| `ui/GridLayoutToolbar.jsx` | UI | Knöpfe über dem Raster |

Regeln:
- Die Seite rendert das Raster erst nach dem Laden (`ready`). GridStack liest die Positionen nur beim Start.
- Jedes Panel braucht eine feste Id (`GridItem id`, wird zu `gs-id`). Neue Panels erhalten ihre Standardposition. Gespeicherte Ids, die die Seite nicht mehr hat, fallen weg. Eine ungültige gespeicherte Position (ausserhalb des Rasters) ersetzt die Standardposition.

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/layout/`. Interactor: `GridLayoutInteractor`.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/layouts/HOME` | `{ page, positions: [{ id, x, y, w, h, hidden }] }`; leer = Standardlayout. Seiten: `HOME` (100 Spalten), `DASHBOARD` (12 Spalten) |
| PUT | `/api/layouts/HOME` | Body `[{ id, x, y, w, h }]`; 1 bis 50 Positionen, Id `[A-Za-z0-9_-]{1,40}`, innerhalb von 100 Spalten, Ids eindeutig |
| DELETE | `/api/layouts/HOME` | Standardlayout (204) |

## Daten

- V26: Tabelle `grid_layout` (`owner_id`, `page`, `positions` als JSON, `updated_at`), eine Zeile je Benutzer und Seite.

## Tests

- Backend: `GridLayoutInteractorTest` (Standard, Speichern, Prüfungen, Zurücksetzen).
- Frontend: `gridLayoutRules.js` mit einem Node-Skript geprüft. Anordnen im Browser ist ungeprüft.
