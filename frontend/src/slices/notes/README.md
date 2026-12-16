# Notizen (`/notes`)

## Zweck

Die Notizseite zeigt die eigenen (freien) Notizen des Spielleiters in einem Ordnerbaum und öffnet eine Notiz im Markdown-Editor. Sie ist die ältere, einfache Ansicht der Notizen. Die Welt-Ansicht (`/World`) zeigt dieselben Ordner und Notizen und bietet mehr Funktionen (Suche, Papierkorb, Notiztyp). Die alte Projektdokumentation (Modul 223) liegt in [Dokumente/NotesHandler_Modul223.md](../../../../Dokumente/NotesHandler_Modul223.md).

## User Stories

| ID | User Story | Status |
|---|---|---|
| NOTES-1 | Als Spielleiter möchte ich meine Notizen in einem Ordnerbaum sehen, damit ich sie thematisch ordne. | teilweise |
| NOTES-2 | Als Spielleiter möchte ich eine Notiz öffnen, lesen und im Markdown-Editor bearbeiten, damit ich Inhalte pflege. | umgesetzt |
| NOTES-3 | Als Spielleiter möchte ich Ordner und Notizen über ein Kontextmenü anlegen, umbenennen und löschen, damit ich die Struktur ändere. | umgesetzt |
| NOTES-4 | Als Spielleiter möchte ich Notizen und Ordner per Drag and Drop in andere Ordner ziehen, damit ich schnell umsortiere. | umgesetzt |
| NOTES-5 | Als Spielleiter möchte ich einem Wiki-Link `[[Titel]]` folgen, damit ich zwischen verknüpften Notizen springe. | umgesetzt |
| NOTES-6 | Als Spielleiter möchte ich gelöschte Notizen auf dieser Seite wiederherstellen, damit ich Fehler korrigiere. | offen |
| NOTES-7 | Als Spielleiter möchte ich die Notizseite über die Navigation erreichen, damit ich die URL nicht kennen muss. | offen |

NOTES-1 ist teilweise umgesetzt: Die Seite zeigt nur die Unterordner der obersten Ordner (siehe Offene Punkte). NOTES-6: Der Papierkorb existiert, aber nur in der Welt-Ansicht. NOTES-7: `navigationLinks.js` enthält keinen Eintrag für `/notes`.

## Bedienung

Ordnerbaum (links):

- Beim Laden wählt die Seite den ersten Ordner.
- Klick auf einen Ordner wählt ihn. Klick auf ▶ oder ▼ klappt ihn auf oder zu.
- Klick auf eine Notiz öffnet sie rechts im Editor.
- **Alles einklappen** schliesst alle Ordner.
- Rechtsklick auf Ordner oder Notiz öffnet ein Kontextmenü: **New Folder**, **New Note** (nur auf Ordnern), **Rename**, **Delete**. Name und Titel fragt ein Browser-Dialog ab. **Delete** fragt nach ("Delete?"). Das Menü schliesst, wenn die Maus es verlässt.
- Drag and Drop: Ordner und Notizen lassen sich auf einen Ordner ziehen.

Editor (rechts):

- Eine geöffnete Notiz startet im Lesemodus. **Edit-Mode** und **Read-Mode** wechseln den Modus.
- Im Bearbeiten-Modus sind Titel und Text änderbar. **Save** oder Strg+S speichert Titel und Text.
- Der Editor ist der gemeinsame `MarkdownEditor` (Leiste, Kontextmenü, Tastenkürzel). Ein Klick auf einen Wiki-Link öffnet die Notiz mit diesem Titel. Fehlt sie, erscheint ein Hinweis.
- Ohne gewählte Notiz zeigt der Editor "Select a note to start editing."

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | Comproot | Route `/notes` auf `NotesPage` |
| `ui/NotesPage.jsx` | UI | Seite mit Ordnerbaum und Editor (Gridstack) |
| `ui/sidebar/FolderTree.jsx` | UI | Ordnerbaum und Kontextmenü |
| `ui/sidebar/FolderNode.jsx` | UI | Ein Ordner mit Notizen und Unterordnern, Drag and Drop |
| `ui/editor/NoteEditor.jsx` | UI | Titel, Modus, Speichern, `MarkdownEditor` |
| `usecase/useNotesPage.js` | UseCase | Gewählte Notiz laden, Wiki-Link auflösen |
| `usecase/useFolderTree.js` | UseCase | Baum laden, Kontextaktionen, Verschieben |
| `usecase/useNoteEditor.js` | UseCase | Titel, Text, Modus, Speichern |
| `framework/api/notesGateway.js` | Framework | Alle HTTP-Aufrufe für Notizen, Ordner, Papierkorb, Notiztypen (auch von der Welt-Ansicht verwendet) |

Der Slice hat keine Adapter-Schicht.

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/folders/tree` | Ordnerbaum mit freien Notizen; legt bei Bedarf den Hauptordner an |
| POST | `/api/folders` | Ordner anlegen |
| PATCH | `/api/folders/{id}` | Ordner umbenennen |
| PATCH | `/api/folders/{id}/parent` | Ordner verschieben |
| DELETE | `/api/folders/{id}` | Ordner in den Papierkorb (Hauptordner: 400) |
| GET | `/api/notes/{id}` | Notiz lesen |
| GET | `/api/notes/by-title/{title}` | Wiki-Link auflösen |
| POST | `/api/notes` | Notiz anlegen |
| PUT | `/api/notes/{id}` | Titel und Text speichern |
| PATCH | `/api/notes/{id}` | Notiz umbenennen |
| PATCH | `/api/notes/{id}/folder` | Notiz verschieben |
| DELETE | `/api/notes/{id}` | Freie Notiz in den Papierkorb |

Backend-Slice `notes` (`slices/notes`): `WorldNotesFolderController` mit `WorldNotesFolderInteractor` (Baum über `FolderTreeAssembler`, Hauptordner über `NotesBootstrapInteractor`), `WorldNotesNoteController` mit `WorldNotesNoteInteractor`. Der Papierkorb läuft über `NotesTrashInteractor` und `NotesTrashPurgeJob` (stündlich).

Pfadkonvention und Details: [API.md](../../../../docs/API.md).

## Daten

- `worldnotes_folder` (Baseline V1; V19 `faction_id` für Ordner einer Fraktion).
- `worldnotes_note` (Baseline V1; V4 `kind`: FREE für den Ordnerbaum, ENTITY für Notizen von Einträgen der Welt). Diese Seite zeigt nur FREE.
- `worldnotes_category` (Notiztypen; auf dieser Seite nicht verwendet).
- `notes_trash_item` (V10): Gelöschte freie Notizen und Ordner, 24 Stunden.

Übersicht der Migrationen: [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- Backend: `NotesTrashInteractorTest`, `NoteSearchInteractorTest` (Suche, nicht auf dieser Seite verwendet).
- Skripte: `backend/database/migration-test/run-trash-test.sh` (Ordner und Notizen anlegen, ändern, in den Papierkorb, wiederherstellen), `run-tenant-test.sh` (fremde Notiz nicht lesbar).
- Frontend: `ui/editor/NoteEditor.test.jsx` (2 Tests). Laut Kommentar in der Datei ist kein Test-Runner eingerichtet (`package.json` hat kein Testskript). Die Tests laufen darum nicht.

## Offene Punkte

- Die Seite ist nicht in der Navigation (`comproot/navigationLinks.js`). Sie ist nur über die URL `/notes` erreichbar.
- `FolderTree.jsx` zeigt nur die Kinder der obersten Ordner (`root.children`). Darum fehlen im Baum: Notizen direkt im Hauptordner (zum Beispiel die Indexnotiz einer Questreihe aus der Welt-Ansicht), die Ordner von Fraktionen selbst und ein neuer Ordner ohne Elternordner. **New Folder** auf einer Notiz sendet `parentId: null` und erzeugt so einen obersten Ordner, der danach nicht sichtbar ist. Ob das Absicht ist, ist unklar.
- **Delete** legt freie Notizen und Ordner in den Papierkorb. Die Notizseite zeigt den Papierkorb nicht; Wiederherstellen geht nur in der Welt-Ansicht.
- Texte der Oberfläche sind teilweise englisch ("New Folder", "Save", "Read-Mode", "Delete?").
- Der Editor bietet nach `[[` keine Titelvorschläge (`searchWikiTitles` fehlt, im Gegensatz zur Welt-Ansicht).
- Keine Warnung bei ungespeicherten Änderungen beim Wechsel der Notiz.
- Fehler erscheinen nur in der Browser-Konsole.
- `FolderNode.jsx` weicht vom Stil der übrigen Dateien ab (doppelte Anführungszeichen, Kommentare in Grossbuchstaben).
- Dialoge mit `prompt` und `confirm` ([REFACTORING.md](../../../../docs/REFACTORING.md), Punkt 4).

## Bilder in Texten

- Einbindung: `![[name.webp]]`, mit Breite in Pixeln `![[name.webp|300]]`. Gilt in jedem Markdown-Text (MarkdownView).
- Hochladen: Bild in das Textfeld ziehen oder einfügen (Strg+V), oder Knopf «Bilder» (Bildsymbol) neben der Formatierungsleiste. Der Name der Datei bleibt; ein belegter Name bekommt eine Nummer (`karte-2.png`).
- «Bilder»: Liste, Einfügen am Cursor, Löschen, «Unbenutzte suchen» und löschen. Unbenutzt heisst: keine Notiz (auch Notizen von NPCs, Quests ...) und kein Eintrag im Papierkorb bindet das Bild ein.
- Backend: Tabelle `note_image` (V76), `/api/note-images` (GET, POST, `GET /content?name=`, `DELETE /{id}`, `GET/DELETE /unused`). Die Sicherung nimmt die Bilder im Teil «Notizen» mit.
- Dateien: `core/ui/markdown/noteImageStore.js`, `NoteImage.jsx`, `NoteImageManager.jsx`, `remarkWikiLinks.js`.

## Schrift im Text

- Syntax: `{Text}(font=fraktur; size=1.5; color=#8b0000)`. Jeder Teil ist freiwillig. size: Zahl = Faktor der Textgrösse, oder mit px, em, rem, %. color: Hex-Farbe oder CSS-Farbname.
- Schriften: klar, buch, antiqua, fraktur, kalligrafie, handschrift, papyrus, schreibmaschine (`core/ui/markdown/markdownFonts.js`). Es sind Systemschriften mit Ersatzschriften; fehlt die erste Schrift auf dem Rechner, erscheint die nächste.
- Knopf «T» neben der Formatierungsleiste: Dialog mit Vorschau jeder Schrift, Grösse und Farbe; er umschliesst den markierten Text.
- Grenze: Der Text in den geschweiften Klammern ist reiner Text; Fett, Links und Bilder darin wirken nicht. Ungültige Werte bleiben als Text stehen.

