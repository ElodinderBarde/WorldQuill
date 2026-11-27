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
- Kern-UI: `NotesEditor`, `NotesModal`, `FilterPanel` (Feldkonfiguration), `EntityList`, `DetailPanel`, `Modal`, `SelectList`, `BoardLayout`, `BoardForm`, `GridItem`/`useGridStack`, `ImageWithZoom`, `Navbar`.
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


## Theme (zentrale Farben und Hintergrund)

- `frontend/src/core/ui/theme/theme.css`: alle Design-Tokens als CSS-Variablen `--rq-*`. Komponenten-CSS verwendet
  nur diese Variablen, nie feste Farben (feste Werte stehen nur in theme.css und themeTokens.js).
- `themeTokens.js`: einstellbare Tokens mit Typ, Standardwert und Gruppe sowie Vorlagen. Das Einstellungsfenster
  baut sich daraus auf; eine neue Einstellung = ein Eintrag hier + Standardwert in theme.css.
- `themeStore.js`: setzt die Variablen auf `<html>`, speichert Abweichungen im Browser (localStorage), Export/Import JSON.
- `ThemeProvider` / `useTheme`: in comproot um die ganze App (auch Login-Seite).
- Bedienung: Zahnrad in der Navbar -> "Themes" -> Seitenleiste, Aenderungen wirken sofort.
- Globale Element-Styles nur in `core/ui/styles/index.css`, die Gridstack-Regel nur in `core/ui/styles/main.css`;
  shadcn-Variablen sind auf die rq-Tokens abgebildet.
