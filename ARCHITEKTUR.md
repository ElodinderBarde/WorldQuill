# Architektur DnD-Tool (Zielstruktur nach Refactoring)

Vorlage: `C:\ClaudeRepo\demo\CleanArchitectureTemplate` (Zusammenfassung: `C:\ClaudeRepo\demo\DEMO_SUMMARY.md`).
Die Vorlage hat zwei Teile: einen gemeinsamen Kern (`CleanProjectFolder`) und je Feature einen Slice (`IndividualSlices/<Slice>`).
Jeder Teil hat die Schichten Entity, UseCase, Adapter, Framework und Comproot.
Dieses Projekt uebernimmt die Struktur sinngemaess fuer Java/Spring (Backend) und React (Frontend).

## Trennung Frontend und Backend

- `backend/` ist eine eigenstaendige Spring-Boot-Anwendung. Sie liefert nur die REST-API unter `/api/...`.
- `frontend/` ist eine eigenstaendige Vite/React-Anwendung. Sie spricht das Backend nur ueber HTTP an.
- Die einzige Kopplung ist der HTTP-Vertrag (Pfade und JSON). Konvention und Pfadliste: `docs/API.md`. Backend und Frontend aendern den Vertrag nur gemeinsam.
- Im Frontend ruft nur `core/framework/http/apiClient.js` `fetch` auf. Die Basis-URL kommt aus `VITE_API_BASE_URL`.
- Im Backend steht die erlaubte Frontend-Adresse (CORS) nur in der Konfiguration, nicht in den Controllern.

## Abhaengigkeitsregel

Framework -> Adapter -> UseCase -> Entity. Eine innere Schicht kennt keine aeussere Schicht.
Comproot verdrahtet alles (Backend: Spring-Konfiguration; Frontend: Routen und Seitenaufbau).

## Backend: `backend/src/main/java/ch/Elodin/RealmQuill/`

```
DnDToolApplication.java
core/                         gemeinsamer Kern (= CleanProjectFolder)
  entity/                     gemeinsame Basistypen
  usecase/                    generische Use Cases (z. B. Nachschlagetabellen), gemeinsame Exceptions
  adapter/web/                generische REST-Controller, GlobalExceptionHandler
  adapter/persistence/        generische Gateway-Implementierung ueber Spring Data
  framework/config/           CORS, Security, Swagger, Web, DataInitializer
  framework/security/         JWT und Benutzerauflösung
slices/<feature>/             je Fachbereich (= IndividualSlices)
  entity/                     Fachobjekte, Enums, reine Fachregeln
  usecase/                    Interactors (frueher Services), Gateway-Schnittstellen, model/request, model/response
  adapter/web/                REST-Controller: rufen nur Interactors auf
  adapter/persistence/        Gateway-Implementierungen (kapseln Spring-Data-Repositories)
  adapter/mapper/             Mapper Entity <-> DTO
  framework/persistence/      Spring-Data-Repository-Schnittstellen
```

Regeln:
- Ein Controller injiziert kein Spring-Data-Repository. Er ruft einen Interactor auf.
- Ein Interactor haengt von einer Gateway-Schnittstelle ab, nicht von einem Spring-Data-Repository.
- Nachschlagetabellen (z. B. Haarfarbe, Ruestung) verwenden die generischen Kernkomponenten. Je Tabelle bleibt nur ein kurzer Controller und ein Repository.
- Kompromiss: Die JPA-Annotationen bleiben an den Klassen in `entity/`. Eine vollstaendige Trennung (eigenes Persistenzmodell wie `RepositoryModel` in der Vorlage) verdoppelt etwa 100 Klassen. Sie ist ein moeglicher naechster Schritt.

Umgesetzte Ergaenzungen:
- Slices: auth, clan, family, item, monster, notes, npc, quest, reputation, shop, world.
- Kern: `EntityGateway`/`JpaEntityGateway` (CRUD-Port mit `modify`), `EntityGatewayCatalog` (Repository je Entity-Klasse), `LookupInteractor`/`LookupController` (Nachschlagetabellen), `RandomSelector`, `NotFoundException` (404), `TokenIssuer`, `CorsProperties` (`app.cors.allowed-origins`).
- `auth/framework/security`: UserDetailsService und aktueller Benutzer. `npc/entity/attribute`: Nachschlage-Entities.
- Presenter-Muster: Bei `@Transactional`-Methoden uebergibt der Controller eine Funktion, die das DTO innerhalb der Transaktion baut (Output-Port).
- Ports gegen Zyklen zwischen Slices: `NewUserInitializer` (auth -> notes), `CampaignStructureInitializer` (world -> notes).
- Offene Kompromisse: `@Service`/`@Transactional` in der UseCase-Schicht; Interactors geben Entities zurueck.

## Frontend: `frontend/src/`

```
main.jsx
comproot/                     App, Router, Sammlung der Slice-Routen
core/                         gemeinsamer Kern (= CleanProjectFolder)
  framework/http/apiClient.js einziger HTTP-Zugang
  adapter/hooks/              generische Hooks (Laden, Filtern, Auswahl)
  usecase/                    generische reine Funktionen (Filtern, Sortieren)
  ui/                         wiederverwendbare Komponenten (Modal, Notizeditor, Filter, Liste, Board-Layout, shadcn-Basis)
slices/<feature>/             je Fachbereich (= IndividualSlices)
  framework/api/              Gateway: HTTP-Aufrufe des Features ueber apiClient
  usecase/                    Hooks mit Zustand und Logik, ohne JSX und ohne fetch
  adapter/                    Converter: API-Antwort -> ViewModel (reine Funktionen)
  ui/                         Komponenten und Seiten des Features
  comproot/routes.jsx         Routen des Features
```

Regeln:
- Kein `fetch` und kein `axios` ausserhalb von `core/framework/http` und `slices/*/framework/api`.
- Keine fest codierten URLs ausserhalb von `apiClient.js`.
- Gleichartige UI-Teile (Notizen-Modal, Filter, Listen) nutzen eine gemeinsame Komponente aus `core/ui`.
- Das Aussehen ist nicht Teil dieses Refactorings. Die UI wird spaeter nach Vorlage angepasst.

Umgesetzte Ergaenzungen:
- Slices: home, shop, item, npc, generator, clan, monster, quest, notes, auth, world, players, error.
- Kern-Hooks: `useResource`, `useFilter`, `useSelection`, `useNotesDraft`, `useUnsavedChangesWarning`.
- Kern-UI: `NotesEditor`, `NotesModal`, `FilterPanel` (Feldkonfiguration), `EntityList`, `DetailPanel`, `Modal`, `SelectList`, `BoardLayout`, `BoardForm`, `GridItem`/`useGridStack` (unter 700 px eine Spalte, `singleColumnOnNarrowScreens(columns)`; `columnMax` ist Pflicht, sonst nutzt GridStack 12 Spalten), `ImageWithZoom`, `Navbar` (unter 700 px hinter „☰ Menü“ eingeklappt, klappt bei jedem Seitenwechsel wieder zu), `PanelTabsMenu` (unter 700 px in der Navigationsleiste: „Panels ▾“ zeigt nur das gewählte Panel der Seite in voller Höhe, wie ein Reiter; Name aus `GridItem title`, sonst aus der ersten Überschrift; `panelTabs.js`).
- `apiClient` wirft `ApiError`; die Auth-Slice registriert die Token-Quelle ueber `configureApiAuth`.
- Basis-URL: `.env.example`. Leerer Wert = Aufrufe ueber den Vite-Proxy.

## Ergaenzungen (Schritte 3 bis 6)

- Backend-Kern: `PageQuery`/`PageResult` (Paging), `NoteOwner` + `EntityNoteWriter` + `EntityNoteUpdater`
  (Notizen von Entitaeten, implementiert vom Notes-Slice), erweiterter `GlobalExceptionHandler`.
- Datenbank: Flyway (`db/migration`), siehe `docs/DATENBANK.md`.
- World-Slice: Lesemodell `WorldTreeGateway` (JPQL-Projektionen), `WorldTreeInteractor` (Baum, reine Logik),
  `WorldNoteInteractor` (Notiz einer beliebigen Entitaet). Notes-Slice: `NoteSearchInteractor` (Suche, Rueckverweise).
- Frontend-Kern: `usePagedResource`, `useDebouncedValue`, `usePersistedState`, `LoadMoreTrigger`,
  `TreeView` (generischer Baum), `MarkdownEditor` (mit Wiki-Links `[[Titel]]`).

## NPC-Generator und Stammbaum

- Backend-Slice `generator`: `NpcGeneratorController` (Vorschau, Familie, Speichern, Portraet),
  `GeneratedNpcSaveInteractor` (eine Transaktion fuer NPC, Verwandte, beide Beziehungsrichtungen).
- `npc/usecase/NpcGeneratorInteractor`: erzeugt ohne zu speichern; feste Werte aus einem `NpcWriteDTO` bleiben.
  `LookupCandidates` laedt jede Tabelle einmal je Aufruf und verwaltet die vergebenen Namenspaare.
  `AbilityScoreRoller` (4W6, die drei hoechsten). `NpcDraftMapper`: Entity -> `NpcWriteDTO` (Entwurf mit Ids).
- `family/usecase/RelativeAgeRule`: Altersbereich je Rolle (eine Generation = Erwachsenenalter des Volks, `RaceAges`).
  `FamilyTreeInteractor.previewFamily` (ohne Speichern) und `link` (beide Richtungen).
- Bilder: Port `core/usecase/image/ImageStorage`, Adapter `core/framework/image/FileSystemImageStorage`
  (`app.images.directory`, `IMAGE_DIRECTORY`; Schluessel = Zufallsname, kein Pfad aus Benutzereingaben).
  Noch nicht verdrahtet: dafuer fehlen ein Besitzer auf `npc_picture` und ein Bild-Endpunkt.
- KI-Port: `generator/usecase/portrait/PortraitGenerator` (Prompt -> Bild), `PortraitPromptBuilder` (nur sichtbare
  Merkmale plus `race.promt`, keine Namen), `PortraitInteractor`. Standard-Adapter `DisabledPortraitGenerator`
  (`app.portrait.provider=none`). Ein echter Anbieter ist eine neue Klasse in `generator/framework/ai` mit eigenem
  Wert von `PORTRAIT_PROVIDER`.
- Frontend `slices/generator`: `generatorForm.js` (Formularregeln, rein), `familyTreeLayout.js` (Stammbaum-Layout,
  rein: Generationen als Zeilen, Kanten union/descent/indirect), `FamilyTreeDiagram.jsx` (SVG, Export als SVG),
  `useNpcGenerator.js` (Zustand). Freitext in Vorlagenfeldern wird erst beim Speichern als Vorlage angelegt.
- Tests: `backend/database/migration-test/run-generator-test.sh` (nach `run-migration-test.sh`).

## Spieler (Import von Charakterboegen)

- Backend-Slice `player`: Entities `PlayerCharacter`, `PlayerCharacterAction` (Mandant ueber `owner_id`), V8.
- Ports `CharacterSheetPdfReader` (Adapter PDFBox: liest die Widget-Felder, auch ohne AcroForm) und
  `DndBeyondCharacterSource` (HTTP auf den Charakterdienst; Adresse nur aus der Id von `DndBeyondLink`).
- Reine Parser in `adapter/sheet`: `PdfSheetFieldParser` (Feldnamen des D&D-Beyond-Bogens),
  `DndBeyondJsonParser` (berechnet Werte, LP, RK, Initiative, passive Wahrnehmung, Angriffe aus dem JSON).
- `LookupNameResolver` + `CharacterNameAliases`: Namen auf Nachschlagetabellen abbilden oder diese erweitern.
- Lange englische Texte (Merkmale, Zauber, Persoenlichkeit) werden nicht gespeichert, nur Namen und Zahlen.
- Frontend `slices/players`: Spielerseite (Import, Karten mit LP-Steuerung), Detailseite nach NPC-Vorlage
  (verwendet `NpcStatsGrid`), `PartyOverview` fuer die Startseite. Reine Regeln in `hitPoints.js`.
- Tests: `backend/database/migration-test/run-player-test.sh <pdf> [link]`.

## Rufsystem

- Domaene (`reputation/entity`): `Reputation.applyChange` (Grenzen -100..100), `ReputationTier`, `ClanRelation`
  (Anteil der Ausbreitung), `ReputationSpread` (ein Schritt, beide Richtungen, staerkere Beziehung gewinnt).
- `ReputationInteractor`: Vorschau ohne Speichern und Anwenden mit Verlauf (`ReputationEvent`, Folgeaenderungen
  zeigen auf ihre Ursache). `ClanRelationInteractor`: eine Beziehung je Clan-Paar.
- Frontend `slices/reputation`: Matrix (Clans x Gruppe/Spieler), Aenderung mit Vorschau vom Backend, Verlauf,
  Beziehungs-Editor. Reine Logik in `reputationMatrix.js`.

## Welt-Ansicht und Markdown-Editor

- Kern `core/ui/markdown`: `MarkdownEditor` (Leiste ausblendbar, Tastenkuerzel, Kontextmenue, Titelvorschlaege
  nach `[[`, Strg+S), `MarkdownView` (GFM, Hinweisboxen `> [!typ]`, Wiki-Links in jedem Text), `Parchment`
  (Leseansicht als Pergamentrolle, Farben im Theme). Reine Logik: `markdownCommands.js` (Textbefehle auf
  `{ text, start, end }`), `markdownActions.js` (eine Liste fuer Leiste, Menue und Kuerzel), `remarkWikiLinks.js`,
  `remarkCallouts.js`. Aenderungen laufen ueber den Editierbefehl des Browsers, damit Strg+Z funktioniert.
- Kern `core/ui/menu/ContextMenu`: Kontextmenue fuer Editor und Baum. `core/ui/tree/TreeView`: Mehrfachauswahl,
  Kontextmenue, Drag and Drop und kontrollierte offene Zeilen (alles optional).
- Slice `world`: Baum aus Kampagne und eigenen Notizen (`toFolderViewModel`), Menue als reine Funktion
  (`worldTreeMenu.js`), Hooks `useTreeSelection` (Strg+Klick), `useOwnNotes` (anlegen, umbenennen im Baum,
  verschieben, Papierkorb), `useNotesTrash`, `useWorldEntries` (Eintraege anlegen, Zufalls-NPC ueber den
  Generator, verschieben). Auswahlkette "Notiz hinzufuegen" als reine Funktion `noteTargetCascade.js`.
- Backend `WorldEntryInteractor` (anlegen nur mit Namen, verschieben) mit den Regeln in `WorldMoveRule`.
- Steckbrief: `EntitySummaryInteractor` liefert je Typ eine Feldliste (`SummaryField`: Text, Zahl, Auswahl, lesen);
  das Frontend (`EntitySummary`) stellt jede Liste gleich dar und speichert jede Aenderung sofort.
  Eigene Notizen: Typ unten rechts = Kategorie des Benutzers (`NoteKindSelect`).
- Questreihen: `QuestLines` (Reihen aus `previous_quest_id`, kreisfest), `QuestLineInteractor` (neue Reihenfolge),
  Frontend `QuestLineDialog` (Drag and Drop) und Indexnotiz (`questLineIndex.js`).
- Backend: `NotesTrashInteractor` (Abbild als JSON ueber den Port `TrashPayloadCodec`, Wiederherstellen,
  Ablauf nach `app.notes.trash-retention`), `NotesTrashPurgeJob` (stuendlich).

## Theme (zentrale Farben und Hintergrund)

- Einstellungen in aufklappbaren Gruppen mit Hilfetexten (`themeTokens.js`: `hint`); eigene Themes in der
  Datenbank (Slice `theme`: `UserThemeInteractor`, `/api/themes`), Auswahl mit Gruppen "Standard" und "Eigene".

- `frontend/src/core/ui/theme/theme.css`: alle Design-Tokens als CSS-Variablen `--rq-*`. Komponenten-CSS verwendet
  nur diese Variablen, nie feste Farben (feste Werte stehen nur in theme.css und themeTokens.js).
- Standard-Themes kommen aus dem Backend (`useStandardThemes`, `/api/themes/standard`, Quelle
  `backend/src/main/resources/themes`); Details in `docs/THEMES.md`.
- `themeTokens.js`: einstellbare Tokens mit Typ, Standardwert und Gruppe. Das Einstellungsfenster
  baut sich daraus auf; eine neue Einstellung = ein Eintrag hier + Standardwert in theme.css.
- `themeStore.js`: setzt die Variablen auf `<html>`, speichert Abweichungen im Browser (localStorage), Export/Import JSON.
- `ThemeProvider` / `useTheme`: in comproot um die ganze App (auch Login-Seite).
- Bedienung: Zahnrad in der Navbar -> "Themes" -> Seitenleiste, Aenderungen wirken sofort.
- Globale Element-Styles nur in `core/ui/styles/index.css`, die Gridstack-Regel nur in `core/ui/styles/main.css`;
  shadcn-Variablen sind auf die rq-Tokens abgebildet.
- Abstaende auf jeder Seite gleich: `--rq-page-padding` (Rand um die Seite, `.app-page` in AppLayout) und
  `--rq-panel-gap` (Abstand zwischen Kacheln). main.css ueberschreibt damit die Inline-Variablen
  `--gs-item-margin-*` von GridStack. Seiten setzen kein eigenes Padding um das Raster.

## Ungespeicherte Aenderungen

- Register `core/usecase/unsaved/unsavedChanges.js`: jedes `<form>` gilt nach einer Eingabe als geaendert und nach
  `submit` oder `reset` als gespeichert. Ein Formular, das nicht mehr in der Seite ist, zaehlt nicht.
  Editoren ohne `<form>` (Notizen) melden sich mit `useUnsavedChangesWarning(isDirty)`.
- `UnsavedChangesGuard` (im AppLayout) fragt vor jedem Seitenwechsel (`useBlocker`) und beim Neuladen oder Schliessen
  des Tabs (`beforeunload`). `useBlocker` braucht den Data-Router: App.jsx nutzt `createBrowserRouter`.
- `Modal` fragt vor dem Schliessen ueber Hintergrund oder X, wenn ein Formular im Dialog geaendert ist.
  Ein eigener "Abbrechen"-Knopf verwirft ohne Frage.
- Felder, die nie zaehlen sollen (Suche, Filter in einem Formular): Attribut `data-unsaved-ignore` am Feld oder Bereich.
- Speichern ohne `submit` (Knopf mit `onClick`) wird nicht erkannt: neue Formulare speichern ueber `onSubmit`.


## Sicherung (Export und Import)

- Slice `backup`. Die Sicherung arbeitet tabellenweise über JDBC (`JdbcBackupStore`), nicht über die Entities.
  Grund: Sie soll alle Benutzerdaten umfassen, auch Tabellen ohne eigenes Gateway, und sie braucht neue Schlüssel beim Import.
- `framework/config/BackupTables` beschreibt jede Tabelle: Besitzerspalte (`owner_id`, `app_user_id`, `user_id`),
  Schlüssel, Verweise auf andere Tabellen der Sicherung (auch solche ohne deklarierten Fremdschlüssel) und Abgleich
  von Startdaten. **Eine neue Tabelle mit Benutzerdaten gehört in diese Liste.** `BackupSchemaCheck` meldet beim Start
  jede Tabelle mit `owner_id` und jeden Fremdschlüssel, den die Liste nicht abdeckt (Warnung im Log).
- Import (`BackupImportInteractor`): nur in ein Konto ohne Welten, in einer Transaktion. Jede Zeile erhält einen neuen
  Schlüssel; der Besitzer ist immer der angemeldete Benutzer. Pflichtverweise bestimmen die Reihenfolge, optionale
  Verweise auf spätere Zeilen werden am Ende nachgetragen. Spaltennamen aus der Datei gelten nur, wenn die Tabelle sie hat.
- Dateiformat (`ZipBackupCodec`): `manifest.json`, `data/<tabelle>.json`, `images/`, `notes/…md` (nur zum Lesen).
