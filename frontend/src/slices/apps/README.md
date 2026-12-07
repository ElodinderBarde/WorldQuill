# Android-Apps (kein eigener Pfad, Einstellungen > Android-Apps)

## Zweck

Die Seite bietet die Android-Apps als APK zum Herunterladen an: RealmQuill World (Spielleiter) und RealmQuill Spiel-Chat (Spieler). Die Apps sind nicht im Play Store.

## User Stories

| ID | User Story | Status |
|---|---|---|
| APPS-1 | Als Spielleiter möchte ich die Android-Apps an einem Ort herunterladen, damit ich sie installieren und den Spielern weitergeben kann. | umgesetzt |
| APPS-2 | Als Betreiber möchte ich eine App veröffentlichen, indem ich nur die Datei auf den Server kopiere, damit kein neuer Frontend-Build nötig ist. | umgesetzt |

## Bedienung

- Zahnrad in der Navbar > "Android-Apps" öffnet ein Fenster mit einem Eintrag pro App: Name, Zielgruppe, Zweck.
- Liegt die Datei auf dem Server: Link "APK herunterladen". Sonst: "Noch nicht verfügbar".

## Aufbau im Frontend

Pfade relativ zu `frontend/src/slices/apps`.

| Datei | Schicht | Aufgabe |
|---|---|---|
| `usecase/androidApps.js` | usecase | Liste der Apps mit Pfad und Dateiname; Pfad der Spieler-App aus `slices/chat/usecase/chatApp.js` |
| `usecase/useAppAvailability.js` | usecase | `HEAD` auf jeden Pfad; eine Antwort ohne `text/html` gilt als Datei |
| `ui/AppDownloadsPanel.jsx` | ui | Fenster mit den Einträgen |

Der Eintrag im Menü steht in `comproot/App.jsx` (`SETTINGS_PANELS`).

## Backend und Server

- Kein Backend. Nginx liefert `/downloads/` aus `/srv/worldquill/assets/downloads` (siehe `deploy/nginx/default.conf` und `deploy/README.md`, Abschnitt "Android-Apps veröffentlichen und aktualisieren").
- Dateinamen: `realmquill-world.apk`, `realmquill-chat.apk`. Sie bleiben bei jeder Version gleich.

## Tests

Keine. Die Logik besteht aus einer Liste und einer `HEAD`-Abfrage.

## Offene Punkte

- Der Vite-Dev-Server liefert `/downloads/` nicht aus. Lokal zeigt die Seite darum immer "Noch nicht verfügbar".
- Keine Versionsnummer auf der Seite. Die Seite zeigt nicht, welche Version auf dem Server liegt.
