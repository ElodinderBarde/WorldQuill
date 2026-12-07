# Spiel-Chat (`/chat` und `/chat-manager`)

Der Slice enthält zwei Seiten: den Chat der Spieler auf dem Handy (`/chat`) und die Verwaltung der Chaträume durch den Spielleiter (`/chat-manager`). Beide Seiten nutzen dieselbe Komponente `ChatRoom`. Ablauf und Technik beschreibt [CHAT.md](../../../../docs/CHAT.md).

Für die Spieler gibt es zusätzlich eine native Android-App im eigenen Projekt `RealmQuillChat` (ausserhalb dieses Repositorys). Sie spricht direkt mit denselben öffentlichen Endpunkten. Dieses Dokument beschreibt die App nicht. Die Seite `/chat` zeigt unter dem Formular den Link **Android-App herunterladen** (`/downloads/realmquill-chat.apk`, Konstante in `usecase/chatApp.js`). Ablage der Datei auf dem Server: siehe [deploy/README.md](../../../../deploy/README.md).

Die Seite `/chat-manager` zeigt rechts zusätzlich die Kachel "Support-Nachrichten" aus dem Slice `support` (Nachrichten zwischen Betreiber und Benutzern, siehe [../support/README.md](../support/README.md)).

## Seite 1: Chat der Spieler (`/chat`)

### Zweck

Die Spieler schreiben während der Spielrunde auf dem Handy mit dem Spielleiter und untereinander. Sie brauchen kein Benutzerkonto. Der Zugang erfolgt mit dem Code des Chatraums und einem Namen.

### User Stories

| ID | User Story | Status |
|---|---|---|
| CHAT-1 | Als Spieler möchte ich mit Code und Namen ohne Benutzerkonto beitreten, damit der Einstieg schnell geht. | umgesetzt |
| CHAT-2 | Als Spieler möchte ich den Link mit Code öffnen, damit ich den Code nicht abtippen muss. | umgesetzt |
| CHAT-3 | Als Spieler möchte ich nach dem Neuladen wieder im Raum sein, damit ich nicht neu beitreten muss. | umgesetzt |
| CHAT-4 | Als Spieler möchte ich an alle oder an ausgewählte Teilnehmer schreiben, damit ich private Absprachen treffen kann. | umgesetzt |
| CHAT-5 | Als Spieler möchte ich neue Nachrichten sofort sehen und nach einer Unterbrechung verpasste Nachrichten erhalten, damit ich nichts verpasse. | umgesetzt |
| CHAT-6 | Als Spieler möchte ich Bilder des Spielleiters gross ansehen, damit ich Karten lesen kann. | umgesetzt |
| CHAT-7 | Als Spieler möchte ich nach "Verlassen" mit demselben Namen wieder beitreten, damit ich nach einem Gerätewechsel weiterspielen kann. | umgesetzt |

### Bedienung

Beitritt
- Felder "Code" (wird in Grossbuchstaben umgewandelt, max. 12 Zeichen) und "Dein Name" (max. 40 Zeichen).
- Der Parameter `?code=` in der URL füllt den Code vor. Die App merkt sich den letzten Namen.
- "Beitreten" ist gesperrt, solange ein Feld leer ist. Ein Fehler (unbekannter oder geschlossener Code, Name vergeben) erscheint unter den Feldern.

Chatraum
- Kopfzeile: Name des Raums, eigener Name, Status "verbunden" oder "verbinde …", Knopf "Verlassen".
- Nachrichtenliste: Absender ("Du" für eigene Nachrichten), Empfänger ("an alle" oder "nur an ..."), Uhrzeit. Nachrichten des Spielleiters sind hervorgehoben. Die Liste scrollt zur neuesten Nachricht.
- Info "X ist beigetreten" erscheint nur live, sie wird nicht gespeichert.
- Ein Tippen auf ein Bild zeigt es gross. Ein weiteres Tippen schliesst die Ansicht.

Senden
- Empfänger: "Alle" oder einer bzw. mehrere Teilnehmer (Mehrfachauswahl). Der Spielleiter trägt den Zusatz "(SL)".
- Textfeld (max. 2000 Zeichen); Enter oder "Senden" schickt die Nachricht.
- "Verlassen" meldet den Spieler im Raum ab und löscht den Zugang auf dem Gerät. Mit Code und demselben Namen kommt er später als derselbe Teilnehmer zurück.
- Neue Teilnehmer sehen die öffentlichen Nachrichten erst ab ihrem Beitritt, bis der Spielleiter den Verlauf freigibt.

Tastenkürzel: keine eigenen. Enter sendet das Formular.

## Seite 2: Chaträume des Spielleiters (`/chat-manager`)

### Zweck

Der Spielleiter öffnet für eine Sitzung einen Chatraum und gibt den Spielern den Code. Er schreibt im selben Raum mit und sendet Bilder wie Karten oder NPC-Bilder. Am Ende der Sitzung schliesst er den Raum.

### User Stories

| ID | User Story | Status |
|---|---|---|
| CHAT-8 | Als Spielleiter möchte ich einen Chatraum mit Namen öffnen und einen Code mit Link erhalten, damit die Spieler beitreten können. | umgesetzt |
| CHAT-9 | Als Spielleiter möchte ich meine Chaträume mit Code und Anzahl Spieler sehen, damit ich den Überblick behalte. | umgesetzt |
| CHAT-10 | Als Spielleiter möchte ich Bilder (PNG, JPEG, WebP, max. 8 MB) an alle oder an einzelne Spieler senden, damit ich Karten und NPC-Bilder zeige. | umgesetzt |
| CHAT-11 | Als Spielleiter möchte ich private Nachrichten an einzelne Spieler senden, damit ich geheime Informationen weitergebe. | umgesetzt |
| CHAT-12 | Als Spielleiter möchte ich einen Raum schliessen, damit danach niemand mehr hineinkommt. | umgesetzt |
| CHAT-13 | Als Spielleiter möchte ich einen Raum auf zwei Geräten gleichzeitig offen haben, damit ich zwischen PC und Tablet wechseln kann. | teilweise (Web und Android-App mit Login gleichzeitig; zwei Browser nicht) |
| CHAT-14 | Als Spielleiter möchte ich einen Spieler aus dem Raum entfernen, damit er nicht mehr mitliest. | umgesetzt |
| CHAT-15 | Als Spielleiter möchte ich einem neuen Spieler den bisherigen Verlauf freigeben, damit er aufholen kann. | umgesetzt |
| CHAT-16 | Als Spielleiter möchte ich in der Navigation sehen, dass neue Nachrichten da sind, damit ich auf anderen Seiten nichts verpasse. | umgesetzt |

### Bedienung

Linke Spalte (Räume)
- Feld "Name, z. B. Sitzung 12" (max. 100 Zeichen) und Knopf "Chatraum öffnen".
- Liste der eigenen Räume, neueste zuerst: Name, Code und Anzahl Spieler oder "geschlossen".
- Ein Klick auf einen offenen Raum öffnet ihn rechts. Der aktive Raum ist markiert.
- "Schliessen" fragt nach einer Bestätigung und schliesst den Raum.
- Unter der Liste: Code für die Spieler und Link `/chat?code=...`.

Rechte Spalte (Chat)
- Dieselbe Ansicht wie bei den Spielern (siehe Seite 1).
- Zusätzlich: Feld "Bildtext (optional)" und Knopf "Bild senden" (Dateiauswahl PNG, JPEG, WebP). Das Bild geht an die gewählten Empfänger.
- Knopf "Teilnehmer (n)": Liste der Spieler mit "Verlauf freigeben" (nur ohne freigegebenen Verlauf) und "Entfernen" (mit Bestätigung).

Navigation
- Der Link "Chat" zeigt die Zahl der ungelesenen Nachrichten anderer Teilnehmer in den offenen eigenen Räumen (`ui/ChatUnreadBadge.jsx`, Abfrage alle 30 s und nach dem Lesen).

Tastenkürzel: keine eigenen. Enter sendet das jeweilige Formular.

## Profil, mehrere Räume, private Chats

- **Profil (`/chat`):** Der Spieler legt einmal einen Namen fest (`chat.name` im localStorage). Jeder Beitritt verwendet diesen Namen. "Name ändern" gilt nur für spätere Beitritte.
- **Mehrere Räume:** Die Liste der Zugänge steht in `chat.rooms` (`token`, `sessionId`, `sessionName`, `joinCode`). Ein Token gilt nur für seinen Raum. Der alte Einzelzugang (`chat.token`) wird einmal in die Liste übernommen. Verbunden ist nur der geöffnete Raum.
- **Verlassen** meldet den Teilnehmer im Backend ab (`POST /api/chat/public/leave`) und entfernt den Zugang vom Gerät. Der Name ist danach frei; ein Beitritt mit demselben Namen gibt den alten Teilnehmer zurück.
- **Private Chats (Spieler und Spielleiter):** Reiter "Raum" (an alle) und ein Reiter pro Gruppe von Teilnehmern. Der Chat einer Nachricht ergibt sich aus Absender und Empfängern ohne den Leser (`usecase/chatThreads.js`); gleiche Teilnehmer = gleicher Chat, für 1:1 und Gruppen. "+ PM" öffnet einen neuen Chat. Die Zahl am Reiter zählt Nachrichten seit dem ersten Laden, die der Leser im Reiter noch nicht gesehen hat. Das Backend ist unverändert.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | comproot | `/chat` ausserhalb von Layout und Login, `/chat-manager` im App-Layout |
| `ui/ChatJoinPage.jsx` | ui | Beitritt der Spieler; Token und Name im `localStorage` (`chat.token`, `chat.name`) |
| `ui/ChatManagerPage.jsx` | ui | Räume des Spielleiters in einem GridStack-Board (2 Kacheln) |
| `ui/ChatRoom.jsx` | ui | Nachrichtenliste, Empfänger, Textfeld; für den Spielleiter auch Bilder |
| `usecase/useChatRoom.js` | usecase | Lädt Raum und Nachrichten, hält die SSE-Verbindung, verbindet nach 3 s neu |
| `usecase/useChatImage.js` | usecase | Lädt ein Bild mit Token als Blob (ein `<img>` kann keinen Header senden) |
| `ui/ChatImageShareMenu.jsx` | ui | Rechtsklick auf ein Bild jeder DM-Seite: "Bild an Chat senden" (im App-Layout eingebunden) |
| `ui/ChatImageShareDialog.jsx` | ui | Raum, Empfänger und Bildtext wählen, senden |
| `usecase/useChatImageShare.js` | usecase | Offene Räume und Teilnehmer laden (Login, nicht DM-Token), Bild als Datei senden |
| `usecase/imageShare.js` | usecase | Reine Funktionen: erlaubte Formate, Datei aus Blob, Bild unter dem Rechtsklick |
| `usecase/chatMessages.js` | usecase | Reine Funktionen: Nachrichten zusammenführen, Empfänger umschalten, Anzeigetexte |
| `framework/api/chatGateway.js` | framework | HTTP-Aufrufe; öffentliche Pfade mit Header `X-Chat-Token`, ohne Login-Token |

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/chat/sessions` | Eigene Räume (Login) |
| POST | `/api/chat/sessions` | Raum öffnen `{ name }`; Antwort mit Code und Token des Spielleiters |
| POST | `/api/chat/sessions/{id}/game-master-access` | Neues Token des Spielleiters; das alte Token wird ungültig |
| PUT | `/api/chat/sessions/{id}/closed` | Raum schliessen |
| POST | `/api/chat/public/join` | Beitritt `{ code, name }`; Antwort mit Token |
| GET | `/api/chat/public/me` | Raum und Teilnehmer |
| GET | `/api/chat/public/messages?after=` | Sichtbare Nachrichten ab ID (max. 200 je Abruf) |
| POST | `/api/chat/public/messages` | Text `{ text, recipientIds }`; leere Liste = an alle |
| POST | `/api/chat/public/images` | Bild (Multipart `file`, `caption`, `recipientIds`); nur Spielleiter |
| GET | `/api/chat/public/images/{key}` | Bild, falls für den Teilnehmer sichtbar |
| GET | `/api/chat/public/stream?token=` | Push mit Server-Sent Events (Ereignisse `ready`, `message`, `removed`, `history`; Ping alle 25 s) |
| POST | `/api/chat/public/leave` | Raum verlassen; Name frei |
| PUT | `/api/chat/public/read` | `{ lastMessageId }` gelesen |
| GET | `/api/chat/sessions/unread` | Ungelesene Nachrichten je offenem eigenem Raum (Login) |
| DELETE | `/api/chat/sessions/{id}/participants/{pid}` | Spieler entfernen (Login) |
| PUT | `/api/chat/sessions/{id}/participants/{pid}/history` | Verlauf freigeben (Login) |
| GET, POST, PUT | `/api/chat/sessions/{id}/room`, `/messages`, `/read`, `/images/{key}`, `/stream` | Chat des Spielleiters mit Login statt DM-Token (Android-App) |

- Backend-Slice: `slices/chat`. Controller: `ChatSessionController` (Login), `ChatPublicController` (öffentlich, Token). Push: `SseChatNotifier`.
- Interactor: `ChatInteractor` (Raum, Beitritt, Nachrichten, Bilder, Sichtbarkeit). Konfiguration: `ChatConfig`.
- `ChatTokens` erzeugt Code und Token. Die Datenbank speichert nur den SHA-256-Hash des Tokens.
- Antworten: ungültiges Token oder geschlossener Raum = 403, fehlender Header = 401. Bei 403 verlässt das Frontend den Raum.
- Bilder speichert der Port `ImageStorage` im Ordner aus `app.images.directory`.

## Daten

- Migration `V52__chat_membership.sql`: `chat_participant.left_at`, `removed`, `history_visible`, `last_read_message_id`.
- Migration `V14__chat.sql`: Tabellen `chat_session` (Code eindeutig, `owner_id` auf `app_users`), `chat_participant` (Name je Raum eindeutig, Token-Hash), `chat_message` (Text oder Bildschlüssel), `chat_message_recipient` (keine Zeile = an alle).
- Bilddateien liegen im Dateisystem, nicht in der Datenbank.
- Siehe [DATENBANK.md](../../../../docs/DATENBANK.md).

## Tests

- `backend/src/test/.../slices/chat/usecase/ChatInteractorTest.java`: Token nur als Hash, Code ohne Gross-/Kleinschreibung, eindeutiger Name, private Nachrichten, Bilder nur vom Spielleiter und nur für Empfänger, geschlossener Raum, neues Token des Spielleiters, Verlassen und Wiedereintritt, Entfernen, Verlauf ab Beitritt und Freigabe, Ungelesen-Zähler, Chat des Spielleiters mit Login.
- Für Controller, `SseChatNotifier` und das Frontend gibt es keine Tests. Die Migrationstest-Skripte enthalten keine Chat-Daten.

## Offene Punkte

- Ein freier Name ist nicht geschützt: Wer den Code kennt, kann den Namen eines Spielers übernehmen, der den Raum verlassen hat, und sieht dann dessen private Nachrichten.
- Ein Klick auf einen Raum in `/chat-manager` erzeugt ein neues Token des Spielleiters. Ein zweites Gerät oder Tab des Spielleiters verliert damit den Zugang.
- Ein Abruf liefert höchstens 200 Nachrichten, die ältesten zuerst. In einem Raum mit mehr als 200 Nachrichten fehlen beim ersten Laden die neueren Nachrichten. Ob das gewollt ist, ist unklar.
- Die Info "X ist beigetreten" ist nicht gespeichert und fehlt nach dem Neuladen.
- `SseChatNotifier` hält die Verbindungen im Speicher eines Prozesses. Mehrere Backend-Instanzen unterstützt der Push nicht.
- Das Backend bestimmt den Bildtyp nur aus der Dateiendung.
- Die Anzahl Spieler in der Raumliste rechnet "Teilnehmer minus 1"; sie setzt voraus, dass der Spielleiter genau einmal Teilnehmer ist.
- Handys im Heimnetz und Startbildschirm-Verknüpfung (`public/manifest.webmanifest`): siehe [CHAT.md](../../../../docs/CHAT.md).
