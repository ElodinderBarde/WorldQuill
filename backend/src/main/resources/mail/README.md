# Mail-Vorlagen

Je Vorlage gibt es eine HTML-Datei und eine Textdatei. Das Backend sendet beide als `multipart/alternative`.
Mailprogramme ohne HTML zeigen den Text. Spamfilter bewerten Mails mit beiden Teilen besser.

| Vorlage | Betreff | Platzhalter |
|---|---|---|
| `registration-confirm` | RealmQuill: E-Mail-Adresse bestätigen | `username`, `actionUrl`, `validHours`, `supportEmail` |
| `password-reset` | RealmQuill: Passwort zurücksetzen | `username`, `actionUrl`, `validMinutes`, `supportEmail` |

Platzhalter haben die Form `{{name}}`. `MailTemplateRenderer` escapt jeden Wert im HTML-Teil (der Benutzername kommt vom Benutzer).
Ein Platzhalter ohne Wert führt zu einem Fehler, nicht zu einer Mail mit `{{...}}`.

`actionUrl` hat die Form `https://realmquill.com/reset-password#token=...`. Der Token steht im Fragment (`#`):
Browser senden das Fragment nie an einen Server. Darum steht er weder im Access-Log von nginx noch bei Cloudflare
noch im Referer. Die Frontend-Seite liest ihn und sendet ihn per POST.

Regeln für Änderungen:

- Nur Inline-Styles und Tabellen-Layout. Gmail und Outlook entfernen `<style>`-Blöcke teilweise.
- Keine externen Bilder. Viele Mailprogramme blockieren sie, und ein Bild ohne Text erhöht den Spam-Wert.
- Der Link steht zusätzlich als Klartext in der Mail, falls der Knopf nicht funktioniert.
