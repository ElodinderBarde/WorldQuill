# Standard-Themes

## Quelle
- Die Standard-Themes liegen in `backend/src/main/resources/themes/`.
- `index.json` legt Name, Datei und Reihenfolge fest: `[{ "name": "...", "file": "....json" }]`.
- Jede Theme-Datei ist ein Export aus dem Theme-Dialog ("Exportieren"): JSON-Objekt Token -> CSS-Wert.
  Fehlende Tokens kommen aus `DEFAULT_THEME` im Frontend.
- Neues Theme: Datei ablegen, Zeile in `index.json` eintragen, Backend neu starten.

## Seeder (bei jedem Start)
`StandardThemeSeeder.synchronize()` gleicht die Tabelle `standard_theme` mit den Dateien ab:
- Neue Datei: neues Theme. Geaenderte Datei (anderer SHA-256-Hash): Theme wird aktualisiert.
- Datei nicht mehr in `index.json`: Theme und gespeichertes Bild werden geloescht.
- Ein Benutzer behaelt sein gewaehltes Theme: der Browser speichert die Werte, nicht den Namen des Themes.

## Hintergrundbilder
- Ist `page-bg-image` ein `https`-Link, laedt der Seeder das Bild einmal herunter und speichert es als BLOB
  (`DatabaseImageStorage`, Tabelle `image_blob`). Der Download laeuft nach dem Start in einem eigenen Thread.
- Grenzen: 10 s Verbindung und Antwort, `THEME_IMAGE_MAX_SIZE` (Standard 15MB), nur PNG, JPEG, WebP (Magic Bytes).
- Fehlschlag: Warnung im Log, das Theme nutzt weiter den Link; beim naechsten Start neuer Versuch.
- Geaenderter Link: die alte Kopie wird geloescht, die neue geladen. Andere Aenderungen behalten die Kopie.
- `THEME_IMAGE_DOWNLOAD=false`: kein Download (z. B. Server ohne Internet), nur Links.
- Die Bilder sind oeffentlich (`/api/themes/standard/**`): die Login-Seite braucht sie, und CSS `url(...)` sendet kein Token.

## Warum BLOB und nicht der Bilder-Ordner
Theme-Bilder sind wenige, gemeinsame Bilder. Sie kommen mit jedem Deploy und brauchen kein eigenes Volume.
Portraits, Galerie und Chat bleiben im Ordner (`FileSystemImageStorage`, `@Primary`), damit Dumps klein bleiben.

## Grenzen der Datenbank
Ein Bild geht in einem Paket an die Datenbank. `max_allowed_packet` muss groesser als `THEME_IMAGE_MAX_SIZE` sein
(MySQL 8: 64 MB Standard; MariaDB: 16 MB Standard). Wer die Grenze ueber 15 MB setzt, erhoeht auch diesen Wert.
