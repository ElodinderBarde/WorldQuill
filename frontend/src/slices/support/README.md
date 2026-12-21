# Support-Nachrichten (Kachel auf `/chat-manager`)

Verwandte Dokumente: [CHAT.md](../../../../docs/CHAT.md) (Abschnitt "Support-Nachrichten"), [API](../../../../docs/API.md) (Abschnitt "Support-Nachrichten"), [Info](../info/README.md).

## Zweck

Der Betreiber (ADMIN) schreibt einem Benutzer eine Nachricht, zum Beispiel eine Rückfrage zu einer Meldung auf der Info-Seite. Der Benutzer antwortet. Jeder Benutzer hat genau eine Unterhaltung mit dem Betreiber. Alle Admins teilen sich die Seite des Betreibers.

Der Slice ist vom Spiel-Chat getrennt. Der Spiel-Chat verbindet Spieler ohne Konto über einen Raum-Code. Die Support-Nachrichten verbinden Benutzerkonten und bleiben gespeichert.

## User Stories

| ID | User Story | Status |
|---|---|---|
| SUPPORT-1 | Als Betreiber möchte ich jedem Benutzer eine Nachricht schreiben, damit ich bei Fragen oder Meldungen nachfragen kann. | umgesetzt |
| SUPPORT-2 | Als Betreiber möchte ich aus einer Meldung auf der Info-Seite direkt den Verfasser anschreiben, damit ich die Meldung nicht abschreiben muss. | umgesetzt |
| SUPPORT-3 | Als Benutzer möchte ich in der Navigation sehen, dass eine neue Nachricht da ist, und antworten, damit Rückfragen nicht liegen bleiben. | umgesetzt |
| SUPPORT-4 | Als Betreiber möchte ich sehen, welche Unterhaltungen ungelesene Antworten haben, damit ich keine Antwort übersehe. | umgesetzt |
| SUPPORT-5 | Als Betreiber möchte ich jedem neuen Benutzer automatisch eine Willkommensnachricht schicken, damit er weiss, wo er anfängt und wie er Feedback gibt. | umgesetzt |

## Bedienung

- Navigation: "✉ n" erscheint, solange ungelesene Nachrichten da sind. Ein Klick öffnet `/chat-manager`. Der Zähler lädt jede Minute neu (nur bei sichtbarem Fenster) und sofort nach dem Lesen oder Senden.
- Kachel "Support-Nachrichten" rechts auf der Chat-Seite.
- Benutzer: sieht die eigene Unterhaltung, schreibt an den Betreiber. Nachrichten des Betreibers stehen links, eigene rechts.
- ADMIN: "Schreiben an" wählt einen Benutzer (Liste aus der Admin-Seite). Darunter die Unterhaltungen mit Nachrichten, neueste zuerst, mit der Zahl der ungelesenen Antworten.
- Info-Seite (nur ADMIN): "Anschreiben" bei einer Meldung öffnet die Unterhaltung mit dem Verfasser. Das Textfeld beginnt mit einem Zitat der Meldung (`Zu deiner Meldung «…»:`, höchstens 120 Zeichen).
- Das Öffnen einer Unterhaltung markiert die Nachrichten der anderen Seite als gelesen. Eigene Nachrichten zeigen "gelesen", sobald die andere Seite sie geöffnet hat.
- Text: 1 bis 2000 Zeichen, reiner Text (Zeilenumbrüche bleiben, kein Markdown, kein HTML).
- Willkommensnachricht: Sobald ein neues Konto nutzbar ist, steht in seiner Unterhaltung eine Nachricht des Betreibers (ungelesen, also "✉ 1" in der Navigation). Nutzbar heisst: Der Benutzer hat die E-Mail-Adresse über den Link bestätigt. Ohne Mailversand (`MAIL_HOST` leer) ist das Konto sofort nutzbar, die Nachricht kommt dann direkt bei der Registrierung. Die Nachricht hat keinen Verfasser und erscheint als "Betreiber". Der Text steht in `backend/src/main/resources/support/welcome-message.txt` (reiner Text, höchstens 2000 Zeichen). Fehlt die Datei oder ist sie leer, gibt es keine Willkommensnachricht. Bestehende Konten erhalten sie nicht.

## Datenschutz

- Die Nachrichten haben keine Mandantentrennung (`owner_id`): Jeder ADMIN liest alle Unterhaltungen. Ein Benutzer liest nur die eigene (sonst 403).
- Löscht der Betreiber einen Benutzer, löscht die Datenbank dessen Unterhaltung (`ON DELETE CASCADE`). Löscht er einen Admin, bleiben dessen Nachrichten ohne Verfasser.
- Die Sicherung (ZIP) enthält die Nachrichten nicht: Sie gehören nicht zu den Weltdaten des Kontos.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `framework/api/supportGateway.js` | Framework | HTTP-Aufrufe unter `/api/support` |
| `usecase/supportRules.js` | UseCase | Reine Regeln: Länge, Zitat, Link aus der Info-Seite, Seite einer Nachricht |
| `usecase/supportEvents.js` | UseCase | Fenster-Ereignis: Kachel meldet dem Navigationsknopf eine Änderung |
| `usecase/useSupportStatus.js` | UseCase | Eigene Benutzer-ID, Rolle, ungelesene Nachrichten (jede Minute) |
| `usecase/useSupportConversation.js` | UseCase | Nachrichten einer Unterhaltung, Senden, gelesen markieren |
| `usecase/useSupportConversations.js` | UseCase | Liste der Unterhaltungen (nur ADMIN) |
| `ui/SupportPanel.jsx` | UI | Kachel (Benutzer- und Betreiber-Ansicht) |
| `ui/SupportNavButton.jsx` | UI | "✉ n" in der Navigation (Comproot `App.jsx`) |

Verwendet von: `chat/ui/ChatManagerPage.jsx` (Kachel `chatSupport`), `info/ui/FeedbackEntryItem.jsx` ("Anschreiben"), `comproot/App.jsx` (Navigation).

## Backend und API

Backend-Slice: `backend/src/main/java/ch/Elodin/RealmQuill/slices/support/`. Interactor: `SupportInteractor` (Regeln: Zugriff, Seite des Verfassers, gelesen).

Willkommensnachricht: `WelcomeMessageSender` implementiert den Port `AccountActivationListener` aus dem Slice `auth` und speichert die Nachricht. Den Text liefert der Port `WelcomeMessageText`, im Betrieb `framework/config/ResourceWelcomeMessageText` (Datei `support/welcome-message.txt`).

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/support/status` | `{ userId, admin, unread }`; ADMIN: auch ungelesene Nachrichten aller Benutzer |
| GET | `/api/support/conversations` | nur ADMIN (403): `[{ userId, username, lastMessageAt, unread }]`, neueste zuerst |
| GET | `/api/support/conversations/{userId}/messages` | eigene Unterhaltung oder ADMIN (403): neueste 200, alt nach neu, `[{ id, text, fromAdmin, authorName, createdAt, read }]` |
| POST | `/api/support/conversations/{userId}/messages` | `{ text }`; in der eigenen Unterhaltung an den Betreiber, sonst (ADMIN) an den Benutzer; unbekannter Benutzer 404 |
| PUT | `/api/support/conversations/{userId}/read` | Nachrichten der anderen Seite gelesen, 204 |

## Daten

- V42: Tabelle `support_message` (`user_id` = Unterhaltung, `author_id`, `from_admin`, `text`, `created_at`, `read_at`).

## Tests

- Backend: `SupportInteractorTest` (Richtung, Zugriff, gelesen, Zähler, Prüfung des Textes, Betrieb ohne Login).
- `WelcomeMessageSenderTest` (Nachricht des Betreibers ohne Verfasser, ungelesen; ohne Text keine Nachricht), `ResourceWelcomeMessageTextTest` (mitgelieferter Text passt in eine Nachricht).
- `InfoInteractorTest`: `authorId` nur für den Moderator.
