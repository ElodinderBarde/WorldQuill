import datetime, os, re, sys
# Writes the arc42 code documentation of RealmQuill (Markdown, one folder per chapter) into a target folder,
# for example the Obsidian vault. The slice notes count the classes from the code; the other texts stand here.
# Run: python tools/docs/gen-code-docs.py "<target folder>"   then: python tools/docs/check-doc-links.py "<target folder>"
# Update the texts here when the architecture changes, then run the script again.
ROOT = sys.argv[1]
SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')).replace(os.sep, '/')
DATE = datetime.date.today().isoformat()

def front(title, tags):
    return f"---\ntitel: {title}\nprojekt: RealmQuill\nstand: {DATE}\ntags: [{', '.join(['realmquill', 'codedoku'] + tags)}]\n---\n\n"

def write(path, title, body, tags=()):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8', newline='\n') as f:
        f.write(front(title, list(tags)) + f"# {title}\n\n" + body.strip() + "\n")

# ---------------------------------------------------------------- chapters
C = {}
C['00'] = ('00 Übersicht RealmQuill.md', 'Übersicht RealmQuill', """
Diese Dokumentation beschreibt den Code von RealmQuill. Die Struktur folgt dem Standard **arc42** (Version 8). Jedes Kapitel ist ein Ordner. Jedes Unterkapitel ist eine Notiz im Ordner.

> [!info] Quelle
> Repository `C:/dev/dnd_tool-clean`. Stand: {date}. Die Dokumentation ergänzt die Dateien im Repository (`README.MD`, `ARCHITEKTUR.md`, `docs/*.md`, Slice-READMEs). Bei einem Widerspruch gilt der Code.

## Kapitel

| Nr. | Kapitel | Inhalt |
|---|---|---|
| 1 | [[Aufgabenstellung]] | Zweck, Funktionen, Qualitätsziele, Stakeholder |
| 2 | [[Technische Randbedingungen]] | Technik, Organisation, Konventionen |
| 3 | [[Fachlicher Kontext]] | Benutzer und Nachbarsysteme |
| 4 | [[Lösungsstrategie]] | Grundsätzliche Entscheidungen |
| 5 | [[Bausteinsicht Gesamtsystem]] | Backend, Frontend, Slices |
| 6 | [[Laufzeitsicht Übersicht]] | Wichtige Abläufe |
| 7 | [[Verteilung lokal]] | Lokaler Betrieb und Server |
| 8 | [[Querschnittliche Konzepte Übersicht]] | Mandanten, Sicherheit, Persistenz, UI-Konzepte |
| 9 | [[Architekturentscheidungen Übersicht]] | Entscheidungen im Format ADR |
| 10 | [[Qualitätsanforderungen]] | Qualitätsszenarien und Tests |
| 11 | [[Risiken und technische Schulden]] | Bekannte Schwächen |
| 12 | [[Glossar]] | Begriffe |

## Kennzahlen

| Grösse | Wert |
|---|---|
| Java-Dateien (Backend, `src/main`) | 1188 |
| Testklassen Backend | 133 (730 Tests) |
| JS/JSX-Dateien Frontend (ohne Tests) | 756 |
| Testdateien Frontend | 91 (435 Tests) |
| Flyway-Migrationen | 91 (V2 bis V92) |
| Backend-Slices | 33 |
| Frontend-Slices | 32 |
""".replace('{date}', DATE))

files = []
def add(path, title, body, tags=()):
    files.append((path, title, body, tags))

# 1 -------------------------------------------------------------------------
K1 = '01 Einführung und Ziele/'
add(K1 + 'Aufgabenstellung.md', 'Aufgabenstellung', """
## Zweck

RealmQuill ist ein Werkzeug im Browser für Spielleiter von Dungeons & Dragons 5e. Der Spielleiter verwaltet seine Kampagne: Welten, Ortschaften, Fraktionen, Clans, NPCs, Shops, Items, Monster, Quests, Spielercharaktere, Ruf und Notizen. Während der Sitzung unterstützt RealmQuill den Kampf, die Karte der Ortschaft, ein Spiel-Log und einen Chat mit den Spielern.

RealmQuill läuft als Online-Server mit mehreren Benutzern (`https://realmquill.com`). Jeder Benutzer sieht nur seine eigenen Daten. Kataloge (Items, Monster, NPC-Merkmale) sind gemeinsam.

## Herkunft

Das Projekt entstand aus dem PHP-Prototyp „DnD-WebUI“. Heute besteht es aus einem Spring-Boot-Backend und einem React-Frontend.

## Wichtige Funktionen

| Bereich | Funktion |
|---|---|
| Startseite | Modus Rollenspiel (Ortschaft, Karte, Shops, NPCs, Quests, Party) und Modus Kampf (Initiative, Trefferpunkte, Runden) |
| Welt | Baum der Kampagne und eigene Notizen, Markdown mit Wiki-Links `[[Titel]]`, Papierkorb |
| NPCs und Generator | Liste, Detailseite, zufällige NPCs mit Familie und Stammbaum |
| Shops und Items | Shops pro Ortschaft mit Warenbestand, Personal und Innenansicht; Item-Katalog |
| Map Maker | Karten zeichnen und erzeugen (Siedlungen, Innenräume), Veröffentlichung als Hintergrundauftrag |
| Spieler | Import von Charakterbögen (PDF, D&D Beyond) oder Bogen von Hand (jedes Regelwerk, freie Felder mit Formeln), Fähigkeiten mit Regeltext, Notizen, Partys, Geldbörse, Inventar |
| Ruf | Ruf bei Clans und Fraktionen mit Ausbreitung über Beziehungen |
| Chat | Spieler treten mit dem Handy über einen Code bei, ohne Konto |
| Betrieb | Admin-Seite, Feature-Flags, Sicherung als ZIP, Guide, Info-Seite mit Patchnotes |

Siehe auch: [[Qualitätsziele]], [[Stakeholder]].
""", ['arc42-1'])
add(K1 + 'Qualitätsziele.md', 'Qualitätsziele', """
Die Qualitätsziele sind nach Priorität geordnet.

| Prio | Ziel | Bedeutung | Massnahme |
|---|---|---|---|
| 1 | Datenschutz und Mandantentrennung | Ein Benutzer sieht nie die Daten eines anderen Benutzers. | Hibernate-Mandant, siehe [[Mandantentrennung]] |
| 2 | Wartbarkeit | Eine Änderung betrifft einen Slice und wenige Dateien. | Clean Architecture mit vertikalen Slices, siehe [[Lösungsstrategie]] |
| 3 | Testbarkeit | Fachregeln laufen ohne Datenbank und ohne Browser im Test. | Reine Funktionen und Interactors mit Gateway-Schnittstellen |
| 4 | Bedienbarkeit während der Sitzung | Der Spielleiter findet eine Information mit wenigen Klicks. | Raster-Layout pro Seite, Startseite mit allen Daten der Ortschaft |
| 5 | Datensicherheit | Kein Datenverlust bei Fehlern oder Updates. | Flyway, tägliche Sicherung, Export als ZIP, Papierkorb, Warnung bei ungespeicherten Änderungen |

Details: [[Qualitätsanforderungen]].
""", ['arc42-1'])
add(K1 + 'Stakeholder.md', 'Stakeholder', """
| Rolle | Erwartung |
|---|---|
| Spielleiter (Rolle `USER`) | Kampagne vorbereiten und Sitzung leiten. Daten bleiben privat. |
| Spieler (ohne Konto) | Chat auf dem Handy, private Nachrichten vom Spielleiter. |
| Tester (Rolle `TESTER`) | Neue Funktionen vor der Freigabe prüfen (Feature-Flags), alle Quellbücher sehen. |
| Betreiber (Rolle `ADMIN`) | Benutzer, Feature-Flags, gemeinsame Listen, Guide und Patchnotes pflegen. |
| Entwickler | Klare Struktur, Regeln für Schichten, Tests, Dokumentation pro Slice. |

Die Rollen stehen im Enum `RoleEnum` (Backend, Slice `auth`).
""", ['arc42-1'])

# 2 -------------------------------------------------------------------------
K2 = '02 Randbedingungen/'
add(K2 + 'Technische Randbedingungen.md', 'Technische Randbedingungen', """
## Backend

| Thema | Vorgabe |
|---|---|
| Sprache | Java 21 |
| Framework | Spring Boot 3.4.4 (Web, Validation, Data JPA, Security, Mail) |
| Datenbank | MySQL 8.4, Schema `worldquill`; lokal auch MariaDB |
| Migrationen | Flyway (`backend/src/main/resources/db/migration`) |
| Anmeldung | JWT mit jjwt |
| Bibliotheken | Lombok, MapStruct, PDFBox (Charakterbögen, Quellbücher), imageio-webp, springdoc-openapi |
| Build | Maven Wrapper `mvnw` |

## Frontend

| Thema | Vorgabe |
|---|---|
| Sprache | JavaScript (ES-Module), JSX |
| Framework | React 19, React Router 7 (Data-Router) |
| Build | Vite 6 |
| Stil | Tailwind CSS 4, shadcn/Radix (Dialog), CSS-Variablen `--rq-*` |
| Raster | GridStack 12 |
| Zeichnen | Konva / react-konva (Map Maker) |
| Markdown | react-markdown, remark-gfm, eigene remark-Plugins |
| Drag and Drop | dnd-kit |
| Tests | `node --test` (ohne Testframework), ESLint |

## Betrieb

Linux-Server mit Docker Compose (MySQL, Nginx, Cloudflare Tunnel) und systemd für das Backend. Siehe [[Verteilung Server]].
""", ['arc42-2'])
add(K2 + 'Organisatorische Randbedingungen.md', 'Organisatorische Randbedingungen', """
- Ein Entwickler. Das Projekt dient auch als Lernprojekt für Clean Architecture.
- Versionsverwaltung: Git. Jeder Schritt hat eine Commit-Beschreibung mit Prüfung und offenen Punkten.
- Sprache der Oberfläche und der Dokumentation: Deutsch. Code und Kommentare: Englisch.
- Die Datenbank enthält Personendaten. Für Analyse und Tests gelten nur die Schemas im Code, keine echten Daten. Migrationstests laufen mit synthetischen Daten (`backend/database/migration-test`).
- Inhalte der offiziellen Regeln: nur das deutsche SRD 5.2.1 unter CC-BY-4.0.
""", ['arc42-2'])
add(K2 + 'Konventionen.md', 'Konventionen', """
## Code

- Schichten und Abhängigkeitsregel: siehe [[Lösungsstrategie]].
- Backend: Ein Controller ruft nur Interactors auf. Ein Interactor hängt nur von Gateway-Schnittstellen ab.
- Frontend: Nur `core/framework/http/apiClient.js` ruft `fetch` auf. Gateways liegen in `slices/*/framework/api`.
- Frontend: Hooks mit Zustand liegen in `usecase/`, reine Umwandlungen in `adapter/`, JSX nur in `ui/`.
- Kommentare erklären das Warum, nicht das Was.

## REST-API

- Alle Pfade beginnen mit `/api/`, kebab-case, Sammlungen im Plural (`/api/npcs`).
- Ein Element: `/api/{sammlung}/{id}`. Teile eines Elements sind Unterressourcen (`/api/clans/{id}/notes`).
- Keine Verben im Pfad. Zustandswechsel als Unterressource mit `PUT` (`/api/quests/{id}/complete`).
- Listen nach einem Element eines anderen Slices: `/api/{sammlung}/by-{bezug}/{id}`. Damit entsteht kein Zyklus zwischen Slices.
- Query-Parameter nur für Filter.
- Vollständige Liste: `docs/API.md`.

## Dokumentation

- Jeder Frontend-Slice hat eine `README.md` mit Zweck, User Stories, Bedienung, Aufbau, API, Daten, Tests und offenen Punkten.
- Texte nach ASD-STE100: kurze Sätze, aktive Form, ein Begriff pro Sache.
""", ['arc42-2'])

# 3 -------------------------------------------------------------------------
K3 = '03 Kontext und Abgrenzung/'
add(K3 + 'Fachlicher Kontext.md', 'Fachlicher Kontext', """
| Partner | Eingabe an RealmQuill | Ausgabe von RealmQuill |
|---|---|---|
| Spielleiter (Browser) | Kampagnendaten, Notizen, Karten, Kampfwerte | Seiten, Karten, Exporte |
| Spielleiter (Android-App „RealmQuill World“) | Änderungen an NPCs und Notizen | Daten seiner Welt |
| Spieler (Handy-Browser oder App „RealmQuill Spiel-Chat“) | Chat-Nachrichten | Nachrichten des Spielleiters |
| Betreiber | Feature-Flags, Guide, Patchnotes, Freigabe der Quellbücher | Statistik, Meldungen |
| D&D Beyond | Charakterdaten (JSON) | – |
| Foundry VTT (eigenes Fenster, Erweiterung „RealmQuill Bridge“) | Kopplung, Antworten | Befehle über den Push-Kanal |
| E-Mail-Server | – | Bestätigung der Adresse, Zurücksetzen des Passworts |

Siehe auch: [[Technischer Kontext]].
""", ['arc42-3'])
add(K3 + 'Technischer Kontext.md', 'Technischer Kontext', """
| Kanal | Protokoll | Zweck |
|---|---|---|
| Browser → Nginx | HTTPS über Cloudflare Tunnel, dann HTTP | Frontend (statische Dateien) und `/api` |
| Nginx → Backend | HTTP auf `127.0.0.1:8081` oder `:8083` | REST-API, aktiver Slot |
| Backend → MySQL | JDBC auf `127.0.0.1:3306` | Daten |
| Backend → Browser | Server-Sent Events | Chat-Nachrichten in Echtzeit (`SseChatNotifier`) |
| Backend → D&D Beyond | HTTPS | Import eines Charakters |
| Backend → SMTP | SMTP | E-Mails |
| Foundry-Erweiterung → Backend | HTTPS, SSE `/api/foundry-relay/stream`, Header `X-Foundry-Token` | Befehle empfangen, Antworten und Bilder |
| Frontend → Backend | `/api/foundry/*` (Login) | Kopplung, Status, Befehle an Foundry |
| Backend → Dateisystem | Datei | Bilder, Quellbücher (PDF), Cache der Buchseiten |

Kopplung zwischen Frontend und Backend: nur der HTTP-Vertrag (Pfade und JSON). Die Basis-URL kommt aus `VITE_API_BASE_URL`; ein leerer Wert nutzt den Vite-Proxy.
""", ['arc42-3'])

# 4 -------------------------------------------------------------------------
add('04 Lösungsstrategie/Lösungsstrategie.md', 'Lösungsstrategie', """
| Ziel | Strategie |
|---|---|
| Wartbarkeit | Clean Architecture mit **vertikalen Slices**. Jeder Fachbereich ist ein Slice mit eigenen Schichten. Ein gemeinsamer Kern (`core`) enthält nur generische Teile. |
| Testbarkeit | Fachregeln in Entities, Interactors und reinen Funktionen. Persistenz und HTTP hinter Schnittstellen (Gateways, Ports). |
| Unabhängige Teile | Backend und Frontend sind getrennte Anwendungen. Einzige Kopplung ist die REST-API. |
| Mandantentrennung | Hibernate `@TenantId` mit der Spalte `owner_id`; ein Resolver bestimmt den Benutzer. |
| Sichere Schemaänderungen | Flyway-Migrationen, Tests mit synthetischen Daten in Docker. |
| Updates ohne Ausfall | Zwei Backend-Slots (8081, 8083); Nginx schaltet um. |
| Lange Arbeiten | Hintergrundaufträge (Slice `job`) mit Fortschritt im Frontend. |

## Schichten

| Schicht | Backend | Frontend |
|---|---|---|
| Entity | Fachobjekte, Enums, reine Regeln | – (Fachregeln als reine Funktionen in `usecase`) |
| UseCase | Interactors, Gateway-Schnittstellen, Request/Response-Modelle | Hooks mit Zustand, reine Funktionen |
| Adapter | Controller (`adapter/web`), Gateway-Implementierungen (`adapter/persistence`), Mapper | Converter API-Antwort → ViewModel |
| Framework | Spring-Konfiguration, Spring-Data-Repositories | Gateways über `apiClient` (`framework/api`) |
| UI | – | Komponenten und Seiten (`ui`) |
| Comproot | Spring-Konfiguration (Verdrahtung) | Routen (`comproot/routes.jsx`), Komposition zwischen Slices |

**Abhängigkeitsregel:** Framework → Adapter → UseCase → Entity. Eine innere Schicht kennt keine äussere Schicht.

Siehe auch: [[ADR-001 Clean Architecture mit vertikalen Slices]].
""", ['arc42-4'])

# 5 -------------------------------------------------------------------------
K5 = '05 Bausteinsicht/'
add(K5 + 'Bausteinsicht Gesamtsystem.md', 'Bausteinsicht Gesamtsystem', """
## Ebene 1

| Baustein | Ordner | Verantwortung |
|---|---|---|
| Backend | `backend/` | REST-API, Fachlogik, Persistenz, Hintergrundaufträge |
| Frontend | `frontend/` | Single-Page-App im Browser |
| Datenbank | MySQL `worldquill` | Daten aller Benutzer, getrennt nach `owner_id` |
| Werkzeuge | `tools/` | Generator der Map-Assets, SRD-Import (Python), Prüfung der Endpunkte, Foundry-Modul `foundry-module/realmquill-bridge` mit Build-Skript, Generator dieser Doku |
| Betrieb | `deploy/` | Docker Compose, Nginx, systemd, Skripte |
| Dokumentation | `docs/`, `ARCHITEKTUR.md`, Slice-READMEs | Technische und fachliche Beschreibung |

## Ebene 2

- [[Backend Kern]]
- [[Backend Slice-Aufbau]]
- [[Frontend Kern]]
- [[Frontend Slice-Aufbau]]
- [[Slice-Katalog]]
- [[Ressourcen und Assets]]
""", ['arc42-5'])
add(K5 + '1 Backend/Backend Kern.md', 'Backend Kern', """
Paket: `ch.Elodin.RealmQuill.core`. Der Kern enthält nur Teile, die mehrere Slices brauchen.

| Ordner | Inhalt |
|---|---|
| `entity/` | `BaseEntity`, `NoteOwner`, `NaturalTextOrder`, `OfficialRules`, `SharedListEntry` |
| `usecase/` | `ExpectedVersion` (Versionsprüfung), Exceptions (`NotFoundException` → 404), `lookup` (Nachschlagetabellen), `image` (Port `ImageStorage`, `ImageType`), `notes` (Notizen von Entitäten), `official` (offizielle Regeln), `gateway` (`EntityGateway`), `random`, `security`, `transaction`, `gamelog` |
| `adapter/web/` | Generische Controller (`LookupController`, `SharedListController`), `GlobalExceptionHandler`, `IfMatchHeader` |
| `adapter/persistence/` | `JpaEntityGateway`, `EntityGatewayCatalog` |
| `framework/config/` | CORS, Security, Swagger, Web, Start-Initialisierung |
| `framework/security/` | JWT, Auflösung des Benutzers |
| `framework/persistence/` | `OwnerTenantResolver` (Mandant) |
| `framework/image/` | `FileSystemImageStorage`, `DatabaseImageStorage` |
| `framework/official/` | Lesen des SRD aus dem Klassenpfad |

## Wichtige Muster

- **Nachschlagetabellen:** Eine Unterklasse von `LookupController` liefert vier Endpunkte (`GET /`, `GET /{id}`, `GET /random`, `POST /`).
- **Gemeinsame Listen:** `SharedListController` ergänzt `DELETE`, `GET /admin` und `PUT /{id}/hidden` für Admins.
- **Presenter:** Bei `@Transactional`-Methoden übergibt der Controller eine Funktion, die das DTO in der Transaktion baut.
- **Ports gegen Zyklen:** zum Beispiel `NewUserInitializer` (auth → notes), `AccountActivationListener` (auth → support, Willkommensnachricht) und `CampaignStructureInitializer` (world → notes).
""", ['arc42-5', 'backend'])
add(K5 + '1 Backend/Backend Slice-Aufbau.md', 'Backend Slice-Aufbau', """
Paket: `ch.Elodin.RealmQuill.slices.<slice>`.

| Ordner | Inhalt | Regel |
|---|---|---|
| `entity/` | Fachobjekte (JPA), Enums, reine Regeln | Keine Abhängigkeit zu Spring ausser JPA-Annotationen |
| `usecase/` | Interactors, Gateway-Schnittstellen, `model/request`, `model/response` | Kennt keine Controller und keine Repositories |
| `adapter/web/` | REST-Controller | Ruft nur Interactors auf |
| `adapter/persistence/` | Gateway-Implementierungen (JPA oder JDBC) | Kapselt Repositories |
| `adapter/mapper/` | Mapper Entity ↔ DTO (MapStruct oder Hand) | – |
| `framework/persistence/` | Spring-Data-Repositories | – |
| `framework/config/` | Spring-Konfiguration des Slices (Beans, Seeder) | Verdrahtung |

## Beispiel: Ablauf einer Änderung

1. `XyzController` nimmt den Request an und prüft die Eingabe (Bean Validation).
2. `XyzInteractor` prüft die Fachregeln und ruft `XyzGateway` auf.
3. `JpaXyzGateway` oder `JdbcXyzGateway` schreibt in die Datenbank.
4. Der Controller gibt ein DTO zurück. Fehler übersetzt `GlobalExceptionHandler` in HTTP-Status.

## Bekannte Kompromisse

- JPA-Annotationen stehen an den Entities. Ein eigenes Persistenzmodell würde etwa 100 Klassen verdoppeln.
- `@Service` und `@Transactional` stehen in der UseCase-Schicht.
- Einige Interactors geben Entities zurück.
""", ['arc42-5', 'backend'])
add(K5 + '2 Frontend/Frontend Kern.md', 'Frontend Kern', """
Ordner: `frontend/src/core`.

| Ordner | Inhalt |
|---|---|
| `framework/http/apiClient.js` | Einziger HTTP-Zugang. Wirft `ApiError`. Die Token-Quelle registriert der Slice `auth` über `configureApiAuth`. |
| `adapter/hooks/` | `useResource`, `usePagedResource`, `useFilter`, `useSelection`, `useDebouncedValue`, `usePersistedState` |
| `usecase/` | Reine Funktionen (Filtern, Sortieren), Register für ungespeicherte Änderungen |
| `ui/layout/` | `GridItem`, `useGridStack`, `AppLayout` |
| `ui/modal/` | `Modal` mit Blur des Hintergrunds |
| `ui/markdown/` | `MarkdownEditor`, `MarkdownView`, Wiki-Links, Hinweisboxen, Pergament-Ansicht |
| `ui/tree/` | `TreeView` mit Mehrfachauswahl, Kontextmenü, Drag and Drop |
| `ui/theme/` | `theme.css` (Tokens), `themeTokens.js`, `themeStore.js`, `ThemeProvider`, `initialTheme.js` |
| `ui/navigation/` | `Navbar`, `PanelTabsMenu` (Handy) |
| `ui/shadcn/` | Basis-Komponenten (Dialog, Button) |
| `ui/unsaved/` | `UnsavedChangesGuard` |
| weitere | `board`, `catalog`, `detail`, `filter`, `image`, `list`, `menu`, `notes`, `select-list`, `settings`, `skeleton`, `styles`, `tutorial`, `update` |

Das Raster-Layout beschreibt [[Raster-Layout]].
""", ['arc42-5', 'frontend'])
add(K5 + '2 Frontend/Frontend Slice-Aufbau.md', 'Frontend Slice-Aufbau', """
Ordner: `frontend/src/slices/<slice>`.

| Ordner | Inhalt | Regel |
|---|---|---|
| `framework/api/` | Gateway: HTTP-Aufrufe über `apiClient` | Einziger Ort mit Pfaden der API |
| `usecase/` | Hooks mit Zustand, reine Funktionen | Kein JSX, kein `fetch` |
| `adapter/` | Converter API-Antwort → ViewModel | Reine Funktionen, testbar |
| `ui/` | Komponenten und Seiten | Importiert keinen anderen Slice |
| `comproot/` | `routes.jsx`, Komposition mit anderen Slices | Einziger Ort, der andere Slices verbindet |
| `README.md` | Dokumentation der Seite | Pflicht |

## Komposition zwischen Slices

Ein Teil von `ui/` importiert keinen anderen Slice. Wenn eine Seite Teile aus zwei Slices zeigt, setzt eine Komponente in `comproot/` die Teile zusammen. Beispiel: `dashboard/comproot/DashboardWithLog.jsx` gibt die Panels des Spiel-Logs als `extraPanels` an `DashboardPage`.

## Tests

Tests liegen neben dem Code (`*.test.js`) und laufen mit `node --test`. Darum verwenden Tests relative Imports. Neue Testordner gehören in das Skript `test` in `package.json`.
""", ['arc42-5', 'frontend'])

SLICES = {
 'admin': ('Betrieb', 'Werkzeuge des Betreibers: Feature-Flags pro Rolle, Rollen und Sperren, Statistik der Tester, gemeinsame Listen, Ladentypen und Positionen, Update-Prüfung.'),
 'apps': ('Betrieb', 'Download der Android-Apps (APK): RealmQuill World und RealmQuill Spiel-Chat.'),
 'auth': ('Betrieb', 'Anmeldung mit JWT, Registrierung mit Code, Bestätigung der E-Mail, Zurücksetzen des Passworts.'),
 'backup': ('Betrieb', 'Export aller eigenen Daten als ZIP und Import in ein leeres Konto. Siehe [[Sicherung]].'),
 'catalog': ('Kataloge', 'Gemeinsame Kataloge und deren Abgleich mit den offiziellen Regeln (nur Backend).'),
 'chat': ('Spiel', 'Spiel-Chat: Spieler treten über einen Code bei, der Spielleiter schreibt an alle oder einzelne. Server-Sent Events.'),
 'clan': ('Planung', 'Clans mit Rollen, Wappen und Mitgliedern.'),
 'combat': ('Spiel', 'Kampftracker: Initiative, Trefferpunkte, Runden. Das Kampfende schreibt ins Spiel-Log.'),
 'dashboard': ('Spiel', 'Kennzahlen der Welt oder aller Welten als Kacheln, dazu Spiel-Log und Statistik als Panels.'),
 'dice': ('Spiel', 'Würfel in der Navbar mit 3D-Darstellung (Bibliothek in `public/vendor/dice`, nur Frontend).'),
 'error': ('Betrieb', 'Fehlerseite für unbekannte Pfade (nur Frontend).'),
 'family': ('Planung', 'Verwandtschaft und Stammbaum von NPCs, Altersregeln pro Rolle (nur Backend).'),
 'foundry': ('Spiel', 'Steuerung von Foundry VTT über den RealmQuill-Server: Kopplung per Code, Push-Kanal (SSE) zur Erweiterung `tools/foundry-module/realmquill-bridge`, Befehle per HTTP. Foundry läuft im eigenen Fenster. Spieleransicht auf der grossen Karte mit Tokens der aktiven Party. Backend-Slice `foundry` (Tabelle `foundry_link`), Frontend-Slice `foundry`.'),
 'gallery': ('Planung', 'Bilder zu Monstern, Innenansichten, Wappen und Ortskarten.'),
 'gamelog': ('Spiel', 'Spiel-Log: automatische Einträge (Kampfende, Ruf, Items, Quests) und freie Notizen; Statistik. Im Dashboard eingebettet, `/log` leitet um.'),
 'generator': ('Planung', 'Zufällige NPCs mit festen Werten, Familie und Stammbaum. Port für KI-Porträts.'),
 'guide': ('Betrieb', 'Gemeinsamer Guide (FAQ, Seitenbeschreibungen, Tutorials). Vorlage in `backend/src/main/resources/guide`.'),
 'home': ('Spiel', 'Startseite mit den Modi Rollenspiel und Kampf (nur Frontend, nutzt viele Slices über comproot).'),
 'info': ('Betrieb', 'In Arbeit, Vorschläge und Fehler, Patchnotes als einzelne Versionen. Texte als Info-Texte in der Datenbank.'),
 'item': ('Planung', 'Item-Katalog mit Filter, eigene Items, eigene Notiz und Preis pro Benutzer.'),
 'job': ('Betrieb', 'Hintergrundaufträge mit Warteschlange und Fortschritt (Frontend-Slice `jobs`). Siehe [[Hintergrundaufträge]].'),
 'landing': ('Betrieb', 'Öffentliche Startseite mit Login, Demo-Konto und Kontaktformular (nur Frontend).'),
 'layout': ('Betrieb', 'Anordnung der Panels pro Benutzer und Seite in der Tabelle `grid_layout`. Siehe [[Raster-Layout]].'),
 'legal': ('Betrieb', 'Datenschutzerklärung ohne Login (nur Frontend).'),
 'map / maps': ('Planung', 'Map Maker: Karten zeichnen, Siedlungen und Innenräume erzeugen, veröffentlichen, Export für Foundry VTT und Universal VTT (Mauern, Türen, Fenster, Lichter). Backend-Slice `map`, Frontend-Slice `maps`. Details in `docs/MAP_MAKER.md`.'),
 'mapasset': ('Planung', 'Asset-Bibliothek des Map Maker: System-Stempel aus `resources/map-assets` und Uploads. Siehe [[Ressourcen und Assets]].'),
 'monster': ('Spiel', 'Monsterliste mit Suche, Werten, Bildern und Seiten der Quellbücher.'),
 'notes': ('Planung', 'Eigene Notizen in Ordnern, Suche, Rückverweise, Papierkorb.'),
 'npc': ('Planung', 'NPC-Liste, Detailseite, Anlegen; Symbole (Flaggen); Aktionen „NPC erstellen“ und „Generator“.'),
 'player / players': ('Spiel', 'Spielercharaktere: Import aus PDF oder D&D Beyond oder Bogen von Hand (Regelwerk frei, freie Felder mit Formeln, im Browser berechnet), Fähigkeiten mit Regeltext aus dem SRD und eigene Fähigkeiten (Import liest Zauber, Merkmale und Talente und übersetzt die Namen über den englischen Namen im SRD und im Itemkatalog; jeder Name einmal), Notizen, Partys, Geldbörse in der Weltwährung, Inventar.'),
 'quest': ('Planung', 'Questboard, Questreihen, Detailseite im Raster, aktive Quests für die Startseite. Belohnung in Kupfer (Anzeige in der Weltwährung), Katalog-Item und Freitext.'),
 'reputation': ('Spiel', 'Ruf bei Clans, Fraktionen und Religionen; Vorschau, Ausbreitung, Verlauf.'),
 'rules': ('Kataloge', 'Offizielle Grundregeln (SRD 5.2.1) als Daten (nur Backend). Suche von Zaubern, Klassenmerkmalen und Talenten nach deutschem oder englischem Namen für die Fähigkeiten der Spieler (`RuleAbilitySearch`).'),
 'settlement': ('Planung', 'Siedlungen: Bevölkerung, Haushalte, Personal der Shops beim Veröffentlichen einer Karte.'),
 'shop': ('Planung', 'Shops pro Ortschaft: Warenbestand, Personal, Kunden, Innenansicht.'),
 'sourceaccess': ('Kataloge', 'Freigabe der Quellbücher pro Benutzer (`source-access.json`, nur Backend).'),
 'support': ('Betrieb', 'Unterhaltung zwischen Benutzer und Betreiber.'),
 'theme': ('Betrieb', 'Eigene Themes pro Benutzer und Standard-Themes aus `resources/themes`. Siehe [[Theme-System]].'),
 'world': ('Planung', 'Welt-Ansicht: Baum der Kampagne, Notizen, Steckbrief, grosse Karte mit Markierungen und Etagen. Währung der Welt: Münzen, nur Gold oder eigene Einheiten mit Wert in Kupfer (`CurrencyUnits`).'),
}
rows = '\n'.join(f'| [[Slice {k.split(" ")[0]}\\|{k}]] | {v[0]} | {v[1]} |' for k, v in SLICES.items())
add(K5 + '3 Slices/Slice-Katalog.md', 'Slice-Katalog', f"""
Die Tabelle nennt alle Slices. Gruppen: Spiel (während der Sitzung), Planung (Vorbereitung), Kataloge, Betrieb.

| Slice | Gruppe | Verantwortung |
|---|---|---|
{rows}
""", ['arc42-5'])

def readme_section(slice_dir, heading):
    p = f'{SRC}/frontend/src/slices/{slice_dir}/README.md'
    if not os.path.exists(p):
        return ''
    t = open(p, encoding='utf-8').read()
    m = re.search(r'^## ' + heading + r'[^\n]*\n(.*?)(?=^## |\Z)', t, re.S | re.M)
    return m.group(1).strip() if m else ''

def list_dir(path):
    return sorted(os.listdir(path)) if os.path.isdir(path) else []

FRONT = {'map / maps': 'maps', 'player / players': 'players', 'job': 'jobs'}
BACK = {'map / maps': 'map', 'player / players': 'player'}
for key, (group, text) in SLICES.items():
    name = key.split(' ')[0]
    fdir = FRONT.get(key, key)
    bdir = BACK.get(key, key)
    bpath = f'{SRC}/backend/src/main/java/ch/Elodin/RealmQuill/slices/{bdir}'
    fpath = f'{SRC}/frontend/src/slices/{fdir}'
    parts = [f'**Gruppe:** {group}\n\n## Verantwortung\n\n{text}']
    if os.path.isdir(bpath):
        layers = []
        for layer in ('entity', 'usecase', 'adapter', 'framework'):
            sub = []
            for d, _, fs in os.walk(os.path.join(bpath, layer)):
                sub += [f[:-5] for f in fs if f.endswith('.java')]
            if sub:
                shown = ', '.join(f'`{s}`' for s in sorted(sub)[:12]) + (f' und {len(sub) - 12} weitere' if len(sub) > 12 else '')
                layers.append(f'| {layer} | {len(sub)} | {shown} |')
        parts.append(f'## Backend\n\nPaket `slices.{bdir}`.\n\n| Schicht | Klassen | Beispiele |\n|---|---|---|\n' + '\n'.join(layers))
    else:
        parts.append('## Backend\n\nKein eigener Backend-Slice.')
    if os.path.isdir(fpath):
        rows2 = []
        for layer in ('framework', 'usecase', 'adapter', 'ui', 'comproot'):
            sub = []
            for d, _, fs in os.walk(os.path.join(fpath, layer)):
                sub += [f for f in fs if re.search(r'\.(jsx?)$', f) and '.test.' not in f]
            if sub:
                shown = ', '.join(f'`{s}`' for s in sorted(sub)[:10]) + (f' und {len(sub) - 10} weitere' if len(sub) > 10 else '')
                rows2.append(f'| {layer} | {len(sub)} | {shown} |')
        tests = sum(1 for d, _, fs in os.walk(fpath) for f in fs if '.test.' in f)
        parts.append(f'## Frontend\n\nOrdner `frontend/src/slices/{fdir}`. Testdateien: {tests}.\n\n| Ordner | Dateien | Beispiele |\n|---|---|---|\n' + '\n'.join(rows2))
        purpose = readme_section(fdir, 'Zweck')
        if purpose:
            parts.append('## Zweck (aus der Slice-README)\n\n' + purpose)
        parts.append(f'## Weitere Quelle\n\n`frontend/src/slices/{fdir}/README.md` (User Stories, Bedienung, API, offene Punkte).')
    else:
        parts.append('## Frontend\n\nKein eigener Frontend-Slice.')
    parts.append('Zurück: [[Slice-Katalog]]')
    add(K5 + f'3 Slices/{group}/Slice {name}.md', f'Slice {name}', '\n\n'.join(parts), ['arc42-5', 'slice'])

add(K5 + 'Ressourcen und Assets.md', 'Ressourcen und Assets', """
| Ort | Inhalt | Verwendung |
|---|---|---|
| `backend/src/main/resources/db/migration` | Flyway-Migrationen | Start des Backends |
| `backend/src/main/resources/map-assets/<abschnitt>/` | 822 SVG-Stempel in den Ordnern `building`, `interior`, `deco`, `structure`, `terrain`, `brush`; `manifest.json` | `SystemAssetSeeder` liest beim Start jede geänderte Datei ein |
| `backend/src/main/resources/themes` | Standard-Themes (JSON) und `index.json` | `/api/themes/standard`; der Seeder löscht Themes ohne Datei |
| `backend/src/main/resources/guide` | Vorlage des Guides (Markdown) | Start, wenn `guide_page` leer ist |
| `backend/src/main/resources/srd` | SRD 5.2.1 als PDF und JSON | Offizielle Regeln, Monster, Items |
| `backend/src/main/resources/mail` | Vorlagen der E-Mails | Slice `auth` |
| `frontend/public/Flags/Shops`, `Flags/Map` | Flaggen der Gebäude und Kartensymbole | `buildingFlagCatalog.js`, `mapMarkerView.js` |
| `frontend/public/guide` | Bilder des Guides (WebP) | Guide-Seiten |
| `frontend/public/vendor/dice` | Würfel-Bibliothek mit Lizenzen | Slice `dice` |
| `frontend/src/slices/npc/ui/flag/media` | Symbole der NPCs (SVG) | `SymbolPicker` |
| `Dokumente/Medien` | Hintergrundfotos und alte Bilder | Kein Code; Arbeitsmaterial |
| Server `/srv/worldquill/assets` | Karten, NPC-Bilder, APKs | Nicht im Git; Nginx liefert sie aus |

## Map-Assets erzeugen

`node tools/map-assets/gen-system-assets.mjs` schreibt die Stempel und das Manifest. Der Schlüssel eines Stempels hängt nicht vom Ordner ab. Neue Einträge kommen ans Ende der Liste.

> [!warning] Bekannter Fehler
> Der Generator schreibt das Feld `subcategory` nicht. Ein neuer Lauf entfernt die Unterkategorien aus dem Manifest. Siehe [[Risiken und technische Schulden]].
""", ['arc42-5'])

# 6 -------------------------------------------------------------------------
K6 = '06 Laufzeitsicht/'
add(K6 + 'Laufzeitsicht Übersicht.md', 'Laufzeitsicht Übersicht', """
- [[Anmeldung und Request]]
- [[Ändern mit Versionsprüfung]]
- [[Hintergrundauftrag]]
- [[Chat-Nachricht]]
""", ['arc42-6'])
add(K6 + 'Anmeldung und Request.md', 'Anmeldung und Request', """
1. Der Benutzer sendet Benutzername oder E-Mail und Passwort an den Login-Endpunkt.
2. Das Backend prüft das Passwort und gibt ein JWT zurück (`JWT_EXPIRATION`, Standard 24 Stunden).
3. Das Frontend speichert das Token. `apiClient` sendet es bei jedem Request im Header `Authorization`.
4. Der Security-Filter prüft das Token und setzt den Benutzer.
5. `OwnerTenantResolver` gibt die ID des Benutzers als Mandant an Hibernate.
6. Jede Abfrage auf eine Tabelle mit `owner_id` erhält die Bedingung `owner_id = <Benutzer>`.

Mit `AUTH_ENABLED=false` gilt der Default-Benutzer (nur lokal).
""", ['arc42-6'])
add(K6 + 'Ändern mit Versionsprüfung.md', 'Ändern mit Versionsprüfung', """
Die Android-App und das Frontend ändern dieselben Daten. Damit keine Änderung eine andere überschreibt, prüft das Backend die Version.

1. Das Frontend lädt ein Element mit seiner Version.
2. Beim Speichern sendet es den Header `If-Match` mit der Version (`IfMatchHeader`, `ExpectedVersion`).
3. Das Backend vergleicht die Version. Bei einer Abweichung antwortet es mit 409 und dem Code `VERSION_CONFLICT`.
4. Das Frontend zeigt eine Meldung und lädt den aktuellen Stand.
""", ['arc42-6'])
add(K6 + 'Hintergrundauftrag.md', 'Hintergrundauftrag', """
Beispiel: Veröffentlichen einer Karte im Map Maker.

1. Das Frontend sendet den Auftrag. Das Backend legt einen Eintrag in der Warteschlange an (`BackgroundJobInteractor`).
2. Ein Worker-Thread holt den nächsten Auftrag (`claimNext`). Der Thread läuft mit dem Besitzer als Benutzer, darum gilt die Mandantentrennung.
3. Der Worker schreibt Fortschritt und Status (`JobStatus`).
4. Das Frontend fragt den Status ab (`JobController`) und zeigt den Fortschritt.
5. Bei einem Fehler kann der Benutzer den Auftrag wiederholen.
""", ['arc42-6'])
add(K6 + 'Chat-Nachricht.md', 'Chat-Nachricht', """
1. Der Spielleiter öffnet einen Chatraum und erhält einen Code.
2. Der Spieler gibt den Code auf `/chat` ein, ohne Konto. Er erhält ein Teilnehmer-Token (`ChatTokens`).
3. Beide Seiten öffnen eine Verbindung mit Server-Sent Events.
4. Eine neue Nachricht speichert `ChatInteractor`. `SseChatNotifier` sendet sie an die berechtigten Empfänger.
5. Eine private Nachricht erhält nur der gewählte Spieler.

Details: `docs/CHAT.md`.
""", ['arc42-6'])

# 7 -------------------------------------------------------------------------
K7 = '07 Verteilungssicht/'
add(K7 + 'Verteilung lokal.md', 'Verteilung lokal', """
| Teil | Start | Adresse |
|---|---|---|
| Datenbank | MySQL oder MariaDB lokal | Port 3306 |
| Backend | `cd backend` und `./mvnw spring-boot:run` | `http://localhost:8081`, Swagger `/swagger-ui.html` |
| Frontend | `cd frontend`, `npm install`, `npm run dev` | `http://localhost:5173` |

`install.bat` legt die Datenbank an und spielt `backend/database/dnd_2.sql` ein. `run.bat` startet Backend und Frontend. Die Konfiguration steht in `.env` (Vorlage `.env.example`).

## Wichtige Variablen

| Variable | Zweck |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Verbindung zur Datenbank |
| `AUTH_ENABLED` | Anmeldung ein oder aus |
| `JWT_SECRET` | Schlüssel für JWT, mindestens 256 Bit |
| `REGISTRATION_CODE` | Code für neue Benutzer |
| `CORS_ALLOWED_ORIGINS` | Erlaubte Adressen des Frontends |
| `IMAGE_DIRECTORY`, `SOURCE_BOOKS_DIRECTORY`, `SOURCE_ACCESS_FILE` | Ablagen |
""", ['arc42-7'])
add(K7 + 'Verteilung Server.md', 'Verteilung Server', """
| Teil | Ort | Technik |
|---|---|---|
| Datenbank | Container `worldquill-mysql` | MySQL 8.4.9, nur `127.0.0.1:3306`, Volume `worldquill_mysql` |
| Backend | `/opt/worldquill/backend-<port>.jar` | systemd `worldquill-backend@8081` und `@8083` (zwei Slots) |
| Webserver | Container `worldquill-nginx` | Port 80, `/api` an den aktiven Slot |
| Internet | Container `worldquill-cloudflared` | Cloudflare Tunnel zu `https://realmquill.com` |
| Frontend | `/srv/worldquill/www` | Build aus `frontend/dist` |
| Assets | `/srv/worldquill/assets` | Karten, NPC-Bilder, APKs |
| Bilder | `/srv/worldquill/images` | `IMAGE_DIRECTORY` |
| Sicherung | `/mnt/usb/backup/worldquill` | täglich 03:00, 14 Tage |

## Update ohne Ausfall

`deploy.sh` startet die neue Version im freien Slot, prüft sie und schaltet Nginx um (`backend-upstream.inc`). Danach stoppt der alte Slot.

## Sicherheit

- Datenbank und Backend lauschen nur auf `127.0.0.1`. Im Router ist kein Port offen.
- Passwörter nur in `deploy/.env` und `/etc/worldquill/backend.env` (Rechte 600), nie im Git.

Details: `deploy/README.md`.
""", ['arc42-7'])

# 8 -------------------------------------------------------------------------
K8 = '08 Querschnittliche Konzepte/'
add(K8 + 'Querschnittliche Konzepte Übersicht.md', 'Querschnittliche Konzepte Übersicht', """
## Backend

- [[Mandantentrennung]]
- [[Sicherheit und Rollen]]
- [[Persistenz und Migrationen]]
- [[Löschen über mehrere Slices]]
- [[Fehlerbehandlung]]
- [[Hintergrundaufträge]]
- [[Sicherung]]

## Frontend

- [[Raster-Layout]]
- [[Theme-System]]
- [[Ungespeicherte Änderungen]]
- [[Modale Dialoge]]
""", ['arc42-8'])
add(K8 + '1 Backend/Mandantentrennung.md', 'Mandantentrennung', """
Jeder Benutzer sieht nur seine Welt.

- Hibernate-Mandant (`@TenantId`) ist die Benutzer-ID. Die Spalte `owner_id` (bei `campaign`: `app_user_id`) ist die Mandantenspalte.
- Hibernate ergänzt jede Abfrage um `owner_id = <Benutzer>` und setzt die Spalte beim Anlegen.
- `OwnerTenantResolver` bestimmt den Mandanten:

| Fall | Mandant |
|---|---|
| Angemeldet | eigene ID |
| Login aus | Default-Benutzer |
| Login an, kein Benutzer | nichts sichtbar |
| Hintergrundauftrag | ID des Besitzers |
| Start, geplante Aufgaben | keine Einschränkung |

> [!warning] Native SQL
> Native SQL (`@Formula`, JDBC) filtert Hibernate nicht. Dort selbst nach `owner_id` filtern.

Test: `backend/database/migration-test/run-tenant-test.sh` prüft 22 Fälle mit zwei Benutzern.
""", ['arc42-8', 'backend'])
add(K8 + '1 Backend/Sicherheit und Rollen.md', 'Sicherheit und Rollen', """
- Anmeldung mit JWT. Der Schlüssel `JWT_SECRET` hat mindestens 256 Bit.
- Rollen: `USER`, `TESTER`, `ADMIN` (`RoleEnum`).
- Feature-Flags schalten Funktionen pro Rolle frei (Slice `admin`).
- Registrierung nur mit `REGISTRATION_CODE`. Ohne Code ist die Registrierung geschlossen.
- CORS-Adressen stehen nur in der Konfiguration (`app.cors.allowed-origins`).
- Bilder: Der Schlüssel ist ein Zufallsname. Kein Pfad kommt aus einer Benutzereingabe.
- SVG-Dateien liefert das Backend mit einer Content-Security-Policy aus, die kein Skript erlaubt.
- Quellbücher: `source-access.json` legt fest, wer welches Buch sieht.
""", ['arc42-8', 'backend'])
add(K8 + '1 Backend/Persistenz und Migrationen.md', 'Persistenz und Migrationen', """
- Schemaänderungen nur mit Flyway (`V<n>__<name>.sql`). Eine Migration ändert man nach dem Commit nicht mehr.
- Vor einer neuen Migration: Datenbank sichern.
- Zugriff über JPA (Spring Data) oder JDBC (`JdbcTemplate`) hinter einem Gateway.
- Legacy-Tabellen aus dem Prototyp haben kein `CREATE TABLE` im Repository. Sie stehen im Dump `dnd_2.sql`.
- Archivierte Tabellen heissen `zz_archiv_*`.
- Migrationstest: `run-migration-test.sh` startet MySQL in Docker, spielt das Schema und synthetische Daten ein und startet das Backend.

Details: `docs/DATENBANK.md`.
""", ['arc42-8', 'backend'])
add(K8 + '1 Backend/Löschen über mehrere Slices.md', 'Löschen über mehrere Slices', """
- Löscht ein Slice einen Eintrag, an dem Daten anderer Slices hängen, ruft er Listener auf: `ClanRemovalListener`, `ShopRemovalListener`, `GalleryImageRemovalListener`, `WorldRemovalListener`. Der löschende Slice definiert das Interface, die anderen Slices implementieren es. So entsteht keine Abhängigkeit vom löschenden Slice zu den anderen.
- Viele Zeilen (Shops, NPCs, ganze Welt) löscht ein JDBC-Store in fester Reihenfolge (`JdbcShopRemovalStore`, `JdbcNpcRemovalStore`, `JdbcWorldRemovalStore`). Grund: JPA lädt jede Zeile mit ihren Beziehungen. Mehrere alte Fremdschlüssel aus dem Prototyp haben keine Löschregel. Die Reihenfolge darf darum nicht von den Regeln der Datenbank abhängen.
- Gemischt JPA und JDBC in einer Transaktion: Eine geladene Entity darf nach dem SQL-Löschen nicht geändert sein, sonst schreibt Hibernate beim Commit in eine gelöschte Zeile. Darum `EntityNoteUpdater.removeNoteOnly` und beim Löschen einer Welt die Reihenfolge SQL, dann Listener, dann Notizen.
- Welt löschen (`WorldRemovalInteractor`, `DELETE /api/campaigns/{id}`): Ids sammeln (`WorldContents`), Zeilen löschen, danach Bilder (`GalleryWorldRemoval`) und Karten des Map Makers (`MapWorldRemoval`) mit Dateien, zuletzt die Notizen der Einträge. Konto, eigene Notizen, Spielercharaktere und Kataloge bleiben.

Details: `docs/API.md` (Abschnitt «world»), Ablauf in den Tests `JdbcWorldRemovalStoreTest` und `WorldRemovalInteractorTest`.
""", ['arc42-8', 'backend'])
add(K8 + '1 Backend/Fehlerbehandlung.md', 'Fehlerbehandlung', """
- `GlobalExceptionHandler` übersetzt Exceptions in HTTP-Status und eine deutsche Meldung.
- `NotFoundException` → 404. Validierungsfehler → 400. Konflikt (zum Beispiel Fremdschlüssel) → 409.
- Ein unerwarteter Fehler gibt 500 mit der Meldung „Ein unerwarteter Fehler ist aufgetreten…“. Die Ursache steht nur im Log des Backends.
- Im Frontend wirft `apiClient` einen `ApiError` mit Status und Meldung. Die Seite zeigt die Meldung.
""", ['arc42-8', 'backend'])
add(K8 + '1 Backend/Hintergrundaufträge.md', 'Hintergrundaufträge', """
- Slice `job`: Tabelle der Aufträge, `BackgroundJobGateway` (JDBC), `BackgroundJobInteractor`, Worker-Threads (`JobConfig`, `app.jobs.*`).
- Ein Auftrag hat Art (`kind`), Besitzer, Bezug (`subjectId`), Status, Nutzdaten (JSON) und Fortschritt.
- Der Worker läuft mit dem Besitzer als Benutzer. Die Mandantentrennung gilt darum auch im Hintergrund.
- Das Frontend zeigt den Fortschritt (Slice `jobs`).

Ablauf: [[Hintergrundauftrag]].
""", ['arc42-8', 'backend'])
add(K8 + '1 Backend/Sicherung.md', 'Sicherung', """
- Slice `backup`. Die Sicherung arbeitet tabellenweise über JDBC (`JdbcBackupStore`).
- `BackupTables` beschreibt jede Tabelle: Besitzerspalte, Schlüssel, Verweise. **Eine neue Tabelle mit Benutzerdaten gehört in diese Liste.**
- `BackupSchemaCheck` warnt beim Start vor Tabellen mit `owner_id`, die in der Liste fehlen.
- Import nur in ein Konto ohne Welten, in einer Transaktion. Jede Zeile erhält einen neuen Schlüssel.
- Format (`ZipBackupCodec`): `manifest.json`, `data/<tabelle>.json`, `images/`, `notes/…md`.
""", ['arc42-8', 'backend'])
add(K8 + '2 Frontend/Raster-Layout.md', 'Raster-Layout', """
Fast jede Seite zeigt ihre Inhalte als Panels in einem Raster (GridStack).

| Teil | Aufgabe |
|---|---|
| `GridItem` | Ein Panel mit `id`, `title`, `x`, `y`, `w`, `h` |
| `useGridStack(gridRef, options)` | Startet GridStack. Varianten: `STATIC_GRID_OPTIONS`, `VIEWPORT_GRID_OPTIONS` (Zellenhöhe 7vh, 13 Reihen) |
| `useGridLayout(page, defaultLayout, columns, gridRef)` | Lädt die gespeicherte Anordnung des Benutzers (Slice `layout`, Tabelle `grid_layout`) |
| `mergeLayout` | Ergänzt neue Panels mit ihrer Standardposition |
| `singleColumnOnNarrowScreens` | Unter 700 px eine Spalte |
| `PanelTabsMenu` | Auf dem Handy zeigt die Navbar nur ein Panel, wie ein Reiter |

Eine gespeicherte Anordnung hat Vorrang vor der Standardanordnung im Code. Die Abstände kommen aus `--rq-page-padding` und `--rq-panel-gap`.
""", ['arc42-8', 'frontend'])
add(K8 + '2 Frontend/Theme-System.md', 'Theme-System', """
- `theme.css` definiert alle Design-Tokens als CSS-Variablen `--rq-*`. Komponenten verwenden nur diese Variablen.
- `themeTokens.js` beschreibt jedes einstellbare Token (Typ, Standardwert, Gruppe, Hilfetext). Das Einstellungsfenster baut sich daraus auf.
- `themeStore.js` setzt die Variablen auf `<html>` und speichert die Abweichungen von `DEFAULT_THEME` im Browser.
- `INITIAL_THEME` (Autumn Leaves) gilt für einen Browser ohne eigene Wahl und für „Zurücksetzen“.
- Standard-Themes kommen vom Backend (`/api/themes/standard`, Quelle `resources/themes`). Eigene Themes speichert das Backend pro Benutzer.
""", ['arc42-8', 'frontend'])
add(K8 + '2 Frontend/Ungespeicherte Änderungen.md', 'Ungespeicherte Änderungen', """
- Ein `<form>` gilt nach einer Eingabe als geändert und nach `submit` oder `reset` als gespeichert (`unsavedChanges.js`).
- Editoren ohne Formular melden sich mit `useUnsavedChangesWarning(isDirty)`.
- `UnsavedChangesGuard` fragt vor einem Seitenwechsel (`useBlocker`) und beim Schliessen des Tabs (`beforeunload`).
- Felder mit `data-unsaved-ignore` zählen nicht (Suche, Filter).
- Neue Formulare speichern über `onSubmit`. Ein Knopf mit `onClick` wird nicht erkannt.
""", ['arc42-8', 'frontend'])
add(K8 + '2 Frontend/Modale Dialoge.md', 'Modale Dialoge', """
- `core/ui/modal/Modal` ist der Standard-Dialog. Er fragt vor dem Schliessen, wenn ein Formular geändert ist.
- Das Overlay schliesst nur, wenn der Klick auf dem Overlay begann. Eine Textauswahl aus einem Feld schliesst den Dialog nicht.
- Hinter jedem Dialog ist der Hintergrund unscharf (`backdrop-filter`, Variable `--rq-overlay-blur`, Standard 3px). Bei `prefers-reduced-transparency` ist der Effekt aus.
- Die Regel gilt für alle Overlays: `.modal-overlay`, `.rq-dialog-overlay` (shadcn), `.mm-dialog-overlay`, `.npc-modal-backdrop`, `.pdf-modal-overlay`.
""", ['arc42-8', 'frontend'])

# 9 -------------------------------------------------------------------------
K9 = '09 Architekturentscheidungen/'
ADRS = [
 ('ADR-001 Clean Architecture mit vertikalen Slices', 'Der Code soll wartbar und testbar sein. Ein Fachbereich soll sich ändern lassen, ohne andere Bereiche zu berühren.', 'Backend und Frontend verwenden Clean Architecture. Jeder Fachbereich ist ein Slice mit den Schichten Entity, UseCase, Adapter, Framework und Comproot. Ein Kern enthält generische Teile.', 'Mehr Dateien pro Funktion. Klare Regeln für Abhängigkeiten. Fachregeln sind ohne Datenbank testbar.'),
 ('ADR-002 JPA-Annotationen an den Entities', 'Ein eigenes Persistenzmodell würde etwa 100 Klassen verdoppeln.', 'Die JPA-Annotationen bleiben an den Klassen in `entity/`.', 'Weniger Code. Die Entity-Schicht hängt von JPA ab. Eine Trennung bleibt ein möglicher nächster Schritt.'),
 ('ADR-003 Mandantentrennung mit Hibernate TenantId', 'Mehrere Benutzer teilen eine Datenbank. Ein vergessener Filter darf keine Daten zeigen.', 'Hibernate `@TenantId` auf `owner_id`, Resolver `OwnerTenantResolver`.', 'Jede JPA-Abfrage filtert automatisch. Native SQL muss selbst filtern.'),
 ('ADR-004 Layout pro Benutzer in der Datenbank', 'Die Anordnung der Panels soll auf jedem Gerät gelten und braucht keinen Cookie-Hinweis.', 'Tabelle `grid_layout` pro Benutzer und Seite (Slice `layout`).', 'Ein Request mehr beim Laden einer Seite. Eine gespeicherte Anordnung überdeckt eine neue Standardanordnung.'),
 ('ADR-005 Sicherung tabellenweise über JDBC', 'Die Sicherung soll alle Benutzerdaten umfassen, auch Tabellen ohne Gateway, und beim Import neue Schlüssel vergeben.', 'Export und Import über JDBC mit der Tabellenliste `BackupTables`.', 'Jede neue Tabelle braucht einen Eintrag. `BackupSchemaCheck` warnt beim Start.'),
 ('ADR-006 Zwei Backend-Slots', 'Ein Update soll ohne Ausfall laufen.', 'Zwei systemd-Instanzen (8081, 8083). Nginx sendet `/api` an den aktiven Slot.', 'Mehr Arbeitsspeicher während des Wechsels. Migrationen müssen mit der alten Version verträglich sein.'),
 ('ADR-007 Tests ohne Testframework im Frontend', 'Schnelle Tests ohne Konfiguration für reine Logik.', '`node --test` für reine Funktionen und Converter. Komponenten haben keine Tests.', 'Tests brauchen relative Imports. UI-Fehler findet nur ein Test im Browser.'),
 ('ADR-008 Map-Assets nach Abschnitt in Ordnern', '822 Dateien in einem Ordner waren schwer zu überblicken.', 'Ein Unterordner pro Abschnitt. Das Manifest nennt den Pfad; der Schlüssel bleibt gleich.', 'Keine Änderung in der Datenbank. Generator und Manifest müssen dieselbe Regel verwenden.'),
]
add(K9 + 'Architekturentscheidungen Übersicht.md', 'Architekturentscheidungen Übersicht', "Format: Kontext, Entscheidung, Konsequenzen (nach Michael Nygard).\n\n" + '\n'.join(f'- [[{t}]]' for t, *_ in ADRS))
for t, ctx, dec, con in ADRS:
    add(K9 + 'ADR/' + t + '.md', t, f"**Status:** angenommen\n\n## Kontext\n\n{ctx}\n\n## Entscheidung\n\n{dec}\n\n## Konsequenzen\n\n{con}", ['arc42-9', 'adr'])

# 10 ------------------------------------------------------------------------
K10 = '10 Qualitätsanforderungen/'
add(K10 + 'Qualitätsanforderungen.md', 'Qualitätsanforderungen', """
## Qualitätsszenarien

| Nr. | Ziel | Szenario | Erwartete Reaktion |
|---|---|---|---|
| Q1 | Mandanten | Benutzer A ruft `/api/npcs/{id}` mit der ID eines NPCs von Benutzer B auf. | 404, keine Daten von B |
| Q2 | Wartbarkeit | Ein Entwickler fügt eine Kachel zum Dashboard hinzu. | Änderung nur im Slice `dashboard` |
| Q3 | Datensicherheit | Zwei Geräte ändern denselben NPC. | Das zweite Speichern erhält einen Konflikt, keine stille Überschreibung |
| Q4 | Bedienbarkeit | Der Spielleiter verlässt eine Seite mit geändertem Formular. | Rückfrage vor dem Verlassen |
| Q5 | Betrieb | Ein Update wird eingespielt. | Kein Ausfall dank zweitem Slot |

Siehe auch: [[Teststrategie]].
""", ['arc42-10'])
add(K10 + 'Teststrategie.md', 'Teststrategie', """
| Ebene | Werkzeug | Umfang |
|---|---|---|
| Unit Backend | JUnit 5, Mockito | 133 Testklassen, 730 Tests: Entities, Interactors, Parser, Controller (MockMvc) |
| Unit Frontend | `node --test` | 91 Testdateien, 435 Tests: reine Funktionen, Converter, Layout-Regeln |
| Statische Prüfung | ESLint | Frontend ohne Fehler |
| Build | `vite build`, `mvn package` | Jeder Schritt |
| Migration | `run-migration-test.sh` (Docker, synthetische Daten) | Vor jeder neuen Migration |
| Mandanten | `run-tenant-test.sh` | 22 Fälle mit zwei Benutzern |
| Endpunkte | `node tools/endpoints.mjs` | Jeder Aufruf im Frontend hat einen Endpunkt im Backend |
| Browser | manuell, Playwright für Screenshots | Kein automatischer UI-Test |

## Befehle

```bash
cd backend && ./mvnw test
cd frontend && npm test && npx eslint src && npx vite build
```
""", ['arc42-10'])

# 11 ------------------------------------------------------------------------
add('11 Risiken und technische Schulden/Risiken und technische Schulden.md', 'Risiken und technische Schulden', """
| Nr. | Risiko oder Schuld | Wirkung | Massnahme |
|---|---|---|---|
| R1 | Legacy-Tabellen ohne `CREATE TABLE` im Repository (zum Beispiel `shop_type`) | Fehler wie „Ladentyp hinzufügen“ lassen sich ohne Schema schwer analysieren | Schema der Legacy-Tabellen als Migration dokumentieren |
| R2 | Native SQL filtert nicht nach Mandant | Möglicher Datenabfluss | Review jeder JDBC-Abfrage, Tenant-Test erweitern |
| R3 | Kein automatischer UI-Test | Fehler in Komponenten fallen erst im Browser auf | Playwright-Tests für Hauptseiten |
| R4 | Gespeicherte Layouts überdecken neue Standardanordnungen | Benutzer sehen neue Panels an alter Stelle; ausgeblendete Kacheln im Dashboard sind ohne „Anordnen“ nicht mehr erreichbar | Funktion „Layout zurücksetzen“ |
| R5 | Generator der Map-Assets schreibt `subcategory` nicht | Ein neuer Lauf entfernt die Unterkategorien | Feld im Generator ergänzen |
| R6 | `@Service`/`@Transactional` in der UseCase-Schicht, Interactors geben Entities zurück | Kopplung an Spring und JPA | Schrittweise DTOs und Ports |
| R7 | Zwei Guide-Ansichten für Log und Dashboard | Guide beschreibt die alte Seite `/log` | Guide-Seiten zusammenlegen |
| R9 | Weiterleitung Foundry hält offene Befehle, Codes und Bilder im Speicher | Neustart beendet offene Befehle; mit mehreren Backend-Instanzen keine Zustellung | Eine Instanz pro Slot; bei Skalierung gemeinsamer Speicher (z. B. Redis) |
| R8 | `install.bat` zeigt das Root-Passwort im Klartext | Passwort auf dem Bildschirm sichtbar | Eingabe ohne Echo |
""", ['arc42-11'])

# 12 ------------------------------------------------------------------------
add('12 Glossar/Glossar.md', 'Glossar', """
| Begriff | Bedeutung |
|---|---|
| Slice | Vertikaler Fachbereich mit eigenen Schichten |
| Kern (core) | Generische Teile für alle Slices |
| Comproot | Composition Root: Verdrahtung und Komposition |
| Interactor | Use Case im Backend |
| Gateway | Schnittstelle zur Persistenz oder zur API |
| Mandant | Benutzer, dem eine Zeile gehört (`owner_id`) |
| Welt | Kampagne eines Benutzers (Tabelle `campaign`) |
| Ortschaft | Stadt, Dorf oder Weiler einer Welt |
| Panel | Kachel im Raster einer Seite (`GridItem`) |
| Stempel / Map-Asset | SVG-Grafik für den Map Maker |
| Flagge | Symbol einer Markierung auf der Karte |
| Feature-Flag | Schalter, der eine Funktion pro Rolle freigibt |
| Info-Text | Text in der Datenbank, zum Beispiel `PATCH_NOTES` |
| Hintergrundauftrag | Lange Arbeit in einem Worker-Thread |
| SRD | System Reference Document, offizielle Grundregeln unter CC-BY-4.0 |
| Slot | Eine von zwei Backend-Instanzen auf dem Server |
| Foundry-Brücke | Port im Frontend für Befehle an Foundry VTT über den RealmQuill-Server; Gegenstück ist die Erweiterung „RealmQuill Bridge“ |
| Kopplung | Verbindung eines Benutzers mit einer Foundry-Welt: Code aus RealmQuill, Token in der Erweiterung |
""", ['arc42-12'])

# ---------------------------------------------------------------- write
p, t, b = C['00']
write(p, t, b, ['index'])
for path, title, body, tags in files:
    write(path, title, body, tags)
print(len(files) + 1, 'Dateien')
