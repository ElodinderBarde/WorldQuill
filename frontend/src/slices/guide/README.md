# Guide (FAQ und Seitenbeschreibungen)

## Zweck

Ein gemeinsamer Guide für alle Benutzer: FAQ und Beschreibung jeder Seite. Er erscheint als fester Ordner «Realmquill Guide» oben im Ordnerbaum der Weltnotizen (`/notes`). Nur ADMIN bearbeitet ihn; jeder Benutzer kann ihn für sich ausblenden.

## User Stories

| ID | User Story | Status |
|---|---|---|
| GUIDE-1 | Als Benutzer möchte ich einen Guide mit FAQ und Seitenbeschreibungen in den Weltnotizen lesen. | umgesetzt |
| GUIDE-2 | Als Betreiber möchte ich die Seiten des Guides in der App bearbeiten, anlegen und löschen. | umgesetzt |
| GUIDE-3 | Als Benutzer möchte ich den Guide in meinem Ordnerbaum ausblenden und wieder einblenden. | umgesetzt |
| GUIDE-4 | Als Betreiber möchte ich Tutorials mit Screenshots im Guide zeigen. | umgesetzt (Ordner `02. Tutorials`, Bilder als `![Text](/guide/name.webp)` aus `frontend/public/guide`, nummeriert mit Legende) |

## Bedienung

- Ordner «Realmquill Guide» (📘) aufklappen, Seite (📖) wählen. Wiki-Links `[[Titel]]` öffnen eine Guide-Seite; ohne passende Guide-Seite eine eigene Notiz.
- «Guide ausblenden» unter dem Ordner; «Guide einblenden» unten im Ordnerbaum.
- ADMIN: «Bearbeiten» (Ordner, Titel, Text mit dem Markdown-Editor), «Neue Seite» (im selben Ordner), «Löschen». Die Änderung gilt für alle Benutzer.

## Technik

- Tabelle `guide_page` (V77): `folder_path` (Ordner mit «/» getrennt), `title`, `content`. Eindeutig: Ordner und Titel. Kein Mandant.
- Tabelle `user_guide_hidden`: eine Zeile pro Benutzer, der den Guide ausblendet. Nicht in der Sicherung (Anzeige-Schalter).
- Startinhalt: Ist `guide_page` leer, liest der Start die Dateien aus `backend/src/main/resources/guide/` (einzige Vorlage; dort bearbeiten). Die Ordner werden zum Pfad, der Dateiname ohne `.md` zum Titel. Danach gilt nur noch die Datenbank; eine neue Vorlage wirkt erst nach dem Leeren der Tabelle.
- Gleiche Titel (zum Beispiel «Übersicht»): ein Wiki-Link öffnet die Seite, die am weitesten oben im Baum liegt.
- API: `GET /api/guide`, `GET /api/guide/{id}`, `GET /api/guide/by-title?title=`, `POST`, `PUT /{id}`, `DELETE /{id}` (nur ADMIN, sonst 403), `PUT /api/guide/hidden`.
- Dateien: `usecase/guideTree.js` (rein, Tests), `useGuide.js`, `useGuidePage.js`, `ui/GuideTreeEntries.jsx`, `ui/GuidePagePanel.jsx`.
