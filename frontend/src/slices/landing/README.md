# Landingpage (Startseite ohne Anmeldung)

## Zweck

Die Seite `/login` ist die öffentliche Startseite. Sie zeigt Login und Registrierung, ein Demo-Konto zum Ansehen, die Funktionen von RealmQuill mit Bildern und das Kontaktformular «Registrierungscode anfragen».

## User Stories

| ID | User Story | Status |
|---|---|---|
| LAND-1 | Als Besucher möchte ich sehen, was RealmQuill kann, bevor ich ein Konto habe. | umgesetzt |
| LAND-2 | Als Besucher möchte ich RealmQuill mit einem Demo-Konto ansehen, ohne etwas zu ändern. | umgesetzt |
| LAND-3 | Als Besucher möchte ich einen Registrierungscode per Formular anfragen. | umgesetzt |
| LAND-4 | Als Betreiber möchte ich, dass Suchmaschinen die Startseite finden, aber nicht die API. | umgesetzt (Grundlagen) |

## Einrichtung durch den Betreiber

- **Demo-Konto:** Ein Konto registrieren (es erhält die Daten des Vorlage-Kontos, TEMPLATE_USER). Im Admin-Bereich bei diesem Konto «Nur Lesen» setzen. Danach `DEMO_USER=<Benutzername>` in der Umgebung des Backends setzen. Ohne «Nur Lesen» erscheint kein Demo-Knopf: ein beschreibbares Konto wird nie ohne Passwort vergeben.
- **Kontaktformular:** Es erscheint nur mit Mailversand (MAIL_HOST, MAIL_FROM). Die Mail geht an `app.mail.support-address`, sonst an `app.mail.from`. «Antworten» im Mailprogramm antwortet dem Besucher. Höchstens 3 Anfragen pro Stunde und IP-Adresse. Der Server speichert keine Anfrage.
- **Bilder:** Screenshots als `frontend/public/landing/<schlüssel>.webp` ablegen (Ordner neu anlegen): welten, siedlungen, laeden, notizen, quests, spieltisch (Schlüssel in `adapter/landingContent.js`). WebP, Breite etwa 800 px, keine echten Namen oder E-Mail-Adressen auf den Bildern. Ohne Datei zeigt die Seite nur Symbol und Text.

## Nur Lesen (Backend)

- Spalte `app_users.read_only` (V79). `ReadOnlyAccountInterceptor` lehnt bei diesem Konto jede Anfrage ausser GET, HEAD und OPTIONS mit HTTP 403 ab. Pfade unter `/api/auth/` und Anfragen ohne Anmeldung (öffentlicher Chat) sind nicht betroffen.
- `/api/access` liefert `readOnly`; die App zeigt dann oben den Hinweis «Demo-Konto» (`ui/ReadOnlyBanner.jsx`).
- Das eigene Konto eines Admins lässt sich nicht auf «Nur Lesen» setzen.

## API

- `GET /api/auth/landing`: `{ demoAvailable, contactAvailable }`.
- `POST /api/auth/demo`: Token des Demo-Kontos (wie `/login`), 404 ohne Demo-Konto.
- `POST /api/auth/contact`: `{ name, email, message, website }`; `website` ist ein verstecktes Feld gegen Bots. 503 ohne Mailversand, 429 bei zu vielen Anfragen.

## SEO

- `index.html`: Titel, Beschreibung, Open-Graph-Tags, `<noscript>`-Text.
- `public/robots.txt`: Startseite, `/login` und `/datenschutz` erlaubt; API und App-Seiten gesperrt.
- Offen: `sitemap.xml` und `canonical` brauchen die öffentliche Adresse des Servers.

## Dateien

- `adapter/landingContent.js` (Funktionen, Bildpfade, Prüfung des Formulars; Tests in `landingContent.test.js`)
- `framework/api/landingGateway.js`, `usecase/useLandingConfig.js`
- `ui/LandingSections.jsx`, `ui/ContactForm.jsx`, `ui/ReadOnlyBanner.jsx`, `ui/Landing.css`
- Demo-Login: `auth/framework/api/authGateway.js` (`demoLogin`), `auth/ui/AuthProvider.jsx` (`loginDemo`), `auth/ui/AuthHomePage.jsx`
