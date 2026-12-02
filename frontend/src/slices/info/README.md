# Info (`/info`)

## Zweck

Der Reiter "Info" zeigt, woran der Betreiber zurzeit arbeitet. Alle Benutzer melden hier Vorschläge und Fehler. Die Einträge sind für alle angemeldeten Benutzer sichtbar.

## User Stories

| ID | User Story | Status |
|---|---|---|
| INFO-1 | Als Benutzer möchte ich sehen, was zurzeit in Arbeit ist, damit ich weiss, was als Nächstes kommt. | umgesetzt |
| INFO-2 | Als Betreiber (ADMIN) möchte ich den Text "In Arbeit" bearbeiten, damit er aktuell bleibt. | umgesetzt |
| INFO-3 | Als Benutzer möchte ich einen Vorschlag oder einen Fehler melden, damit der Betreiber davon erfährt. | umgesetzt |
| INFO-4 | Als Benutzer möchte ich die Meldungen aller Benutzer sehen, damit ich keine Meldung doppelt schreibe. | umgesetzt |
| INFO-5 | Als Benutzer möchte ich meine eigenen Meldungen löschen, damit ich Fehler korrigieren kann. | umgesetzt |
| INFO-6 | Als Betreiber (ADMIN) möchte ich jede Meldung löschen, damit ich unpassende Einträge entferne (Moderation). | umgesetzt |
| INFO-7 | Als Betreiber möchte ich eine Meldung als erledigt markieren oder beantworten. | offen |

## Bedienung

"In Arbeit" (links):
- Zeigt einen Markdown-Text und den Stand (Datum der letzten Änderung).
- "Bearbeiten" sieht nur ein ADMIN. Ohne Login (lokaler Betrieb) gilt der einzige Benutzer als Betreiber.

"Vorschläge und Fehler" (rechts):
- Art wählen (Vorschlag oder Fehler), Text eingeben (max. 2000 Zeichen), "Senden".
- Die Liste zeigt die neuesten 200 Einträge mit Art, Benutzername und Zeit. Die Auswahl oben rechts filtert nach Art.
- ✕ erscheint beim eigenen Eintrag und für ADMIN bei jedem Eintrag (mit Rückfrage).
- Der Text erscheint als reiner Text (Zeilenumbrüche bleiben). Markdown und HTML werden nicht ausgewertet.

## Datenschutz

- Alle angemeldeten Benutzer sehen den Benutzernamen des Verfassers. Der Hinweis über dem Formular sagt das.
- Die Tabellen haben keine Mandantentrennung (`owner_id`). Das ist hier gewollt.
- Löscht der Betreiber einen Benutzer, löscht die Datenbank auch dessen Einträge (`ON DELETE CASCADE`).

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/info` |
| `framework/api/infoGateway.js` | Framework | HTTP-Aufrufe |
| `usecase/feedbackRules.js` | UseCase | Reine Regeln: Arten, Länge, Filter |
| `usecase/useFeedback.js` | UseCase | Liste, Formular, Löschen |
| `usecase/useInfoText.js` | UseCase | Text lesen und bearbeiten |
| `ui/InfoPage.jsx` | UI | Seite mit zwei Panels (GridStack) |
| `ui/InWorkPanel.jsx`, `ui/FeedbackPanel.jsx` | UI | Panels |

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/info/`. Interactor: `InfoInteractor`.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/info/texts/IN_WORK` | `{ content, updatedAt, editable }` |
| PUT | `/api/info/texts/IN_WORK` | `{ content }`, nur ADMIN (403), max. 20 000 Zeichen |
| GET | `/api/info/feedback` | neueste 200 Einträge `[{ id, kind, text, authorName, createdAt, mayDelete }]` |
| POST | `/api/info/feedback` | `{ kind: SUGGESTION oder BUG, text }` |
| DELETE | `/api/info/feedback/{id}` | Verfasser oder ADMIN (sonst 403), 204 |

## Daten

- V25: Tabellen `info_text` (Schlüssel, Markdown, Stand) und `info_feedback` (Verfasser, Art, Text, Zeit).

## Tests

- Backend: `InfoInteractorTest` (Länge, Art, Löschrechte, Bearbeiten nur für ADMIN, Betrieb ohne Login).
- Migrationstest: V25 und alle GET-Endpunkte.

## Offene Punkte

- Kein Schutz gegen viele Einträge in kurzer Zeit (Rate Limit). Bei öffentlichem Betrieb nötig.
- Keine Antwort und kein Status "erledigt" (INFO-7).
