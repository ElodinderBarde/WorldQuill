# Rechtliches (`/datenschutz`)

## Zweck

Öffentliche Datenschutzerklärung (DSG Art. 19, DSGVO Art. 13). Lesbar ohne Login.

## Aufbau

- `content/datenschutz.md`: Text der Erklärung. Nur diese Datei ändern, um den Text anzupassen. Platzhalter: `[BITTE AUSFÜLLEN: …]` und `[BITTE PRÜFEN: …]`.
- `ui/PrivacyPage.jsx`: zeigt nur den Text. Keine Navbar, keine Anfrage ans Backend: die Seite gibt keinen Zugang zu den Inhalten des Werkzeugs.
- `ui/PrivacyLink.jsx`: Link "Datenschutz" auf den Seiten ohne Login, die keinen Speicherhinweis haben (`/chat`).
- `ui/StorageNotice.jsx`: Hinweis am unteren Rand der Login-Seite, mit Link "Datenschutz": keine Cookies, kein Tracking, nur nötiger Speicher im Browser (localStorage). Ein reiner Hinweis, kein Einwilligungs-Banner: Es gibt nichts zu akzeptieren und nichts zu schliessen. Geprüft: Weder die Anwendung noch die Produktion (Entwicklertools, 2026-12-04) setzen Cookies; das Backend ist zustandslos (`SessionCreationPolicy.STATELESS`), die Anmeldung läuft über einen Bearer-Token.
- Ändert sich das (zum Beispiel ein Cookie von Cloudflare oder ein neuer Dienst), müssen `StorageNotice.jsx` und `content/datenschutz.md` gemeinsam angepasst werden.
- `comproot/routes.jsx`: Route ausserhalb von `ProtectedRoute` (siehe `comproot/App.jsx`).

## Offene Punkte

- Text vor der Veröffentlichung vervollständigen (Verantwortlicher, Kontakt, Fristen, Grundlage der Übermittlung in die USA).
- Die Android-App braucht einen Link auf `https://realmquill.com/datenschutz`.
