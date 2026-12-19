# RealmQuill Bridge (Foundry VTT 12)

Modul für Foundry VTT 12 (geprüft für 12.331). Es verbindet Foundry mit RealmQuill.

## Funktionen

| Funktion | Ohne Verbindung | Mit Verbindung (Foundry im RealmQuill-Fenster) |
|---|---|---|
| Karte importieren (Mauern, Türen, Fenster, Lichter, Raster, Fog of War) | Knopf „RealmQuill-Karte“ im Szenen-Verzeichnis, Dateien aus dem VTT-Export wählen | RealmQuill sendet die Karte direkt |
| Tokens der aktiven Party | – | Ein Akteur (Typ `npc`) und ein Token pro Charakter |
| Spieleransicht | – | Szene aktivieren, Tokens der Party wählen: Sicht der Party mit Fog of War |

## Installation

1. Foundry > „Add-on Modules“ > „Install Module“.
2. Bei „Manifest URL“ eintragen: `https://realmquill.com/downloads/foundry/module.json`, „Install“.
3. In der Welt: „Manage Modules“ > „RealmQuill Bridge“ aktivieren.
4. „Configure Settings“ > „RealmQuill Bridge“ > „Erlaubte RealmQuill-Adressen“ prüfen.

Ohne Internetzugang: die Datei `realmquill-bridge.zip` nach `Data/modules/realmquill-bridge/` entpacken.

## Einbetten in RealmQuill

Foundry 12 verbietet das Einbetten in fremde Fenster (`X-Frame-Options: DENY`). Für die Anzeige in RealmQuill braucht es einen Proxy vor Foundry: lokal `node tools/foundry-module/frame-proxy.mjs`, danach in RealmQuill `http://localhost:30001` eintragen. Der Import ohne Verbindung braucht keinen Proxy.

## Sicherheit

- Befehle nimmt das Modul nur an, wenn Foundry in einem Fenster von RealmQuill läuft, die Adresse in der Liste steht und der angemeldete Benutzer Spielleiter ist.
- Bilder lädt das Modul nach `Data/realmquill/`.

## Entwicklung

- `scripts/protocol.js`, `scripts/placement.js`: reine Funktionen, Tests mit `node --test tools/foundry-module/realmquill-bridge/test/protocol.test.mjs`.
- `scripts/commands.js`: Befehle mit der Foundry-API. Ein neuer Befehl ist eine Funktion in `COMMANDS` und ein Eintrag in `COMMAND` im Frontend (`frontend/src/slices/foundry/usecase/foundryProtocol.js`).
- `scripts/fileImport.js`: Import ohne Verbindung. `scripts/main.js`: Hooks, Nachrichten.
- Paket bauen: `node tools/foundry-module/build.mjs` (schreibt `tools/foundry-module/dist/`), danach beide Dateien nach `/srv/worldquill/assets/downloads/foundry/` kopieren. Für ein Update `version` in `module.json` erhöhen: Foundry zeigt dann „Update“.
