# RealmQuill Bridge (Foundry VTT 12)

Modul für Foundry VTT 12 (geprüft für 12.331). Es verbindet Foundry mit RealmQuill.

## Funktionen

| Funktion | Ohne Kopplung | Mit Kopplung |
|---|---|---|
| Karte importieren (Mauern, Türen, Fenster, Lichter, Raster, Fog of War) | Knopf „RealmQuill-Karte“ im Szenen-Verzeichnis, Dateien aus dem VTT-Export wählen | RealmQuill sendet die Karte direkt |
| Tokens der aktiven Party | – | Ein Akteur (Typ `npc`) und ein Token pro Charakter |
| Spieleransicht | – | Szene aktivieren, Tokens der Party wählen: Sicht der Party mit Fog of War |

## Funktionsweise

Die Erweiterung verbindet sich aus dem Browser des Spielleiters mit dem RealmQuill-Server (Server-Sent Events über `fetch`, Token im Header `X-Foundry-Token`). RealmQuill muss Foundry nicht erreichen. Foundry darf überall laufen: eigener Server, Anbieter, zu Hause. Kein Einbetten, kein Proxy, http oder https egal.

## Installation

1. Foundry > „Add-on Modules“ > „Install Module“.
2. Bei „Manifest URL“ eintragen: `https://realmquill.com/downloads/foundry/module.json`, „Install“.
3. In der Welt als Spielleiter: „Manage Modules“ > „RealmQuill Bridge“ aktivieren.
4. In RealmQuill: Einstellungen > Foundry VTT > „Code erzeugen“.
5. In Foundry: Szenen-Verzeichnis (rechte Seitenleiste) > „Mit RealmQuill koppeln“ oder „Configure Settings“ > „RealmQuill Bridge“ > „Koppeln“, Code eingeben. Ohne Kopplung zeigt Foundry beim Start einen Hinweis.

Ohne Internetzugang: die Datei `realmquill-bridge.zip` nach `Data/modules/realmquill-bridge/` entpacken.

## Sicherheit

- Der Code gilt 10 Minuten und nur einmal. Das Token speichert RealmQuill nur als SHA-256-Hash. Eine neue Kopplung macht das alte Token ungültig.
- Das Token liegt in Foundry in einer Client-Einstellung (nur im Browser des Spielleiters). Welt-Einstellungen sieht jeder Spieler.
- Nur ein angemeldeter Spielleiter verbindet sich. Spieler können über RealmQuill keine Szenen ändern.
- Bilder lädt das Modul nach `Data/realmquill/`.

## Entwicklung

- `scripts/protocol.js` (Adresse, SSE-Parser, Wartezeit), `scripts/placement.js`: reine Funktionen, Tests mit `node --test tools/foundry-module/realmquill-bridge/test/protocol.test.mjs`.
- `scripts/commands.js`: Befehle mit der Foundry-API. Ein neuer Befehl ist eine Funktion in `COMMANDS` und ein Eintrag in `COMMAND` im Frontend (`frontend/src/slices/foundry/usecase/foundryProtocol.js`).
- `scripts/relay.js`: Verbindung zu RealmQuill. `scripts/pairDialog.js`: Kopplung. `scripts/fileImport.js`: Import ohne Kopplung. `scripts/main.js`: Einstellungen, Hooks.
- Lokal testen: im Dialog „Koppeln“ als Adresse `http://localhost:5173` eintragen (Vite leitet `/api` an das Backend).
- Paket bauen: `node tools/foundry-module/build.mjs` (schreibt `tools/foundry-module/dist/`), danach beide Dateien nach `/srv/worldquill/assets/downloads/foundry/` kopieren. Für ein Update `version` in `module.json` erhöhen: Foundry zeigt dann „Update“.
