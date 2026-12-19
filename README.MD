# RealmQuill – DnD-Tool für Spielleiter

RealmQuill ist ein webbasiertes Werkzeug für Spielleiter von Dungeons & Dragons (5e).
Der Spielleiter verwaltet damit seine Kampagne: Ortschaften, Fraktionen, Clans, NPCs, Shops, Items, Monster,
Quests, Spielercharaktere, Ruf und Notizen. Während der Sitzung unterstützt das Tool den Kampf, die Karte der
Ortschaft und einen Chat mit den Spielern.

Das Projekt ist aus dem PHP-Prototyp [DnD-WebUI](https://github.com/ElodinderBarde/DnD-WebUI) entstanden.
Es läuft heute als Spring-Boot-Backend mit React-Frontend. Ziel ist ein Online-Server mit mehreren Benutzern:
Jeder Benutzer sieht nur seine eigene Welt.

## Inhalt

- [Funktionen](#funktionen)
- [Seiten](#seiten)
- [User Stories (Übersicht)](#user-stories-übersicht)
- [Technik](#technik)
- [Architektur](#architektur)
- [Projektstruktur](#projektstruktur)
- [Einrichtung](#einrichtung)
- [Konfiguration](#konfiguration)
- [Datenbank](#datenbank)
- [Tests](#tests)
- [Weitere Dokumentation](#weitere-dokumentation)
- [Rechtlicher Hinweis](#rechtlicher-hinweis)

## Funktionen

- **Startseite mit zwei Modi:** Im Modus Rollenspiel zeigt die Startseite die gewählte Ortschaft mit Karte,
  Markierungen, Shops, NPCs und Quests. Im Modus Kampf führt der Spielleiter Initiative, Trefferpunkte und Runden.
- **Welt:** Eine Ansicht nach dem Vorbild von Obsidian. Ein Baum zeigt die ganze Kampagne (Ortschaften nach
  Fraktion, Clans, NPCs, Quests) und die eigenen Notizen. Der Markdown-Editor unterstützt Wiki-Links `[[Titel]]`,
  Hinweisboxen und eine Leseansicht als Pergament. Gelöschte Notizen liegen 24 Stunden im Papierkorb.
- **NPCs:** Liste mit Filtern und Paging, bearbeitbare Detailseite (Aussehen, Persönlichkeit, Werte,
  Aufenthaltsort, Arbeitsplatz).
- **Generator:** Erzeugt zufällige NPCs mit Familie und Stammbaum. Feste Werte bleiben erhalten.
- **Shops und Items:** Shops je Ortschaft mit Sortiment, Mitarbeitern und Kunden; Item-Katalog.
- **Monster:** Monsterliste mit Werten.
- **Clans und Fraktionen:** Clans mit Rollen und Mitgliedern, Fraktionen als politische Einheiten.
- **Quests:** Questboard mit Hauptquest, Questreihen und Status.
- **Spieler:** Import von Charakterbögen (PDF von D&D Beyond oder Link), Partys, Geldbörse, Inventar.
- **Ruf:** Ruf der Gruppe und der Spieler bei Clans und Fraktionen (Skala -1000 bis 1000), Ausbreitung über
  Beziehungen, Verlauf, Beziehungsgraph.
- **Chat:** Die Spieler treten mit dem Handy über einen Code bei (ohne Konto). Der Spielleiter schreibt an alle
  oder an einzelne Spieler. Eine native Android-App für Spieler existiert als eigenes Projekt (`RealmQuillChat`).
- **Themes:** Farben und Hintergrund sind zentral einstellbar. Eigene Themes speichert das Backend je Benutzer.
- **Anmeldung:** JWT-Anmeldung; mit `AUTH_ENABLED=false` lokal abschaltbar.

## Seiten

Jede Seite hat eine eigene README mit Zweck, User Stories, Bedienung, Aufbau, API, Daten, Tests und offenen Punkten.

| Seite | Pfad | Navigation | README |
|---|---|---|---|
| Startseite (Rollenspiel und Kampf) | `/` | Home | [home](frontend/src/slices/home/README.md) |
| Generator | `/generator` | Generator | [generator](frontend/src/slices/generator/README.md) |
| Clans | `/clan` | Clan | [clan](frontend/src/slices/clan/README.md) |
| Monster | `/monster`, `/monster/testsetup` | Monster | [monster](frontend/src/slices/monster/README.md) |
| Shops und Shop-Detail | `/shops`, `/shops/:shopId` | Shops | [shop](frontend/src/slices/shop/README.md) |
| Spieler und Charakter-Detail | `/players`, `/players/:characterId` | Players | [players](frontend/src/slices/players/README.md) |
| Ruf | `/reputation` | Ruf | [reputation](frontend/src/slices/reputation/README.md) |
| Questboard | `/quests` | Questboard | [quest](frontend/src/slices/quest/README.md) |
| NPC-Liste, NPC-Detail, NPC anlegen | `/NpcBoard`, `/npc/:npcId`, `/npc/create` | NPC's | [npc](frontend/src/slices/npc/README.md) |
| Itemboard | `/itemboard` | Itemboard | [item](frontend/src/slices/item/README.md) |
| Welt | `/World` | Welt | [world](frontend/src/slices/world/README.md) |
| Chat-Verwaltung (Spielleiter) | `/chat-manager` | Chat | [chat](frontend/src/slices/chat/README.md) |
| Chat (Spieler, ohne Anmeldung) | `/chat` | keine | [chat](frontend/src/slices/chat/README.md) |
| Info (In Arbeit, Vorschläge und Fehler) | `/info` | Info | [info](frontend/src/slices/info/README.md) |
| Layout der Startseite (ohne eigene Seite) | `/` | Home | [layout](frontend/src/slices/layout/README.md) |
| Notizen | `/notes` | keine | [notes](frontend/src/slices/notes/README.md) |
| Anmeldung | `/login` | keine | [auth](frontend/src/slices/auth/README.md) |
| Einstellungen und Themes | kein Pfad, Zahnrad in der Navbar | Zahnrad | [settings](frontend/src/core/ui/settings/README.md) |
| Fehlerseite | alle unbekannten Pfade | keine | [error](frontend/src/slices/error/README.md) |
| Foundry VTT (Vorbereitung) | kein Pfad, Einstellungen und Knopf in der Navbar | Foundry VTT ▶ (nur bei Verbindung) | [foundry](frontend/src/slices/foundry/README.md) |

## User Stories (Übersicht)

Die einzelnen User Stories mit Status (umgesetzt, teilweise, offen) stehen in der README der jeweiligen Seite.
Die ID zeigt die Seite: zum Beispiel `NPC-3` steht in der NPC-README. Diese Übersicht fasst sie zu Epics zusammen.

| Epic | Als Spielleiter möchte ich ... | Seiten |
|---|---|---|
| Kampagne vorbereiten | ... Ortschaften, Fraktionen, Clans, NPCs und Shops anlegen und verknüpfen, damit meine Welt zusammenhängt. | Welt, NPC, Clan, Shops |
| Wissen festhalten | ... alle Notizen an einem Ort schreiben, verlinken und wiederfinden, damit ich in der Sitzung nichts suche. | Welt, Notizen |
| Spontan improvisieren | ... auf Knopfdruck einen NPC mit Familie erzeugen, damit ich auf unerwartete Fragen der Spieler reagieren kann. | Generator, Welt |
| Sitzung leiten | ... die aktuelle Ortschaft mit Karte, Shops, NPCs und Quests auf einer Seite sehen, damit ich schnell antworte. | Startseite |
| Kampf führen | ... Initiative, Trefferpunkte und Runden verwalten, damit der Kampf flüssig läuft. | Startseite (Kampf), Monster, Spieler |
| Spieler verwalten | ... Charakterbögen importieren und Geld und Inventar führen, damit ich den Stand der Gruppe kenne. | Spieler |
| Folgen zeigen | ... den Ruf der Gruppe bei Clans und Fraktionen ändern und die Ausbreitung sehen, damit Handlungen Folgen haben. | Ruf |
| Handel abbilden | ... Shops mit Sortiment und Preisen führen, damit Einkäufe nachvollziehbar sind. | Shops, Itemboard |
| Geheim kommunizieren | ... einzelnen Spielern private Nachrichten auf das Handy senden, damit Geheimnisse geheim bleiben. | Chat |
| Mehrere Benutzer | ... mich anmelden und nur meine eigene Welt sehen, damit das Tool auf einem Server laufen kann. | Anmeldung, alle |
| Aussehen anpassen | ... Farben und Hintergrund einstellen und speichern, damit das Tool zu meiner Kampagne passt. | Einstellungen |

## Technik

| Ebene | Technologie |
|---|---|
| Backend | Java 21, Spring Boot 3.4, Spring Security mit JWT (jjwt), Spring Data JPA, Lombok, MapStruct |
| Datenbank | MySQL 8.4, Schema `worldquill`, Migrationen mit Flyway |
| API | REST mit JSON unter `/api/...`, Server-Sent Events für den Chat, OpenAPI mit springdoc |
| Import | Apache PDFBox (Charakterbögen) |
| Frontend | React 19, Vite 6, React Router 7, Tailwind CSS 4, shadcn/Radix, GridStack, react-markdown mit remark-gfm |

## Architektur

Backend und Frontend sind getrennte Anwendungen. Die einzige Kopplung ist der HTTP-Vertrag (Pfade und JSON).
Beide folgen Clean Architecture mit vertikalen Slices je Fachbereich und einem gemeinsamen Kern:

- Schichten je Slice: Entity, UseCase, Adapter, Framework, Comproot.
- Abhängigkeitsregel: Framework -> Adapter -> UseCase -> Entity. Eine innere Schicht kennt keine äussere Schicht.
- Backend: Ein Controller ruft nur Interactors auf. Ein Interactor hängt nur von Gateway-Schnittstellen ab.
- Frontend: Nur `core/framework/http/apiClient.js` und die Gateways in `slices/*/framework/api` rufen das Backend auf.

Details: [ARCHITEKTUR.md](ARCHITEKTUR.md). Konvention und Pfade der API: [docs/API.md](docs/API.md).

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `backend/src/main/java/ch/Elodin/RealmQuill/core` | Gemeinsamer Kern: Basistypen, generische Use Cases und Controller, Konfiguration, Security |
| `backend/src/main/java/ch/Elodin/RealmQuill/slices` | Fachbereiche: auth, chat, clan, family, generator, item, monster, notes, npc, player, quest, reputation, shop, theme, world |
| `backend/src/main/resources/db/migration` | Flyway-Migrationen V2 bis V21 |
| `backend/src/test` | Unit-Tests des Backends |
| `backend/database` | SQL-Abzüge der Datenbank und Skripte für Migrationstests (`migration-test/`) |
| `frontend/src/comproot` | App, Router, Navigation |
| `frontend/src/core` | Gemeinsamer Kern: HTTP-Client, generische Hooks, UI-Komponenten, Markdown-Editor, Theme |
| `frontend/src/slices` | Fachbereiche: auth, chat, clan, combat, error, generator, home, item, monster, notes, npc, players, quest, reputation, shop, world |
| `frontend/public` | Karten, Flaggen, NPC-Bilder, Web-Manifest |
| `docs` | Fachliche und technische Dokumentation |
| `deploy` | Server-Betrieb: Docker Compose, Nginx, systemd, Skripte für Einrichtung, Aktualisierung und Sicherung |
| `tools/docs` | Erzeugt die arc42-Codedokumentation (`gen-code-docs.py <Zielordner>`) und prüft ihre Links (`check-doc-links.py`) |
| `tools/endpoints.mjs` | Prüft, ob jeder Aufruf im Frontend einen Endpunkt im Backend hat |
| `install.bat`, `run.bat` | Einrichtung und Start unter Windows |

## Einrichtung

### Voraussetzungen

- Java JDK 21 (zum Beispiel Temurin)
- Node.js 18 oder neuer
- MySQL 8.4
- Maven ist nicht nötig. Das Backend enthält den Maven Wrapper (`mvnw`).

### Datenbank anlegen

1. `install.bat` ausführen. Das Skript prüft Java und Node.js, fragt die Zugangsdaten des MySQL-Root-Benutzers ab,
   legt die Datenbank `worldquill` und den Benutzer `DnD_Tool` an und spielt `backend/database/dnd_2.sql` ein.
2. Danach startet das Skript `run.bat`.
3. Beim ersten Start des Backends führt Flyway alle Migrationen aus. Vor einer neuen Migration: Datenbank sichern.

Hinweis: `install.bat` zeigt das Root-Passwort bei der Eingabe im Klartext.

### Konfiguration anlegen

`.env.example` nach `.env` kopieren und die Werte setzen (siehe [Konfiguration](#konfiguration)).
`.env` nie einchecken. Auf einem Server die Werte als Umgebungsvariablen setzen.

### Starten

`run.bat` startet Backend und Frontend in zwei Fenstern. Alternativ einzeln:

```bash
cd backend
./mvnw spring-boot:run
# Backend: http://localhost:8081, API-Dokumentation: http://localhost:8081/swagger-ui.html
```

```bash
cd frontend
npm install
npm run dev
# Frontend: http://localhost:5173
```

Das Frontend liest die Adresse des Backends aus `VITE_API_BASE_URL` (Vorlage: `frontend/.env.example`).
Ein leerer Wert leitet die Aufrufe über den Vite-Proxy (`VITE_PROXY_TARGET`) an das Backend.
Der Produktions-Build (`npm run build`) verwendet relative Pfade (`frontend/.env.production`).

### Server

Einrichtung, Aktualisierung und Sicherung auf dem Server: [deploy/README.md](deploy/README.md).
Die Ersteinrichtung startet ein Skript auf dem PC: `bash deploy/scripts/install-from-local.sh`.

## Konfiguration

Das Backend liest die Werte aus Umgebungsvariablen oder aus `.env` im Projekt- oder Backend-Ordner.

| Variable | Zweck | Standardwert |
|---|---|---|
| `SERVER_PORT` | Port des Backends | `8081` |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Verbindung zur Datenbank | siehe `application.properties` |
| `AUTH_ENABLED` | Anmeldung ein oder aus | `true` |
| `DEFAULT_USER_PASSWORD` | Passwort des Default-Benutzers beim ersten Start | leer |
| `REGISTRATION_CODE` | Code, den neue Benutzer bei der Registrierung eingeben (Beta-Tester). Leer: Registrierung geschlossen | leer |
| `JWT_SECRET` | Schlüssel für JWT, mindestens 256 Bit, Base64 | kein Standardwert |
| `JWT_EXPIRATION` | Gültigkeit eines Tokens in Millisekunden | `86400000` (24 Stunden) |
| `CORS_ALLOWED_ORIGINS` | Erlaubte Adressen des Frontends | lokale Vite-Ports |
| `IMAGE_DIRECTORY` | Ablage für hochgeladene Bilder | `./data/images` |
| `SOURCE_BOOKS_DIRECTORY` | Ablage für Quellbücher | `./data/source-books` |
| `SOURCE_ACCESS_FILE` | JSON-Datei: welcher Benutzer welche Quellbücher sieht (Monster, Items, PDF). Admin und Betrieb ohne Login sehen alles | `./data/source-access.json` |
| `NOTES_TRASH_RETENTION` | Aufbewahrung im Papierkorb der Notizen | `PT24H` |
| `PORTRAIT_PROVIDER` | Anbieter für KI-Porträts | `none` |
| `UPLOAD_MAX_FILE_SIZE` | Maximale Grösse eines Uploads | `10MB` |

Passwörter speichert das Backend nur als Hash. Geheimnisse stehen nie im Code.
Das Profil `local` (`spring.profiles.active=local`) verwendet eine lokale MySQL auf Port 3309.

## Datenbank

MySQL 8.4, Schema `worldquill`, Zeichensatz `utf8mb4`. Flyway verwaltet alle Änderungen am Schema.
Jede Tabelle mit Weltdaten hat eine Spalte `owner_id`: Jeder Benutzer sieht nur seine Daten.
Die Liste der Migrationen und die Regeln stehen in [docs/DATENBANK.md](docs/DATENBANK.md).

## Tests

- Backend-Unit-Tests: `cd backend && ./mvnw test`.
- Migrationstests mit Docker (nur synthetische Daten, MySQL auf Port 33999, Backend auf Port 18081):
  `backend/database/migration-test/run-migration-test.sh` sowie die Skripte für Generator, Spieler, Ruf,
  Mandanten und Papierkorb im selben Ordner. Ausführen mit Git Bash aus dem Projektordner.
- Vertrag zwischen Frontend und Backend: `node tools/endpoints.mjs .`

## Weitere Dokumentation

> **Regel:** Jede Codeänderung passt auch die Dokumentation an: Slice-README, betroffene Dateien in `docs/` und die arc42-Codedokumentation (`tools/docs/gen-code-docs.py`).

| Datei | Inhalt |
|---|---|
| [ARCHITEKTUR.md](ARCHITEKTUR.md) | Schichten, Regeln, umgesetzte Bausteine |
| [docs/API.md](docs/API.md) | Namenskonvention und Pfade der REST-API, Paging |
| [docs/DATENBANK.md](docs/DATENBANK.md) | Flyway, Migrationen, Sicherung |
| [docs/KAMPF.md](docs/KAMPF.md) | Kampfmodus der Startseite |
| [docs/KARTE.md](docs/KARTE.md) | Karte mit Markierungen |
| [docs/CHAT.md](docs/CHAT.md) | Spiel-Chat für das Handy |
| [docs/REFACTORING.md](docs/REFACTORING.md) | Offene Vorschläge für Refactorings |
| [deploy/README.md](deploy/README.md) | Server-Betrieb: Aufbau, Skripte, Sicherung, Fehlersuche |

## Autor und Lizenz

Autor: Elodin (GitHub: [ElodinderBarde](https://github.com/ElodinderBarde)).
Eine Lizenz ist noch nicht festgelegt. Das Projekt ist aktuell für die private Nutzung bestimmt.

## Rechtlicher Hinweis

Dieses Tool verwendet Teile des **Dungeons & Dragons 5e System Reference Document (SRD 5.1)** von
**Wizards of the Coast** unter der **Creative Commons Attribution 4.0 International License (CC-BY-4.0)**.
[SRD 5.1](https://dnd.wizards.com/resources/systems-reference-document)

Alle Rechte an Dungeons & Dragons und den zugehörigen Namen, Marken, Welten und Charakteren bleiben bei
Wizards of the Coast. Dieses Projekt ist ein inoffizielles Fanprojekt ohne Verbindung zu Wizards of the Coast.
