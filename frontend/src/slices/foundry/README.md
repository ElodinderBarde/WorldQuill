# Foundry VTT (Einstellungen > Foundry VTT, Knopf in der Navigationsleiste)

Verwandte Dateien: Foundry-Modul `tools/foundry-module/realmquill-bridge`, [Architektur](../../../../ARCHITEKTUR.md).

## Zweck

RealmQuill zeigt Foundry VTT im selben Browserfenster. Ein Knopf in der Navigationsleiste wechselt ohne Laden zwischen RealmQuill und Foundry. Über eine Schnittstelle sendet RealmQuill Befehle an Foundry. Ziel: Spielleiter und Spieler arbeiten mit einem Werkzeug. Stand: Vorbereitung. Die Use Cases der Steuerung folgen in der Planungsphase.

## User Stories

| ID | Als Spielleiter möchte ich ... | Status |
|---|---|---|
| FOUNDRY-1 | ... die Foundry-Verbindung in den Einstellungen mit einer Checkbox ein- und ausschalten. | umgesetzt |
| FOUNDRY-2 | ... die Verbindung in den Einstellungen herstellen (Adresse, Verbinden, Trennen, Status). | umgesetzt |
| FOUNDRY-3 | ... bei aktiver Verbindung mit einem Knopf in der Navigationsleiste zwischen RealmQuill und Foundry wechseln. Ohne Verbindung ist der Knopf nicht sichtbar. | umgesetzt |
| FOUNDRY-4 | ... beim Wechsel keine Ladezeit haben (keine neue Seite). | umgesetzt |
| FOUNDRY-5 | ... dass die Verbindung bleibt, egal ob Foundry gezeigt oder ausgeblendet ist. | umgesetzt |
| FOUNDRY-6 | ... Foundry aus RealmQuill steuern. | teilweise (Szene, Tokens, Spieleransicht; weitere Use Cases folgen) |
| FOUNDRY-7 | ... eine Karte mit Mauern, Türen, Fenstern und Lichtern als Datei für Foundry und Universal VTT exportieren, auch ohne Verbindung. | umgesetzt (Kartenliste, siehe `docs/MAP_MAKER.md`) |
| FOUNDRY-8 | ... auf der grossen Karte mit „Spieleransicht“ die Karte an Foundry senden und wie die Spieler sehen (Fog of War). | umgesetzt |
| FOUNDRY-9 | ... dass jeder Charakter der aktiven Party automatisch einen Token erhält. | umgesetzt |

## Bedienung

1. Zahnrad > „Alle Einstellungen …“ > Reiter „Foundry VTT“.
2. „Foundry-Verbindung verwenden“ einschalten, Adresse eingeben (zum Beispiel `http://localhost:30000`), „Verbinden“.
3. Der Status zeigt „Verbunden“ (mit Erweiterung). Ohne Erweiterung erscheint nach 90 Sekunden die Anleitung zur Installation, Foundry wird nicht angezeigt.
4. Rechts neben den Gruppen der Navigationsleiste erscheint „Foundry VTT ▶“, während des Verbindens mit einem Ladekreis. Der Knopf wechselt die Ansicht.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `usecase/foundryProtocol.js` | Nachrichtenformat, Befehle, Prüfung der Adresse (rein, getestet) |
| `usecase/foundrySettings.js` | Schalter und Adresse im Browser (`rq.foundry.v1`), kleiner Store |
| `usecase/foundryContext.js` | Context, `FOUNDRY_VIEW`, `useFoundry`, `useFoundrySettings` |
| `adapter/postMessageFoundryBridge.js` | Port „Foundry-Brücke“ über `postMessage`: Handshake, Befehle mit Antwort, Ereignisse, Zeitlimit (getestet) |
| `ui/FoundryProvider.jsx` | Zustand der Verbindung für die ganze App |
| `ui/FoundryHost.jsx` | `iframe` mit Foundry unter der Navigationsleiste |
| `ui/FoundryNavButton.jsx` | Knopf in der Navigationsleiste (`Navbar` Prop `afterLinks`) |
| `ui/FoundrySettingsPanel.jsx` | Reiter in den Einstellungen |

Entscheidungen:
- Das `iframe` bleibt in der Seite, solange die Verbindung offen ist. Ausgeblendet wird es mit `visibility: hidden`, nicht mit `display: none`. So behält Foundry Grösse, Canvas und Socket. Der Wechsel lädt nichts.
- Die Einstellungen liegen im Browser, nicht in der Datenbank: Die Adresse hängt oft vom Gerät ab (`localhost`).
- Die Brücke ist ein Port. Ein späterer Adapter (zum Beispiel WebSocket über das Backend, für Foundry in einem eigenen Fenster) bietet dieselben Funktionen.

## Spieleransicht (grosse Karte)

Knopf „Spieleransicht (Foundry)“ in der Werkzeugleiste der grossen Karte (Startseite). Sichtbar nur mit Verbindung zum Modul und mit einer Map-Maker-Karte. Komposition in `comproot/FoundryPlayerViewButton.jsx` (Kartenexport, Spieler, Brücke); `LocationMap` erhält ihn über `renderWorkspaceAction`.

1. `importScene`: Export der Karte (wie die Datei) mit Bild. Das Modul lädt das Bild nach `Data/realmquill/`, legt die Szene an oder ersetzt Mauern, Lichter und Einstellungen der Szene derselben Karte (Flag `realmquill.mapId`).
2. `syncPartyTokens`: Jeder Charakter der aktiven Party erhält einen verknüpften Akteur vom Typ `npc` (Flag `realmquill.characterId`, Sicht an, freundlich) und einen Token in der Mitte der Szene. Ohne aktive Party: keine Tokens. Vorhandene Akteure und Tokens bleiben.
3. `playerView` mit `on: true`: Szene für alle aktivieren, ansehen und die Party-Tokens auswählen. Der Spielleiter sieht damit mit der Sicht der Party (Fog of War von Foundry). RealmQuill wechselt zur Foundry-Ansicht. Ein zweiter Klick (`on: false`) gibt die Tokens frei.

Entscheidung: RealmQuill hat keinen eigenen Fog of War; die Spieleransicht nutzt den von Foundry.

## Protokoll

Nachricht: `{ protocol: 'realmquill-foundry', version: 1, type, requestId, payload }`.

| Typ | Richtung | Inhalt |
|---|---|---|
| `hello` | RealmQuill → Foundry | Start des Handshakes, jede Sekunde, höchstens 10-mal |
| `ready` | Foundry → RealmQuill | `{ foundryVersion, world, user, moduleVersion }` |
| `command` | RealmQuill → Foundry | `{ command, args }` mit `requestId` |
| `result` | Foundry → RealmQuill | `{ ok, value }` oder `{ ok: false, error }`, gleiche `requestId` |
| `event` | Foundry → RealmQuill | `{ event, data }`, zum Beispiel `sceneChanged` |

Sicherheit: RealmQuill nimmt nur Nachrichten vom Origin der eingestellten Adresse und aus dem eigenen `iframe` an. Das Modul nimmt nur Nachrichten von den Adressen in seiner Einstellung „Erlaubte RealmQuill-Adressen“ an.

## Foundry-Modul

Ordner `tools/foundry-module/realmquill-bridge`, Version 0.2.0, Foundry 12 (geprüft für 12.331 nur gegen die Dokumentation). Beschreibung, Installation und Entwicklung: `tools/foundry-module/realmquill-bridge/README.md`.

- Installation in Foundry mit der Manifest-URL `https://realmquill.com/downloads/foundry/module.json`.
- Paket bauen: `node tools/foundry-module/build.mjs`, danach `dist/module.json` und `dist/realmquill-bridge.zip` nach `/srv/worldquill/assets/downloads/foundry/` kopieren.
- Befehle nur für den Spielleiter, nur im Fenster von RealmQuill, nur von erlaubten Adressen.
- Ohne Verbindung: Knopf „RealmQuill-Karte“ im Szenen-Verzeichnis importiert die Dateien des VTT-Exports.
- Ein neuer Befehl ist eine Funktion in `COMMANDS` (`scripts/commands.js`) und ein Eintrag in `COMMAND` (`foundryProtocol.js`).

## Voraussetzungen und Grenzen

- Der Browser blockiert ein `iframe` auf `http`, wenn RealmQuill über `https` läuft. Für `realmquill.com` braucht Foundry `https`.
- **Foundry 12 sendet auf jeder Seite `X-Frame-Options: DENY`** (geprüft mit 12.331 lokal). Der Browser zeigt Foundry darum in keinem `iframe`. Lösung: ein Proxy vor Foundry entfernt den Header und erlaubt das Einbetten nur für RealmQuill (`Content-Security-Policy: frame-ancestors`).
  - Lokal: `node tools/foundry-module/frame-proxy.mjs` (Standard: Port 30001 → `http://localhost:30000`, erlaubt `http://localhost:5173` und `https://realmquill.com`; Optionen `--target`, `--port`, `--allow`). In RealmQuill `http://localhost:30001` eintragen. HTTP und WebSocket gehen durch (geprüft).
  - Server oder eigener Reverse Proxy (Nginx): `proxy_hide_header X-Frame-Options;` und `add_header Content-Security-Policy "frame-ancestors https://realmquill.com";` im Block von Foundry, dazu die WebSocket-Weiterleitung (`Upgrade`, `Connection`).
  - Ohne Erweiterung gibt es keine Anzeige. Während des Verbindens zeigt das Fenster Foundry nur für die Anmeldung (die Erweiterung läuft erst in der Welt). RealmQuill sendet 90 Sekunden lang alle 2 Sekunden ein hello. Ohne Antwort schliesst RealmQuill das Fenster und zeigt die Schritt-für-Schritt-Anleitung zur Installation (`FoundryInstallGuide.jsx`, Dialog und Reiter in den Einstellungen). Ein gesperrtes Fenster (X-Frame-Options) sieht für RealmQuill gleich aus wie eine fehlende Erweiterung.
- Foundry im `iframe` setzt eigene Cookies (Anmeldung in Foundry). Browser mit strengem Schutz vor Drittanbieter-Cookies können das blockieren, wenn Foundry auf einer anderen Domain läuft.

## Tests

`foundryProtocol.test.js` (3), `postMessageFoundryBridge.test.js` (3), `partyTokens.test.js` (2), Modul `tools/foundry-module/realmquill-bridge/test/protocol.test.mjs` (4, im Skript `npm test`); Export: `maps/usecase/vtt/vttExport.test.js` (5).

## Offene Punkte

- Use Cases der Steuerung (Planungsphase).
- Feature-Flag für Tester.
- Test mit einem echten Foundry-Server und im Browser.
