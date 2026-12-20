# Foundry VTT (Einstellungen > Foundry VTT, Knopf in der Navigationsleiste)

Steuert Foundry VTT aus RealmQuill über den RealmQuill-Server. Die Erweiterung «RealmQuill Bridge» in Foundry baut die Verbindung auf.

## Zweck

Der Spielleiter bereitet in RealmQuill vor und spielt in Foundry. RealmQuill sendet Karten als Szene, setzt Tokens der Party und zeigt die Spieleransicht. Das funktioniert online und ohne technische Einrichtung: Foundry darf auf jedem Server laufen (eigener Server, Anbieter, zu Hause), mit http oder https.

## User Stories

| ID | Als Spielleiter möchte ich ... | Stand |
|---|---|---|
| FOUNDRY-1 | ... die Foundry-Verbindung in den Einstellungen mit einer Checkbox ein- und ausschalten. | umgesetzt |
| FOUNDRY-2 | ... Foundry einmal mit einem Code koppeln und den Status sehen. | umgesetzt |
| FOUNDRY-3 | ... mit einem Knopf in der Navigationsleiste das Foundry-Fenster öffnen. Ohne Kopplung ist der Knopf nicht sichtbar. | umgesetzt (eigenes Fenster statt Einbetten, siehe Entscheidung) |
| FOUNDRY-4 | ... beim Wechsel keine Ladezeit haben. | umgesetzt (das Fenster bleibt offen, der Knopf holt es nach vorne) |
| FOUNDRY-5 | ... dass die Verbindung bleibt, egal ob Foundry offen oder minimiert ist. | umgesetzt |
| FOUNDRY-6 | ... Foundry aus RealmQuill steuern. | teilweise (Szene, Tokens, Spieleransicht; weitere Use Cases folgen) |
| FOUNDRY-7 | ... eine Karte mit Mauern, Türen, Fenstern und Lichtern als Datei für Foundry und Universal VTT exportieren, auch ohne Verbindung. | umgesetzt (Kartenliste, siehe `docs/MAP_MAKER.md`) |
| FOUNDRY-8 | ... auf der grossen Karte mit „Spieleransicht“ die Karte an Foundry senden und wie die Spieler sehen (Fog of War). | umgesetzt |
| FOUNDRY-9 | ... dass jeder Charakter der aktiven Party automatisch einen Token erhält. | umgesetzt |
| FOUNDRY-10 | ... eine Schritt-für-Schritt-Anleitung für Installation und Kopplung. | umgesetzt |

## Bedienung

1. Einstellungen > Foundry VTT > „Foundry-Verbindung verwenden“.
2. Status „Nicht gekoppelt“: Die Anleitung erscheint. Erweiterung installieren, „Code erzeugen“, Code in Foundry unter „Configure Settings“ > „RealmQuill Bridge“ > „Koppeln“ eingeben.
3. Eine Adresse `https://localhost…` öffnet RealmQuill als `http://localhost…` (ein lokales Foundry hat kein Zertifikat). Die Adresse von Foundry meldet die Erweiterung selbst (`foundryUrl`). Ein eigener Eintrag in den Einstellungen hat Vorrang, z. B. wenn die Spieler eine andere Adresse nutzen.
4. Foundry öffnen und als Spielleiter anmelden. Status „Verbunden“. Bis dahin dreht sich im Knopf „Foundry VTT ↗“ ein Ladekreis.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `adapter/relayFoundryBridge.js` | Port „Foundry-Brücke“: Status alle 5 s vom Server, Befehle per HTTP, Bilder vorher als Datei |
| `framework/api/foundryGateway.js` | Aufrufe `/api/foundry/*` |
| `usecase/foundryProtocol.js` | Befehlsnamen, Prüfung der Foundry-Adresse |
| `usecase/foundrySettings.js` | Schalter und Foundry-Adresse im Browser (`rq.foundry.v1`) |
| `usecase/foundryModule.js` | Manifest-URL der Erweiterung |
| `usecase/partyTokens.js` | Charaktere der aktiven Party als Token-Daten |
| `ui/FoundryProvider.jsx` | Zustand für die ganze App, öffnet das Foundry-Fenster (Name `realmquill-foundry`) |
| `ui/FoundryNavButton.jsx`, `ui/FoundrySettingsPanel.jsx`, `ui/FoundryInstallGuide.jsx` | Knopf, Einstellungen, Anleitung |
| `comproot/FoundryPlayerViewButton.jsx` | Spieleransicht der grossen Karte |

Backend: Slice `slices/foundry` (Java), `FoundryRelayInteractor`. Erweiterung: `tools/foundry-module/realmquill-bridge`.

## Ablauf der Verbindung

1. RealmQuill `POST /api/foundry/pairing`: Code (8 Zeichen, 10 Minuten, nur einmal gültig, nur im Speicher).
2. Erweiterung `POST /api/foundry-relay/pair { code, world }`: Token. Die Tabelle `foundry_link` speichert nur den SHA-256-Hash, ein Eintrag pro Benutzer. Eine neue Kopplung ersetzt die alte.
3. Erweiterung `GET /api/foundry-relay/stream` (Header `X-Foundry-Token`): Push-Kanal (SSE), Herzschlag alle 25 s, Wiederverbinden nach 2 bis 30 s. Eine neue Verbindung ersetzt die alte.
4. RealmQuill `POST /api/foundry/commands { command, args }`: Der Server sendet den Befehl mit `requestId` über den Kanal und wartet bis 60 s auf `POST /api/foundry-relay/results`.
5. Bilder: RealmQuill `POST /api/foundry/files`, der Befehl enthält nur `fileId`. Die Erweiterung lädt `GET /api/foundry-relay/files/{id}`. Die Datei bleibt 10 Minuten im Speicher.

Fehler: 403 Kopplung ungültig, 409 Foundry nicht verbunden, 422 Fehler in Foundry, 504 keine Antwort. CORS: `/api/foundry-relay/**` für jede Adresse, ohne Cookies.

## Spieleransicht (grosse Karte)

Knopf „Spieleransicht (Foundry)“ in der Werkzeugleiste der grossen Karte (Startseite). Sichtbar nur mit Verbindung und mit einer Map-Maker-Karte. Komposition in `comproot/FoundryPlayerViewButton.jsx`; `LocationMap` erhält ihn über `renderWorkspaceAction`.

1. `importScene`: Export der Karte mit Bild. Die Erweiterung lädt das Bild nach `Data/realmquill/`, legt die Szene an oder ersetzt Mauern, Lichter und Einstellungen der Szene derselben Karte (Flag `realmquill.mapId`).
2. `syncPartyTokens`: Jeder Charakter der aktiven Party erhält einen verknüpften Akteur vom Typ `npc` (Flag `realmquill.characterId`) und einen Token auf einem freien Feld.
3. `playerView` mit `on: true`: Szene aktivieren und die Party-Tokens auswählen (Fog of War von Foundry). RealmQuill öffnet das Foundry-Fenster. Ein zweiter Klick gibt die Tokens frei.

## Entscheidungen

- Kein eingebettetes Fenster: Foundry 12 sendet `X-Frame-Options: DENY`, dazu kommen Mixed Content (https/http) und das Cookie mit `SameSite=Strict`. Für Benutzer ohne Informatikkenntnisse nicht lösbar. Foundry läuft darum in einem eigenen Fenster.
- Verbindung über den Server statt `postMessage`: Foundry darf in jedem Fenster, Tab oder Gerät offen sein.
- Server-Sent Events wie beim Chat statt WebSocket: keine neue Bibliothek, Nginx-Regel wie beim Chat.
- Offene Befehle, Codes und Bilder nur im Speicher: Ein Neustart des Backends beendet sie, die Kopplung bleibt. Mit mehreren Backend-Instanzen funktioniert das nicht (heute eine Instanz pro Slot).
- RealmQuill hat keinen eigenen Fog of War; die Spieleransicht nutzt den von Foundry.

## Tests

Frontend: `relayFoundryBridge.test.js` (3), `foundryProtocol.test.js` (1), `partyTokens.test.js` (2), Erweiterung `tools/foundry-module/realmquill-bridge/test/protocol.test.mjs` (5, im Skript `npm test`); Export: `maps/usecase/vtt/vttExport.test.js` (5). Backend: `FoundryRelayInteractorTest` (8).

## Offene Punkte

- Use Cases der Steuerung (Planungsphase).
- Test mit einem echten Foundry-Server, im Browser und über Nginx (SSE).
- Status per Push statt alle 5 s, falls die Last stört.
