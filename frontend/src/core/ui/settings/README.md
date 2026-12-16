# Einstellungen und Theme (kein eigener Pfad, Zahnrad in der Navbar)

## Zweck

Das Einstellungsmenü passt das Aussehen der App an. Der Spielleiter ändert Schrift, Farben und Hintergrundbild und sieht jede Änderung sofort. Er speichert eigene Themes in der Datenbank oder als JSON-Datei. Das Menü enthält die Einträge "Themes" und "Tutorial wiederholen". Weitere Einträge gibt die comproot über `extraPanels` mit.

## User Stories

| ID | User Story | Status |
|---|---|---|
| THEME-1 | Als Spielleiter möchte ich Farben, Schrift und Hintergrund ändern und die Wirkung sofort sehen, damit ich die App an meine Kampagne anpasse. | umgesetzt |
| THEME-2 | Als Spielleiter möchte ich eine Vorlage (Standard, Hell, Pergament, Nacht, Wald, Glut, Meer, Hoher Kontrast) wählen, damit ich schnell ein stimmiges Aussehen erhalte. | umgesetzt |
| THEME-3 | Als Spielleiter möchte ich ein eigenes Hintergrundbild hochladen oder per Pfad/URL angeben, damit die App zu meiner Welt passt. | umgesetzt |
| THEME-4 | Als Spielleiter möchte ich eigene Themes unter einem Namen in der Datenbank speichern und löschen, damit ich sie später wieder wähle. | umgesetzt |
| THEME-5 | Als Spielleiter möchte ich ein Theme als JSON exportieren und importieren, damit ich es weitergebe. | umgesetzt |
| THEME-6 | Als Spielleiter möchte ich das aktive Theme auf jedem Gerät automatisch erhalten, damit ich es nicht pro Browser einstelle. | teilweise |
| THEME-7 | Als Spielleiter möchte ich weitere Einstellungen im selben Menü finden, damit alle Einstellungen an einem Ort sind. | umgesetzt (Dialog «Alle Einstellungen» mit Reitern) |
| TOUR-1 | Als Spielleiter möchte ich die Tour aus dem Intro später wiederholen, damit ich nach schnellem Durchklicken nachlesen kann, was jede Seite macht. | umgesetzt |

## Bedienung

Navbar
- Das Zahnrad öffnet ein Dropdown. Ein Klick ausserhalb schliesst es.
- Der Eintrag "Themes" öffnet die Seitenleiste "Theme". Das Symbol ✕ schliesst sie.

Vorlage
- Auswahl mit zwei Gruppen: "Standard" (fest im Code) und "Eigene" (aus der Datenbank).
- "Speichern …" fragt nach einem Namen. Ein vorhandener Name ersetzt das Theme.
- "Löschen" erscheint nur bei einem gewählten eigenen Theme und fragt nach einer Bestätigung.

Einstellungen
- Aufklappbare Gruppen: Schrift, Seite und Hintergrund, Farben für Aktionen, Kacheln (Grid), Knöpfe, Fenster und Eingabefelder, Tabellen, Notizen (Pergament). Die erste Gruppe ist offen.
- Feldtypen: Farbwähler, Schieberegler mit Wert, Auswahlliste, Bild (Datei max. 3 MB oder Pfad/URL, "Bild entfernen").
- Zu manchen Feldern zeigt die Leiste einen Hilfetext.

Aktionen unten
- "Zurücksetzen" setzt das Standard-Theme.
- "Exportieren" lädt `theme.json` herunter. "Importieren" liest eine JSON-Datei; unbekannte Schlüssel ignoriert die App.
- Ist der Browser-Speicher voll, gilt das Hintergrundbild nur bis zum Neuladen. Die Leiste zeigt dazu eine Warnung.

Tastenkürzel: keine.

## Aufbau im Frontend

Pfade relativ zu `frontend/src/core`.

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/settings/SettingsMenu.jsx` | ui | Zahnrad, Dropdown und Liste der Panels (`PANELS`) |
| `ui/theme/ThemeSettingsPanel.jsx` | ui | Seitenleiste mit Vorlagen, Feldern, Export und Import |
| `ui/theme/ThemeProvider.jsx` | ui | Hält das Theme, wendet es an und speichert es im Browser; liegt um die ganze App, auch um die Login-Seite |
| `ui/theme/themeContext.js` | ui | `useTheme()` |
| `ui/theme/themeTokens.js` | ui | Einstellbare Tokens mit Typ, Standardwert, Gruppe, Hilfetext; Vorlagen |
| `ui/theme/themeStore.js` | ui | Setzt die CSS-Variablen `--rq-*` auf `<html>`, `localStorage` (Schlüssel `rq.theme.v1`), Export und Import |
| `ui/theme/useSavedThemes.js` | ui | Laden, Speichern, Löschen der eigenen Themes |
| `ui/theme/theme.css` | ui | Standardwerte aller Design-Tokens |
| `framework/theme/themeGateway.js` | framework | HTTP-Aufrufe an `/api/themes` |

Hinweis: Der Ordner `core/ui/theme` enthält neben Darstellung auch Logik (`themeStore.js`, `useSavedThemes.js`). Eine Trennung in usecase und ui gibt es hier nicht.

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/themes` | Eigene Themes `[{ id, name, values }]`, nach Name sortiert |
| POST | `/api/themes` | Speichern `{ name, values }`; gleicher Name (ohne Gross-/Kleinschreibung) ersetzt |
| DELETE | `/api/themes/{id}` | Eigenes Theme löschen |

- Backend-Slice: `slices/theme` (`UserThemeController`, `UserThemeInteractor`, `JpaUserThemeGateway`, `JacksonThemeValuesCodec`, `ThemeConfig`).
- `UserThemeInteractor` prüft: Name 1 bis 60 Zeichen, Schlüssel nur `a-z`, Ziffern und `-`, Werte ohne `<`, JSON max. 5 MB.
- Die Trennung nach Benutzer erfolgt über `@TenantId` (`owner_id`) und `core/framework/persistence/OwnerTenantResolver`. Bei ausgeschaltetem Login gehören die Themes dem Default-User.
- Siehe [API.md](../../../../../docs/API.md) und [ARCHITEKTUR.md](../../../../../ARCHITEKTUR.md), Abschnitt "Theme".

## Daten

- Migration `V13__user_themes.sql`: Tabelle `user_theme` (Name je Besitzer eindeutig, Werte als JSON in `MEDIUMTEXT` wegen Hintergrundbild als Data-URL).
- Im Browser: `localStorage`-Schlüssel `rq.theme.v1` mit den Abweichungen vom Standard-Theme.
- Siehe [DATENBANK.md](../../../../../docs/DATENBANK.md).

## Tests

- `backend/src/test/.../slices/theme/usecase/UserThemeInteractorTest.java`: neues Theme speichern, gleichen Namen ersetzen, ungültige Eingaben ablehnen.
- Für Controller, Codec und das Frontend gibt es keine Tests. Die Migrationstest-Skripte enthalten keine Theme-Daten.

## Offene Punkte

- Das aktive Theme liegt nur im Browser. Die Datenbank speichert nur benannte Themes; ein anderes Gerät startet mit dem Standard-Theme. Der Kommentar in `ThemeProvider.jsx` nennt die Speicherung pro Benutzer als spätere Erweiterung.
- Ohne Backend oder ohne gültigen Login bleibt die Liste "Eigene" leer. Die App zeigt dazu keine Meldung.
- Ein Hintergrundbild als Data-URL kann den Browser-Speicher (etwa 5 MB) füllen. Die Datei ist deshalb auf 3 MB begrenzt.
- "Speichern …" und "Löschen" nutzen `window.prompt` und `window.confirm` statt eines eigenen Dialogs.
- Das Menü hat nur einen Eintrag. Weitere Einstellungen brauchen einen Eintrag in `PANELS`.
- Ein Fehler beim Laden eines eigenen Themes in der Auswahl ist nicht sichtbar; ungültige Werte filtert `fromSavedValues` still heraus.

## Dialog «Alle Einstellungen»

- Erster Eintrag im Dropdown. Ein Reiter pro Panel mit `tab: true`: Texte, Sicherung, Quellbücher, Positionen, Android-Apps.
- Themes bleiben eine Seitenleiste (die Seite dahinter zeigt jede Änderung sofort). Aktionen (Startseite anordnen, Tutorial) bleiben im Dropdown.
- Ein Panel nutzt `SettingsFrame` statt `Modal`: allein ein eigenes Modal, im Reiter nur der Inhalt (`SettingsEmbedContext`).
- Reiter «Texte» (`core/ui/markdown/MarkdownSettingsPanel.jsx`): Pergament und Maserung, Altschrift mit je einem Schalter für Überschriften (Fraktur), Initiale, Fliesstext (Buchschrift) und «Nur im Pergament». Vorschau im Reiter. Speicher im Browser (`rq.markdown.parchment`); eine Änderung wirkt sofort in offenen Notizen.
- Die Schriften sind Systemschriften mit Ersatzschriften (siehe `markdownFonts.js`).

