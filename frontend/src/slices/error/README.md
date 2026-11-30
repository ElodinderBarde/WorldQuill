# Fehlerseite (`/*`)

## Zweck

Die Fehlerseite fängt jeden Pfad ab, den keine andere Route kennt. Der Spielleiter sieht damit eine Seite statt einer leeren Ansicht. Die Seite ist ein Platzhalter und hat noch keinen fachlichen Inhalt.

## User Stories

| ID | User Story | Status |
|---|---|---|
| ERROR-1 | Als Spielleiter möchte ich bei einem unbekannten Pfad eine Seite mit Navbar sehen, damit ich weiter navigieren kann. | umgesetzt |
| ERROR-2 | Als Spielleiter möchte ich eine verständliche Meldung "Seite nicht gefunden" sehen, damit ich den Fehler erkenne. | offen |
| ERROR-3 | Als Spielleiter möchte ich einen Link zur Startseite auf der Fehlerseite, damit ich schnell zurückkomme. | offen |

## Bedienung

- Die Seite zeigt die Überschrift "error Page" und den Text "Hier kommt später der Inhalt der Seite error hin."
- Die Seite liegt im App-Layout. Die Navbar mit allen Links, dem Zahnrad und "Abmelden" bleibt sichtbar.
- Die Seite hat keine eigenen Bedienelemente und keine Tastenkürzel.
- Ist der Login aktiv und kein Benutzer angemeldet, leitet `ProtectedRoute` vorher auf `/login` um.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | comproot | Catch-all-Route `/*`; React Router wertet sie nach allen spezifischen Pfaden aus |
| `ui/ErrorPage.jsx` | ui | Platzhalter mit Überschrift und Text |

Die Route steht als letzter Eintrag in `src/comproot/appRoutes.js`.

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| keine | keine | Die Seite ruft kein Backend auf. |

Es gibt keinen Backend-Slice `error`. Fehlerantworten der API erzeugt der `GlobalExceptionHandler` in `core/adapter/web`; die Fehlerseite zeigt sie nicht an.

## Daten

Keine. Die Seite liest und schreibt keine Daten.

## Tests

Keine.

## Offene Punkte

- Der Inhalt ist ein Platzhalter: keine Meldung "nicht gefunden", kein Link zurück, englisch-deutscher Mischtext.
- Die Seite nutzt ein Inline-Style (`style={{ padding: '2rem' }}`) statt der Theme-Variablen. Siehe [REFACTORING.md](../../../../docs/REFACTORING.md).
- Die Seite liegt nicht ausserhalb des Layouts. Ein unbekannter Pfad führt bei aktivem Login ohne Anmeldung zum Login, nicht zur Fehlerseite.

Siehe auch [ARCHITEKTUR.md](../../../../ARCHITEKTUR.md).
