# Rechtliches (`/datenschutz`)

## Zweck

Öffentliche Datenschutzerklärung (DSG Art. 19, DSGVO Art. 13). Lesbar ohne Login.

## Aufbau

- `content/datenschutz.md`: Text der Erklärung. Nur diese Datei ändern, um den Text anzupassen. Platzhalter: `[BITTE AUSFÜLLEN: …]` und `[BITTE PRÜFEN: …]`.
- `ui/PrivacyPage.jsx`: zeigt nur den Text. Keine Navbar, keine Anfrage ans Backend: die Seite gibt keinen Zugang zu den Inhalten des Werkzeugs.
- `ui/PrivacyLink.jsx`: Link "Datenschutz" auf allen Seiten ohne Login (Login-Seite, `/chat`).
- `comproot/routes.jsx`: Route ausserhalb von `ProtectedRoute` (siehe `comproot/App.jsx`).

## Offene Punkte

- Text vor der Veröffentlichung vervollständigen (Verantwortlicher, Kontakt, Fristen, Grundlage der Übermittlung in die USA).
- Die Android-App braucht einen Link auf `https://realmquill.com/datenschutz`.
