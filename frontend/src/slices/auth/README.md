# Login (`/login`)

## Zweck

Die Login-Seite schützt die Daten des Spielleiters. Der Spielleiter meldet sich mit Benutzername oder E-Mail und Passwort an und erhält ein JWT. Neue Benutzer registrieren sich auf derselben Seite. Das Backend entscheidet mit dem Schalter `AUTH_ENABLED`, ob der Login aktiv ist.

## User Stories

| ID | User Story | Status |
|---|---|---|
| AUTH-1 | Als Spielleiter möchte ich mich mit Benutzername oder E-Mail und Passwort anmelden, damit nur ich meine Welt sehe. | umgesetzt |
| AUTH-2 | Als Spielleiter möchte ich mich registrieren und sofort sehen, ob Benutzername und E-Mail frei sind, damit die Registrierung nicht erst beim Absenden scheitert. | umgesetzt |
| AUTH-3 | Als Spielleiter möchte ich nach dem Login auf die Seite kommen, die ich zuerst öffnen wollte, damit ich nicht neu navigieren muss. | umgesetzt |
| AUTH-4 | Als Spielleiter möchte ich bei abgelaufenem oder ungültigem Token automatisch abgemeldet werden, damit ich nicht mit einer kaputten Sitzung arbeite. | umgesetzt |
| AUTH-5 | Als Spielleiter möchte ich lokal ohne Login arbeiten (`AUTH_ENABLED=false`), damit die Entwicklung einfach bleibt. | umgesetzt |
| AUTH-6 | Als Spielleiter möchte ich mich abmelden, damit niemand an meinem Gerät weiterarbeitet. | umgesetzt |
| AUTH-7 | Als Spielleiter möchte ich nach der Registrierung eine Bestätigung sehen oder direkt angemeldet sein, damit ich weiss, dass das Konto existiert. | umgesetzt (Meldung im Fenster, keine automatische Anmeldung) |
| AUTH-8 | Als Betreiber möchte ich, dass nur Personen mit dem Registrierungscode ein Konto anlegen, damit nur eingeladene Beta-Tester Zugang erhalten. | umgesetzt |
| AUTH-9 | Als Betreiber möchte ich, dass ein neues Konto seine E-Mail-Adresse bestätigt, damit niemand ein Konto mit fremder Adresse anlegt und darüber Reset-Mails erhält. | umgesetzt |
| AUTH-10 | Als Spielleiter möchte ich mein Passwort per E-Mail-Link zurücksetzen, damit ich ohne Administrator wieder Zugang erhalte. | umgesetzt |

## Bedienung

Startbereich
- Oben steht eine Leiste mit den Knöpfen "Demo ansehen", "Registrieren" und "Login". Darunter folgen "Willkommen" und der Infoteil. Kein Formular ist dauerhaft offen.
- "Registrieren" erscheint nur, wenn der Server einen Registrierungscode hat (`registrationOpen` aus `/api/auth/config`).
- Jeder Knopf öffnet ein Modal-Fenster. Ein Klick auf den Hintergrund oder auf das Schliessen-Symbol schliesst das Fenster.

Login-Fenster
- Felder: "Username oder Email" und "Password". Beide Felder sind Pflicht.
- Enthält die Eingabe ein `@`, sucht das Backend nach der E-Mail, sonst nach dem Benutzernamen.
- Enter im Formular sendet den Login. Während der Anfrage zeigt der Knopf "Logging in...".
- Bei Erfolg navigiert die App zur ursprünglich gewünschten Seite (von `ProtectedRoute` übergeben), sonst zu `/`.
- Bei einem Fehler zeigt das Fenster "Login fehlgeschlagen! Bitte überprüfe deine Eingaben."

Registrieren-Fenster
- Felder: "Username", "Email", "Password", "Registrierungscode" (verdeckt, Hinweis: Code vom Spielleiter).
- 400 ms nach der letzten Eingabe prüft die App, ob Benutzername (ab 3 Zeichen) und E-Mail (ab 5 Zeichen) frei sind. Die App zeigt "verfügbar" oder "bereits vergeben".
- Der Knopf "Registrieren" ist gesperrt, solange ein Feld leer ist oder ein Wert vergeben ist.
- Ein fehlender oder falscher Code ergibt "Der Registrierungscode ist ungültig." (HTTP 403). Das Backend prüft den Code vor allen anderen Werten.
- Bei Erfolg zeigt das Fenster eine Meldung. Hat der Server Mailversand (`MAIL_HOST`), sendet er eine Bestätigungsmail, und die Meldung nennt die Adresse. Der Login funktioniert erst nach dem Link in der Mail. Ohne Mailversand ist das Konto sofort aktiv.

Login-Fenster bei nicht bestätigter Adresse
- Stimmt das Passwort, ist die Adresse aber nicht bestätigt, antwortet das Backend mit 403. Das Fenster zeigt die Meldung und ein Formular "Bestätigungsmail erneut senden".
- Bestehende Konten (vor V53) gelten als bestätigt.

Passwort vergessen
- Mit Mailversand zeigt das Login-Fenster den Knopf "Passwort vergessen?". Er wechselt im Fenster zu einem Formular mit der E-Mail-Adresse.
- Ohne Mailversand bleibt der Hinweis, dass nur der Administrator ein neues Passwort setzen kann.
- Nach dem Senden erscheint immer derselbe Text, auch für unbekannte Adressen. Nur bestätigte Adressen erhalten eine Mail.
- Pro Konto und Zweck sendet das Backend höchstens eine Mail in zwei Minuten.

Seiten hinter den Links der Mails (ohne Login erreichbar)
- `/confirm-email#token=...`: sendet den Token einmal an das Backend und zeigt das Ergebnis. Link gilt 48 Stunden (`MAIL_CONFIRMATION_VALIDITY`).
- `/reset-password#token=...`: Formular mit neuem Passwort und Wiederholung (mindestens 6 Zeichen). Link gilt 30 Minuten (`PASSWORD_RESET_VALIDITY`).
- Der Token steht im Fragment (`#`), damit er nie in einem Server-Log steht. Die Seite entfernt ihn nach dem Lesen aus der Adresszeile.
- Jeder Link funktioniert nur einmal. Ein neuer Link macht den älteren ungültig.

Navbar (ausserhalb der Seite)
- Der Knopf "Abmelden" erscheint nur, wenn der Login aktiv ist und ein Benutzer angemeldet ist. Er löscht das Token im Browser.

Tastenkürzel: keine eigenen. Enter sendet das jeweilige Formular.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `comproot/routes.jsx` | comproot | Route `/login`, ausserhalb von App-Layout und `ProtectedRoute` |
| `comproot/authPaths.js` | comproot | Pfad der Login-Seite und Standardziel nach dem Login |
| `comproot/configureAuth.js` | comproot | Meldet den Token-Speicher beim `apiClient` an; ein 401 löscht das Token und meldet ab |
| `ui/AuthHomePage.jsx` | ui | Login-Seite mit den zwei Knöpfen; unten der Speicherhinweis (`legal/ui/StorageNotice.jsx`) |
| `ui/LoginBox.jsx` | ui | Login-Fenster (Modal), Navigation zum Ziel |
| `ui/RegisterBox.jsx` | ui | Registrieren-Fenster mit Hinweisen zur Verfügbarkeit |
| `ui/AuthProvider.jsx` | ui | Hält Benutzer und `loginRequired` im Kontext |
| `ui/ProtectedRoute.jsx` | ui | Leitet auf `/login` um, wenn der Login aktiv ist und kein Benutzer angemeldet ist |
| `ui/LogoutButton.jsx` | ui | Knopf "Abmelden" in der Navbar |
| `usecase/authService.js` | usecase | Login, Logout, Registrierung, Prüfung der Verfügbarkeit |
| `usecase/useAuthConfig.js` | usecase | Liest den Schalter vom Backend; bei Fehler gilt der Login als aktiv (fail closed) |
| `usecase/useLoginForm.js`, `usecase/useRegisterForm.js` | usecase | Zustand der Formulare; der Login erkennt 403 (Adresse nicht bestätigt) |
| `ui/ConfirmEmailPage.jsx`, `usecase/useConfirmEmail.js` | ui, usecase | Seite `/confirm-email`; sendet den Token genau einmal (auch im StrictMode) |
| `ui/ResetPasswordPage.jsx`, `usecase/useResetPasswordForm.js` | ui, usecase | Seite `/reset-password` mit neuem Passwort |
| `ui/MailRequestForm.jsx`, `usecase/useMailRequest.js` | ui, usecase | Formular mit einer Adresse für "Passwort vergessen" und "Bestätigungsmail erneut senden" |
| `usecase/accountLink.js` | usecase | Reine Funktionen: Token aus dem Fragment, Prüfung des neuen Passworts |
| `usecase/useLinkToken.js` | usecase | Liest den Token und entfernt ihn aus der Adresszeile |
| `framework/api/authGateway.js` | framework | HTTP-Aufrufe an `/api/auth` (Timeout 5 s) |
| `framework/authTokenStore.js` | framework | Token im `localStorage` (Schlüssel `authToken`) |
| `framework/authEvents.js` | framework | Browser-Ereignis `auth:unauthorized` vom `apiClient` an den `AuthProvider` |

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/auth/config` | Schalter: `{ enabled, registrationOpen, passwordResetAvailable }` |
| POST | `/api/auth/login` | Login mit `{ usernameOrEmail, password }`; Antwort mit JWT, Benutzerdaten, Rolle und Lebensdauer. 403: Adresse nicht bestätigt |
| POST | `/api/auth/register` | Neuer Benutzer mit Rolle `USER`; Body mit `registrationCode`. Antwort mit `emailConfirmationRequired` |
| POST | `/api/auth/email-confirmation` | `{ token }` aus dem Link; 204 oder 400 (ungültig, abgelaufen) |
| POST | `/api/auth/email-confirmation/resend` | `{ email }`; immer 202 |
| POST | `/api/auth/password-reset/request` | `{ email }`; immer 202 |
| POST | `/api/auth/password-reset` | `{ token, newPassword }`; 204 oder 400 |
| GET | `/api/auth/check-username/{username}` | Benutzername frei? `{ available, message }` |
| GET | `/api/auth/check-email/{email}` | E-Mail frei? `{ available, message }` |
| GET | `/api/auth/test`, `/api/auth/debug` | Erreichbarkeit des Controllers; das Frontend nutzt sie nicht |

- Backend-Slice: `slices/auth` (`AuthController`, `AuthInteractor`, `UserAccountInteractor`, `SecurityContextCurrentUserGateway`).
- `AuthInteractor`: Login (BCrypt-Vergleich, Token über den Port `TokenIssuer`), Registrierung mit Code (Port `RegistrationAccess`), Verfügbarkeit. Nach der Registrierung erzeugen alle Implementierungen des Ports `NewUserInitializer` die Startdaten des Benutzers: die Startnotizen (Slice `notes`) und, falls `TEMPLATE_USER` gesetzt ist, die Kopie des Template-Kontos (Slice `backup`, nach dem Commit).
- `AccountActivation`: meldet allen Implementierungen des Ports `AccountActivationListener`, dass ein Konto nutzbar ist: nach der Bestätigung der Adresse (`EmailConfirmationInteractor.confirm`) oder bei der Registrierung, wenn keine Bestätigung nötig ist. Ein Fehler eines Listeners steht nur im Log. Einziger Listener: die Willkommensnachricht im Slice `support`.
- `EmailConfirmationInteractor`, `PasswordResetInteractor`: Bestätigung und Reset über `AccountTokens` (Token mit 256 Zufallsbits, in der DB nur SHA-256, Tabelle `account_token`) und den Port `AccountMail`. Der Adapter `framework/mail/SmtpAccountMail` füllt die Vorlagen aus `resources/mail` (`MailTemplateRenderer`) und sendet über `spring.mail.*`. Ein Fehler beim Senden steht nur im Log; die Antwort an den Client bleibt gleich.
- `UserAccountInteractor`: legt beim Start den Default-User an und ersetzt Klartext-Passwörter durch BCrypt-Hashes (aufgerufen von `core/framework/config/DataInitializer`).
- Sicherheit im Kern: `core/framework/config/SecurityConfig` (zustandslos, öffentliche Pfade `/api/auth/**`, `/api/chat/public/**`, Swagger), `JwtAuthenticationFilter`, `JwtService` (HS256, Claim `role`).
- Konfiguration über Umgebungsvariablen: `AUTH_ENABLED` (Standard: an), `DEFAULT_USER_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION`.
- Ist der Login aus, laufen alle Anfragen als Default-User. Ohne `DEFAULT_USER_PASSWORD` erhält der Default-User ein Zufallspasswort und kann sich nicht anmelden.

Weitere Details: [API.md](../../../../docs/API.md), [ARCHITEKTUR.md](../../../../ARCHITEKTUR.md).

## Daten

- Tabelle `app_users` (Benutzername, E-Mail, BCrypt-Hash, Rolle, Version). Sie stammt aus dem Bestandsschema; Flyway übernimmt dieses Schema als Baseline (V1). Siehe [DATENBANK.md](../../../../docs/DATENBANK.md).
- V3, V5 und V7 verknüpfen fachliche Tabellen über `owner_id` mit `app_users`.
- Im Browser: `localStorage`-Schlüssel `authToken`.

## Tests

- `backend/src/test/.../slices/auth/framework/security/SecurityContextCurrentUserGatewayTest.java`: anonyme Anfrage bei aktivem und bei ausgeschaltetem Login, angemeldeter Benutzer in beiden Modi.
- `backend/src/test/.../slices/auth/usecase/UserAccountInteractorTest.java`: Hashen von Klartext-Passwörtern, Default-User mit und ohne Passwort.
- `AuthInteractorRegisterTest`: Registrierung geschlossen, falscher und fehlender Code, richtiger Code; Bestätigungspflicht mit und ohne Mailversand; Login mit nicht bestätigter Adresse.
- `AccountTokensTest`: nur Hash gespeichert, einmalig, Ablauf, falscher Zweck, neuer Token ersetzt alten, Intervall gegen Wiederholung.
- `EmailConfirmationInteractorTest`, `PasswordResetInteractorTest`: Ablauf mit Link, unbekannte und nicht bestätigte Adresse, Mailfehler, ohne Mailversand.
- `framework/mail/MailTemplateRendererTest`: alle Platzhalter gefüllt, HTML-Escape nur im HTML-Teil, fehlender Wert, Link mit Fragment.
- Frontend: `usecase/accountLink.js` mit `node --test` (Token aus dem Fragment, Passwortprüfung); die Testdatei liegt nicht im Projekt.
- `framework/config/RegistrationPropertiesTest`: Code leer oder nur Leerzeichen, exakter Vergleich, `toString` ohne Code.
- Für den Login im `AuthInteractor`, den `AuthController` und das Frontend gibt es keine Tests.
- `backend/database/migration-test/synthetic.sql` legt für den Migrationstest einen Default-User mit Klartext-Passwort an. Ob der Test das Hashen beim Start explizit prüft, ist unklar; das Skript prüft nur die Antworten der GET-Endpunkte.

## Offene Punkte

- Nach der Registrierung meldet die Seite nicht automatisch an.
- `GET /api/auth/check-email/{email}` verrät, ob eine Adresse registriert ist. Die gleichen Antworten der Mail-Endpunkte schützen darum nur begrenzt.
- Ein JWT bleibt nach dem Passwort-Reset bis zum Ablauf gültig (`JWT_EXPIRATION`, 24 Stunden). Eine Abmeldung aller Sitzungen fehlt.
- Nicht bestätigte Konten bleiben in der Datenbank und belegen Benutzername und Adresse. Ein Aufräumen fehlt.
- Der Administrator kann kein Passwort zurücksetzen.
- Ein angemeldeter Benutzer kann `/login` weiterhin öffnen. Die Seite leitet nicht weiter, auch nicht bei ausgeschaltetem Login.
- Nach dem Neuladen kennt das Frontend nur das Token, nicht den Benutzernamen.
- Das Frontend nutzt die Lebensdauer des Tokens aus der Login-Antwort nicht. Ein abgelaufenes Token führt erst beim nächsten 401 zur Abmeldung.
- Das Frontend prüft die Längen aus `RegisterRequestDTO` nicht (Benutzername 3 bis 20, E-Mail 5 bis 50, Passwort 6 bis 100 Zeichen). Erst das Backend meldet den Fehler.
- Es gibt keine Begrenzung der Login-Versuche. Ein Angreifer kann Passwörter und Codes ohne Pause ausprobieren. Die Mail-Endpunkte begrenzen nur pro Konto, nicht pro IP.
- Die Endpunkte `/api/auth/test` und `/api/auth/debug` sind öffentlich und ohne Zweck für das Frontend.
- Beschriftungen sind gemischt Deutsch und Englisch ("Password", "Logging in...").
