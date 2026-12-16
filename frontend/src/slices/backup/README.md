# Sicherung (Export und Import)

Verwandte Dokumente: [API](../../../../docs/API.md) (Abschnitt "Sicherung"), [Architektur](../../../../ARCHITEKTUR.md) (Abschnitt "Sicherung").

## Zweck

Der Benutzer lädt alle eigenen Daten als ZIP herunter und liest sie bei Bedarf in ein neues Konto ein. Das dient als Backup und für den Umzug auf einen anderen Server.

## User Stories

| ID | User Story | Status |
|---|---|---|
| BACKUP-1 | Als Spielleiter möchte ich alle meine Daten als eine Datei herunterladen, damit ich ein Backup habe. | umgesetzt |
| BACKUP-2 | Als Spielleiter möchte ich meine Notizen in der Sicherung ohne die Anwendung lesen können, damit sie auch ohne Server nützlich bleiben. | umgesetzt |
| BACKUP-3 | Als Spielleiter möchte ich eine Sicherung in ein neues Konto einlesen, damit ich nach einem Verlust oder Umzug weiterarbeiten kann. | umgesetzt |
| BACKUP-4 | Als Betreiber möchte ich, dass ein neues Konto die Daten eines Template-Kontos erhält, damit neue Spielleiter mit Beispielwelten starten. | umgesetzt |

## Bedienung (Zahnrad, Eintrag "Sicherung")

- "Sicherung herunterladen": ZIP `realmquill-sicherung-<Datum>.zip`.
- "Sicherung wählen …": Datei wählen, dann zeigt die Vorschau (`POST /api/backup/preview`) die Teile der Datei mit Anzahl Einträgen (`BackupPart`: Weltnotizen, Welten, NPCs, Shops, Quests, Spieler, Map Maker, Einstellungen). Alle Teile sind gewählt; der Benutzer wählt ab. Die Vorschau nennt verwendete, aber nicht gewählte Teile (deren Verweise bleiben leer), die vorhandenen Welten und Welten mit gleichem Namen.
- "Gewählte Teile importieren": Die Daten kommen zu den vorhandenen dazu (Zusammenführen); die frühere Sperre "nur ohne Welten" gibt es nicht mehr. Tabellen mit Abgleichsspalten (Notizen gleichen Titels im gleichen Ordner, Kategorien, Ebenen, Einstellungen) überschreibt der Import. Danach lädt die Seite die Welten neu.
- Die Meldung zeigt die Zahl der Einträge und Bilder. Fehlte ein Pflichtverweis oder ein Bild, nennt sie die übersprungenen Einträge.

## Inhalt

- Alle Tabellen mit Benutzerdaten: Notizen (mit Ordnern und Links), Welten, Orte, Fraktionen, Clans, NPCs, Shops, Quests, Begegnungen, Karten (Marker, Gebiete, Bilder), Map Maker (eigene Stempel mit Dateien, Karten mit Vorschau, Verknüpfungen der veröffentlichten Stempel, Siedlungsregeln, Tagesablauf), Spielercharaktere, Partys, Inventar, Ruf mit Verlauf, Spiel-Log, Grafik-Positionen, Raster-Anordnung, eigene Themes, Filtergruppen.
- Nicht enthalten: Chat-Sitzungen (live, mit Codes anderer Personen), der Papierkorb der Notizen und die Ebenenbilder live geschalteter Karten (`drawn_map_render_layer`, gross). Nach einem Import zeigt die Ortskarte das Bild erst, wenn der Benutzer die Karte einmal im Editor öffnet; der Editor rendert die Ebenen dann neu.
- Map Maker: Stempel-IDs im Kartendokument und Fraktions-IDs in den Bedingungen der Siedlungsregeln folgen den neuen IDs (`MapDocumentKeys`, `RuleConditionKeys`). Systemstempel behalten ihre ID wie andere gemeinsame Listen. Ein eigener Stempel bekommt einen neuen `logical_key`. Die Dateien prüft der Import wie ein Upload (PNG, WebP, SVG; SVG wird bereinigt, `MapBackupFiles`); eine abgelehnte Datei überspringt die Revision.
- Format: Version 2 seit den Map-Maker-Tabellen. Sicherungen der Version 1 lassen sich weiter einlesen; ein älterer Server lehnt Version 2 ab.
- Gemeinsame Listen (Namen, Rassen, Klassen, Items, Monster, Shop-Typen, Rollen) sind nicht Teil der Sicherung. Die Verweise darauf behalten ihren Wert. Auf einem anderen Server müssen diese Listen gleich sein.
- Startdaten eines neuen Kontos (Kategorie, Ordner und Notizen gleichen Namens, Raster, Themes) werden überschrieben, nicht verdoppelt. Startnotizen mit anderem Namen bleiben zusätzlich bestehen.

## Template-Konto

- Property `app.registration.template-user` (Umgebungsvariable `TEMPLATE_USER`). Leer = aus.
- `TemplateAccountCopy` exportiert das Template-Konto und importiert es in das neue Konto. Kein Ergebnis, wenn kein Template konfiguriert ist, das Template fehlt oder das Template das neue Konto selbst ist.
- `TemplateAccountInitializer` (ein `NewUserInitializer`) startet die Kopie erst nach dem Commit der Registrierung, in einer eigenen Transaktion. Grund: Eine gescheiterte Kopie darf die Registrierung nicht rückgängig machen.
- Die Startnotizen des neuen Kontos entstehen vorher. Gleichnamige Startdaten überschreibt der Import, sie entstehen nicht doppelt (siehe "Inhalt").
- Betrieb: [deploy/README.md](../../../../deploy/README.md), Abschnitt "Template-Konto".

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `framework/api/backupGateway.js` | Framework | `/api/backup/export`, `/api/backup/preview`, `/api/backup/import` (Parameter `parts`) |
| `ui/BackupImportPreview.jsx` | UI | Teile mit Haken, Hinweise, Import-Knopf |
| `usecase/backupResult.js` | Use Case | Dateiname, Text der Import-Meldung, fehlende verwendete Teile, Hinweise der Vorschau (rein) |
| `usecase/useBackup.js` | Use Case | Export und Import mit Status |
| `ui/BackupPanel.jsx`, `ui/BackupPanel.css` | UI | Dialog im Einstellungsmenü |

Der Eintrag steht in `comproot/App.jsx` (`SETTINGS_PANELS`).

## Backend

Slice `backup`: `BackupTables` (Tabellenbeschreibung), `BackupSchemaCheck`, `BackupExportInteractor`, `BackupImportInteractor`, `NotesMarkdown`, `JdbcBackupStore`, `ZipBackupCodec`, `BackupController`, `TemplateAccountCopy`, `TemplateAccountInitializer`, Port `BackupFiles` (Adapter `MapBackupFiles`), JSON-Umschlüsseler `MapDocumentKeys` und `RuleConditionKeys` (`BackupTable.json`), neue Werte beim Import (`BackupTable.fresh`), Dateispalten (`BackupTable.files`). Tests: `BackupImportInteractorTest`, `BackupExportInteractorTest`, `BackupMapTablesTest`, `BackupSchemaTest`, `BackupTablesTest`, `MapBackupFilesTest`, `NotesMarkdownTest`, `ZipBackupCodecTest`, `TemplateAccountCopyTest`.

## Offene Punkte

- Links in Notiztexten mit Ids (z. B. `/npc/5`) zeigen nach einem Import auf alte Ids. Wiki-Links mit Titel (`[[Titel]]`) funktionieren weiter.
- Liegen die Bilder im Dateispeicher und scheitert der Import, bleiben die schon kopierten Bilddateien ungenutzt liegen.
- Upload-Grenze: `UPLOAD_MAX_FILE_SIZE` (Standard 100 MB) und nginx (`client_max_body_size` 10M). Grössere Sicherungen mit vielen Bildern brauchen auf dem Server einen höheren Wert in nginx.
- Ausgeblendete Monster und Items (`hidden_catalog_entry`): Die Sicherung enthält die Liste; `entry_id` verweist auf den gemeinsamen Katalog und bleibt gleich.
- Eigene Quellbücher (`own_source_book`): Die Sicherung enthält nur die Liste, ohne PDF-Dateien und ohne `file_key`. Nach einem Import zeigt „Quellbücher“ die Bücher mit „Datei fehlt“; der Benutzer lädt sie neu hoch. Ohne `file_key` kann ein importiertes Buch nie auf die Datei eines anderen Kontos zeigen.
