# Spiel-Chat (Handy)

Einfacher Chat für die Spielrunde. Die Spieler brauchen kein Benutzerkonto.

## Ablauf

1. Der Spielleiter öffnet in der App **Chat** (`/chat-manager`) einen Chatraum, zum Beispiel "Sitzung 12".
   Die App zeigt einen Code mit 6 Zeichen und einen Link (`/chat?code=...`).
2. Die Spieler öffnen auf dem Handy `/chat` (oder den Link) und geben Code und Namen ein.
   Der Name ist je Raum eindeutig. Das Handy merkt sich den Zugang; nach dem Neuladen ist der Raum wieder offen.
   Neue Teilnehmer sehen die öffentlichen Nachrichten erst ab ihrem Beitritt. Der Spielleiter kann ihnen den
   älteren Verlauf freigeben ("Teilnehmer" > "Verlauf freigeben").
3. Jeder schreibt an **alle** oder an ausgewählte Teilnehmer (private Nachricht). Nur Absender und Empfänger
   sehen eine private Nachricht.
4. Nur der Spielleiter sendet **Bilder** (Karten, NPC-Bilder; PNG, JPEG, WebP, max. 8 MB), an alle oder an
   ausgewählte Spieler. Ein Tippen auf das Bild zeigt es gross.
5. **Verlassen** (Spieler) gibt den Namen frei. Wer später mit Code und demselben Namen beitritt, ist wieder derselbe
   Teilnehmer, mit seinen privaten Nachrichten. Wer die App löscht, ohne vorher zu verlassen, bleibt aktiv, und
   sein Name bleibt belegt: Der Spielleiter entfernt ihn dann, danach geht der Beitritt mit demselben Namen.
   Risiko: Wer den Code kennt, kann einen freien Namen übernehmen.
6. **Entfernen** (Spielleiter, "Teilnehmer" > "Entfernen") beendet den Zugang eines Spielers sofort. Mit dem Code
   kann er wieder beitreten, dann wie ein neuer Teilnehmer (Verlauf ab dem neuen Beitritt). Wer dauerhaft draussen
   bleiben soll: Raum schliessen und einen neuen öffnen.
7. **Schliessen** beendet den Raum: Danach kommt niemand mehr hinein, und alte Zugänge gelten nicht mehr.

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
- Der Spielleiter arbeitet mit dem DM-Token (Seite `/chat-manager`) oder mit dem Login (`/api/chat/sessions/{id}/...`,
  Android-App RealmQuillWorld). Der Login-Weg erzeugt kein neues DM-Token; die offene Chat-Seite bleibt verbunden.
- Ungelesen: Jeder Client meldet die zuletzt angezeigte Nachricht (`PUT .../read`). Die Navigation zeigt beim Link
  "Chat" die Zahl der ungelesenen Nachrichten anderer Teilnehmer in den offenen eigenen Räumen (Abfrage alle 30 s).
- Push-Ereignisse neben `message`: `removed` (Teilnehmer entfernt, Verbindung endet) und `history` (Verlauf
  freigegeben, der Client lädt alle Nachrichten ab 0).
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
Jedes neue Konto erhält nach der Bestätigung der E-Mail-Adresse eine Willkommensnachricht des Betreibers
(Text in `backend/src/main/resources/support/welcome-message.txt`).
Details: `frontend/src/slices/support/README.md`.

## Schnittstellen

| Endpunkt | Zugang | Zweck |
|---|---|---|
| `GET/POST /api/chat/sessions` | Login (DM) | eigene Räume; `POST { name }` öffnet einen Raum (Antwort mit Code und DM-Token) |
| `POST /api/chat/sessions/{id}/game-master-access` | Login | neuer DM-Token (der alte gilt nicht mehr) |
| `PUT /api/chat/sessions/{id}/closed` | Login | Raum schliessen |
| `GET /api/chat/sessions/{id}/participants` | Login | Teilnehmer eines eigenen offenen Raums (mit `historyVisible`) |
| `DELETE /api/chat/sessions/{id}/participants/{pid}` | Login | Spieler entfernen |
| `PUT /api/chat/sessions/{id}/participants/{pid}/history` | Login | älteren Verlauf für den Spieler freigeben |
| `GET /api/chat/sessions/unread` | Login | `[{ sessionId, unread }]` der offenen eigenen Räume mit ungelesenen Nachrichten |
| `GET /api/chat/sessions/{id}/room` | Login | Raum und Teilnehmer für den Spielleiter (wie `me`, ohne Token) |
| `GET/POST /api/chat/sessions/{id}/messages` | Login | Nachrichten lesen (`?after=`) und senden `{ text, recipientIds }` als Spielleiter |
| `PUT /api/chat/sessions/{id}/read` | Login | `{ lastMessageId }` gelesen |
| `GET /api/chat/sessions/{id}/images/{key}` | Login | Bild für den Spielleiter |
| `GET /api/chat/sessions/{id}/stream` | Login | Push für den Spielleiter (Header `Authorization`) |
| `POST /api/chat/sessions/{id}/images` | Login | Bild als DM in einen eigenen offenen Raum: Multipart `file`, `caption`, `recipientIds` (max. 8 MB) |
| `POST /api/chat/public/join` | offen | `{ code, name }`, Antwort mit Token |
| `GET /api/chat/public/me` | Token | Raum und Teilnehmer |
| `GET /api/chat/public/messages?after=` | Token | sichtbare Nachrichten ab ID |
| `POST /api/chat/public/leave` | Token | Raum verlassen; Name frei, Token ungültig |
| `PUT /api/chat/public/read` | Token | `{ lastMessageId }` gelesen |
| `POST /api/chat/public/messages` | Token | `{ text, recipientIds }` (leer = an alle) |
| `POST /api/chat/public/images` | Token (DM) | Multipart `file`, `caption`, `recipientIds` |
| `GET /api/chat/public/images/{key}` | Token | Bild, falls sichtbar |
| `GET /api/chat/public/stream?token=` | Token | Push (Ereignis `message`) |
