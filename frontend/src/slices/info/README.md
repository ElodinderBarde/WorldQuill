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
| INFO-7 | Als Betreiber (ADMIN) möchte ich eine Meldung als gesehen markieren und kommentieren, damit die Benutzer wissen, dass ich sie gelesen habe. | umgesetzt |
| INFO-8 | Als Benutzer möchte ich Meldungen anderer Benutzer mit einer Stimme unterstützen, damit der Betreiber sieht, was vielen wichtig ist. | umgesetzt |
| INFO-9 | Als Benutzer möchte ich bei einer Meldung die betroffene Seite angeben, damit der Betreiber den Fehler schneller findet. | umgesetzt |
| INFO-10 | Als Betreiber (ADMIN) möchte ich unter "In Arbeit" Patchnotes zeigen und wieder entfernen, damit die Benutzer sehen, was das letzte Update gebracht hat. | umgesetzt |
| INFO-11 | Als Betreiber (ADMIN) möchte ich einen TODO-Punkt mit Art (Bug, Erweiterung, System) und Seite eintragen, damit er ohne Bearbeiten des ganzen Texts unter der richtigen Überschrift steht. | umgesetzt |
| INFO-12 | Als Betreiber (ADMIN) möchte ich TODO und Patchnotes als feste Einträge im Ordnerbaum der Weltnotizen öffnen, damit ich sie neben meinen Notizen pflege. | umgesetzt |

## Bedienung

"In Arbeit" und "Patchnotes" (links, eine Kachel):
- Beide zeigen einen Markdown-Text und den Stand (Datum der letzten Änderung).
- "Bearbeiten" sieht nur ein ADMIN. Ohne Login (lokaler Betrieb) gilt der einzige Benutzer als Betreiber.
- "Patchnotes" ist entfernbar: "Entfernen" (ADMIN, mit Rückfrage) löscht den Text. Ohne Text sehen die Benutzer den Abschnitt nicht. ADMIN sieht dann "Nicht angezeigt" und "Anlegen".
- Ein gespeicherter leerer Text bleibt sichtbar (mit "Zurzeit ist nichts eingetragen."). Nur "Entfernen" blendet den Abschnitt aus.

"Vorschläge und Fehler" (rechts):
- Art wählen (Vorschlag oder Fehler), optional die betroffene Seite ("Seite: allgemein" = keine), Text eingeben (max. 2000 Zeichen), "Senden".
- Die Liste zeigt die neuesten 200 Einträge mit Stimmen, Art, Seite, Benutzername und Zeit.
- Filter über der Liste: Art, Seite ("Allgemein" = Einträge ohne Seite), Reihenfolge ("Neueste" oder "Stimmen"; bei gleich vielen Stimmen zuerst der neuere Eintrag), "Gesehene ausblenden".
- ▲ gibt eine Stimme oder nimmt sie zurück. Für eigene Einträge ist der Knopf gesperrt.
- "gesehen": ADMIN setzt die Checkbox. Die anderen Benutzer sehen "✓ gesehen".
- "Anschreiben" (nur ADMIN) öffnet die Support-Nachrichten mit dem Verfasser auf der Chat-Seite, mit einem Zitat der Meldung im Textfeld (Slice `support`).
- "Kommentieren" (nur ADMIN) öffnet ein Textfeld unter dem Eintrag. Alle Benutzer sehen die Kommentare eingerückt unter dem Eintrag. ADMIN löscht Kommentare mit ✕.
- ✕ beim Eintrag erscheint beim eigenen Eintrag und für ADMIN bei jedem Eintrag (mit Rückfrage). Stimmen und Kommentare werden mitgelöscht.
- Checkbox und Stimme zeigen den neuen Zustand erst nach der Antwort des Servers (die Liste lädt neu).
- Der Text erscheint als reiner Text (Zeilenumbrüche bleiben). Markdown und HTML werden nicht ausgewertet. Das gilt auch für Kommentare.

## Datenschutz

- Alle angemeldeten Benutzer sehen den Benutzernamen des Verfassers. Der Hinweis über dem Formular sagt das.
- Wer eine Stimme gibt, ist für andere Benutzer nicht sichtbar. Sichtbar ist nur die Zahl.
- Die Tabellen haben keine Mandantentrennung (`owner_id`). Das ist hier gewollt.
- Löscht der Betreiber einen Benutzer, löscht die Datenbank auch dessen Einträge, Stimmen und Kommentare (`ON DELETE CASCADE`).

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/info` |
| `framework/api/infoGateway.js` | Framework | HTTP-Aufrufe |
| `usecase/feedbackRules.js` | UseCase | Reine Regeln: Arten, Seiten, Länge, Filter und Reihenfolge |
| `usecase/todoLine.js` | UseCase | TODO-Zeile unter der Überschrift ihrer Art einfügen (fehlende Überschrift am Ende anlegen) |
| `ui/TodoLineForm.jsx` | UI | Formular Art, Seite, Text (nur ADMIN) |
| `usecase/useFeedback.js` | UseCase | Liste, Formular, Löschen, Stimme, gesehen, Kommentare |
| `usecase/useInfoText.js` | UseCase | Text lesen, bearbeiten und entfernen |
| `ui/InfoPage.jsx` | UI | Seite mit zwei Panels (GridStack) |
| `ui/InfoTextPanel.jsx`, `ui/FeedbackPanel.jsx` | UI | Text des Betreibers ("In Arbeit", "Patchnotes", optional entfernbar); FeedbackPanel: Formular, Filter, Liste |
| `ui/FeedbackEntryItem.jsx` | UI | Ein Eintrag mit Stimme, gesehen und Kommentaren |

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/info/`. Interactor: `InfoInteractor`.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/info/texts/{key}` | `{ content, updatedAt, editable }`; key `IN_WORK` oder `PATCH_NOTES`; ohne Text `updatedAt` null |
| PUT | `/api/info/texts/{key}` | `{ content }`, nur ADMIN (403), max. 20 000 Zeichen |
| DELETE | `/api/info/texts/{key}` | Text entfernen, nur ADMIN (403), 204 |
| GET | `/api/info/feedback` | neueste 200 Einträge `[{ id, kind, page, text, authorName, createdAt, seen, votes, votedByMe, mayVote, mayDelete, mayModerate, comments, authorId }]`; `authorId` nur für ADMIN |
| POST | `/api/info/feedback` | `{ kind: SUGGESTION oder BUG, page (optional), text }` |
| DELETE | `/api/info/feedback/{id}` | Verfasser oder ADMIN (sonst 403), 204 |
| PUT, DELETE | `/api/info/feedback/{id}/vote` | Stimme geben oder zurücknehmen, 204; eigener Eintrag 403 |
| PUT | `/api/info/feedback/{id}/seen` | `{ seen }`, nur ADMIN (403), 204 |
| POST | `/api/info/feedback/{id}/comments` | `{ text }` (max. 2000), nur ADMIN (403) |
| DELETE | `/api/info/feedback/comments/{commentId}` | nur ADMIN (403), 204 |

Seiten-Tag: Enum `FeedbackPage` im Backend (HOME, GENERATOR, CLAN, MONSTER, SHOPS, PLAYERS, REPUTATION, QUESTS, NPC, ITEMS, WORLD, MAP, LOG, CHAT, INFO, ADMIN, SETTINGS, LOGIN, OTHER). Eine neue Seite braucht einen Wert im Enum und eine Beschriftung in `FEEDBACK_PAGE_LABEL` (`feedbackRules.js`). Unbekannte Werte ergeben 400.

## Daten

- V25: Tabellen `info_text` (Schlüssel, Markdown, Stand) und `info_feedback` (Verfasser, Art, Text, Zeit).
- V40: `info_feedback.page` (Seiten-Tag, NULL = allgemein) und `info_feedback.seen`. Tabellen `info_feedback_vote` (Eintrag und Benutzer als Primärschlüssel) und `info_feedback_comment` (Eintrag, Verfasser, Text, Zeit). Beide löschen mit dem Eintrag oder dem Benutzer (`ON DELETE CASCADE`).

## Tests

- Backend: `InfoInteractorTest` (Länge, Art, Seite, Löschrechte, Bearbeiten nur für ADMIN, Betrieb ohne Login, Stimmen, keine Stimme für den eigenen Eintrag, gesehen und Kommentare nur für ADMIN).
- Frontend: `feedbackView` und `pageLabel` mit `node --test` geprüft (Filter, Reihenfolge nach Stimmen).
- Migrationstest: V25 und alle GET-Endpunkte.

## Offene Punkte

- Kein Schutz gegen viele Einträge in kurzer Zeit (Rate Limit). Bei öffentlichem Betrieb nötig.
- Kein Status "erledigt" neben "gesehen". Bei Bedarf als eigenen Wert ergänzen, nicht `seen` umdeuten.
- Keine Benachrichtigung des Verfassers bei einem Kommentar.
- Stimme und Checkbox laden die ganze Liste neu (bis 200 Einträge). Bei vielen Benutzern: Eintrag lokal ersetzen.
