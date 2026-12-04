# Spiel-Chat (Handy)

Einfacher Chat für die Spielrunde. Die Spieler brauchen kein Benutzerkonto.

## Ablauf

1. Der Spielleiter öffnet in der App **Chat** (`/chat-manager`) einen Chatraum, zum Beispiel "Sitzung 12".
   Die App zeigt einen Code mit 6 Zeichen und einen Link (`/chat?code=...`).
2. Die Spieler öffnen auf dem Handy `/chat` (oder den Link) und geben Code und Namen ein.
   Der Name ist je Raum eindeutig. Das Handy merkt sich den Zugang; nach dem Neuladen ist der Raum wieder offen.
3. Jeder schreibt an **alle** oder an ausgewählte Teilnehmer (private Nachricht). Nur Absender und Empfänger
   sehen eine private Nachricht.
4. Nur der Spielleiter sendet **Bilder** (Karten, NPC-Bilder; PNG, JPEG, WebP, max. 8 MB), an alle oder an
   ausgewählte Spieler. Ein Tippen auf das Bild zeigt es gross.
5. **Schliessen** beendet den Raum: Danach kommt niemand mehr hinein, und alte Zugänge gelten nicht mehr.

"Zum Startbildschirm hinzufügen" auf dem Handy legt den Chat als Verknüpfung an (`manifest.webmanifest`, Start `/chat`).

## Android-App

Für die Spieler gibt es eine native Android-App, ein eigenes Projekt `RealmQuillChat` (Android Studio).
Sie spricht direkt mit dem Backend (Port 8081) und braucht Vite nicht. Sie hält die Verbindung auch im
Hintergrund und meldet neue Nachrichten als Benachrichtigung. Einrichtung und Test: `RealmQuillChat/README.md`.

## Handys im Heimnetz verbinden

Die Handys rufen das Frontend über die IP-Adresse des PCs auf, nicht über `localhost`.

- Entwicklung: `npm run dev -- --host` und in `frontend/.env` `VITE_API_BASE_URL=` leer lassen.
  Die Anfragen laufen dann über den Proxy von Vite zum Backend (`VITE_PROXY_TARGET`).
  Auf dem Handy: `http://<IP des PCs>:5173/chat`.
- Die Windows-Firewall muss den Port für das private Netz erlauben.
- Für Spiele über das Internet: HTTPS und ein Server (siehe Online-Ziel); der Chat braucht dafür keine Änderung.

## Technik

- Backend-Slice `chat`: `ChatInteractor` (Raum, Beitritt, Nachrichten, Bilder), Tabellen aus V14.
- Zugang der Spieler: ein zufälliger Token (32 Byte). Die Datenbank speichert nur den SHA-256-Hash. Der Token
  steht im Header `X-Chat-Token`; nur die Push-Verbindung nimmt ihn als Parameter, weil `EventSource` keine Header
  senden kann.
- Push: Server-Sent Events (`/api/chat/public/stream`). Nach einer Unterbrechung verbindet der Browser neu und
  lädt die verpassten Nachrichten (ab der letzten ID). Gesendet wird erst nach dem Commit.
  Alle 25 Sekunden sendet der Server einen Kommentar (`:ping`). Daran erkennt ein Handy eine tote Verbindung,
  zum Beispiel nach einem WLAN-Wechsel. Die Android-App verbindet nach 60 Sekunden ohne Daten neu.
- Ohne Header `X-Chat-Token` antworten die Token-Endpunkte mit 401.
- Bilder: über den Port `ImageStorage` (Ordner `app.images.directory`). Jeder Teilnehmer sieht nur die Bilder,
  die er sehen darf.

## Bild aus jeder Seite senden

- Rechtsklick auf ein Bild einer DM-Seite (nicht `/chat`): Menü "Bild an Chat senden". Der Dialog zeigt die offenen
  Räume, die Spieler (keine Auswahl = an alle) und einen Bildtext.
- Shift + Rechtsklick zeigt das Menü des Browsers. Eine Komponente mit eigenem Kontextmenü ruft `preventDefault`
  auf; dann bleibt das Chat-Menü zu.
- Nur PNG, JPEG und WebP. Andere Formate (zum Beispiel SVG-Flaggen) lehnt der Dialog ab.
- Die Endpunkte arbeiten mit dem Login, nicht mit dem DM-Token. Grund: `game-master-access` erzeugt einen neuen
  Token, und eine offene Chat-Manager-Seite würde dann die Verbindung verlieren.

## Support-Nachrichten

Die Chat-Seite (`/chat-manager`) hat rechts die Kachel "Support-Nachrichten". Dort schreibt der Betreiber (ADMIN)
einem Benutzer, zum Beispiel eine Rückfrage zu einer Meldung, und der Benutzer antwortet. Das ist kein Spiel-Chat:
Es braucht ein Benutzerkonto, die Nachrichten bleiben gespeichert (Tabelle `support_message`, V42), und es gibt keine
Push-Verbindung. Die Navigation zeigt "✉ n" bei ungelesenen Nachrichten (Abfrage jede Minute).
Details: `frontend/src/slices/support/README.md`.

## Schnittstellen

| Endpunkt | Zugang | Zweck |
|---|---|---|
| `GET/POST /api/chat/sessions` | Login (DM) | eigene Räume; `POST { name }` öffnet einen Raum (Antwort mit Code und DM-Token) |
| `POST /api/chat/sessions/{id}/game-master-access` | Login | neuer DM-Token (der alte gilt nicht mehr) |
| `PUT /api/chat/sessions/{id}/closed` | Login | Raum schliessen |
| `GET /api/chat/sessions/{id}/participants` | Login | Teilnehmer eines eigenen offenen Raums |
| `POST /api/chat/sessions/{id}/images` | Login | Bild als DM in einen eigenen offenen Raum: Multipart `file`, `caption`, `recipientIds` (max. 8 MB) |
| `POST /api/chat/public/join` | offen | `{ code, name }`, Antwort mit Token |
| `GET /api/chat/public/me` | Token | Raum und Teilnehmer |
| `GET /api/chat/public/messages?after=` | Token | sichtbare Nachrichten ab ID |
| `POST /api/chat/public/messages` | Token | `{ text, recipientIds }` (leer = an alle) |
| `POST /api/chat/public/images` | Token (DM) | Multipart `file`, `caption`, `recipientIds` |
| `GET /api/chat/public/images/{key}` | Token | Bild, falls sichtbar |
| `GET /api/chat/public/stream?token=` | Token | Push (Ereignis `message`) |
