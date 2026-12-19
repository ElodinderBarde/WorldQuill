# Server-Betrieb

Dieser Ordner enthält alles, um WorldQuill auf dem Server (Ubuntu mit Docker) aufzubauen und zu aktualisieren.
Der Server lässt sich damit jederzeit aus dem Repository neu aufbauen.

## Aufbau auf dem Server

| Teil | Wo | Wie |
|---|---|---|
| Datenbank | Container `worldquill-mysql` (MySQL 8.4.9) | Docker Compose, Port nur auf `127.0.0.1:3306` |
| Daten der Datenbank | Volume `worldquill_mysql` | extern: `docker compose down -v` löscht es nicht |
| Backend | `/opt/worldquill/backend-<port>.jar` | zwei Slots: systemd-Template `worldquill-backend@.service`, Instanzen `worldquill-backend@8081` und `@8083`, nur auf `127.0.0.1`. Im Normalbetrieb läuft ein Slot. |
| Aktiver Slot | `deploy/nginx/backend-upstream.inc` | erzeugt von `deploy.sh`, nicht im Git; Nginx sendet `/api` an diesen Port |
| Konfiguration Backend | `/etc/worldquill/backend.env` | Vorlage `backend.env.example`, Rechte 600 |
| Passwörter Datenbank | `deploy/.env` | Vorlage `.env.example`, Rechte 600, nicht im Git |
| Webserver | Container `worldquill-nginx` | Host-Netz, Port 80, Konfiguration `nginx/default.conf` |
| Zugang aus dem Internet | Container `worldquill-cloudflared` | Cloudflare Tunnel zu `https://realmquill.com`, Token in `deploy/.env` |
| Frontend | `/srv/worldquill/www` | Build aus `frontend/dist` |
| Karten und NPC-Bilder | `/srv/worldquill/assets` | nicht im Git, Nginx liefert sie unter `/Maps/` und `/npc-images/` aus |
| Android-Apps | `/srv/worldquill/assets/downloads/realmquill-chat.apk` (Spieler), `realmquill-world.apk` (Spielleiter) | nicht im Git, Nginx liefert sie unter `/downloads/` aus; Links unter Einstellungen > Android-Apps, die Spieler-App zusätzlich auf der Seite `/chat` |
| Datenbank-Oberfläche | Container `worldquill-adminer` | nur bei Bedarf (`--profile admin`), nur `127.0.0.1:8082`, Zugriff per SSH-Tunnel |
| Hochgeladene Bilder | `/srv/worldquill/images` | `IMAGE_DIRECTORY` |
| Quellbücher des Admins (geteilt) | `/srv/worldquill/source-books` | `SOURCE_BOOKS_DIRECTORY`. Dateiname = Quelle der Monster + `.pdf`. Kopieren vom PC: `scp -r .\source-books\ <benutzer>@<server>:/srv/worldquill/` (Doppelpunkt nach dem Server nicht vergessen). Kein Neustart nötig. |
| Ausgeschnittene Seiten (Cache) | `/srv/worldquill/source-books/page-cache` | `SOURCE_BOOK_PAGES_DIRECTORY` (optional). Das Backend legt den Ordner an und räumt ihn selbst auf (30 Tage ungenutzt). Löschen ist jederzeit erlaubt; die Seiten entstehen beim nächsten Öffnen neu. |
| Eigene Quellbücher der Benutzer | `/srv/worldquill/source-books/own` | `OWN_SOURCE_BOOKS_DIRECTORY` (optional). Upload über die Seite; das Backend legt den Ordner selbst an. Nicht in der täglichen Datenbanksicherung. |
| Freigabe der Quellbücher | `/srv/worldquill/source-access.json` | `SOURCE_ACCESS_FILE`, Vorlage `source-access.example.json`. Admins und Tester sehen alle Bücher ohne Eintrag. Fehlt die Datei, sehen die übrigen Benutzer nur eigene Inhalte (Quelle leer oder „Eigene“). Änderungen gelten ohne Neustart. |
| Sicherungen | `/mnt/usb/backup/worldquill` | täglich 03:00, 14 Tage; sonst `~/backup/worldquill` |

## Skripte

| Skript | Läuft auf | Zweck |
|---|---|---|
| `scripts/install-from-local.sh` | PC (Git Bash) | Ersteinrichtung in einem Schritt: lokale Datenbank exportieren, Export und Bilder kopieren, Server-Repository auf `origin/main` setzen, `setup-server.sh` starten |
| `scripts/setup-server.sh` | Server | Ordner, Passwörter, Datenbank, Import, Backend-Slots, Frontend, Nginx, sudo-Regel, Cronjob. Ersetzt den alten Einzel-Service. Jeder Schritt prüft zuerst seinen Zustand. Das Skript darf mehrmals laufen. |
| `scripts/deploy.sh` | Server | Aktualisieren ohne Ausfall: `git pull`, bauen, Datenbank sichern, neues Backend im freien Slot starten, Nginx umschalten, alten Slot stoppen, Frontend veröffentlichen |
| `scripts/restart-backend.sh` | Server | Backend ohne Ausfall neu starten, gleiche Version (nach einer Änderung an `backend.env`) |
| `scripts/backup-db.sh` | Server | Datenbank sichern (gzip), alte Sicherungen löschen |
| `scripts/import-dump.sh` | Server | Export importieren (MySQL oder MariaDB). Ohne `--replace` nur in eine leere Datenbank. |
| `scripts/db-status.sh` | Server | Fehlersuche beim Start: Service, letzte Flyway-Migrationen, Verbindungen, offene Transaktionen, blockierende Verbindungen. Liest keine Tabelleninhalte und keine SQL-Texte. `--kill-blockers` beendet blockierende Verbindungen nach einer Rückfrage. |
| `scripts/common.sh` | Server | Gemeinsame Pfade und Funktionen |

## Ersteinrichtung

Voraussetzungen auf dem Server: Docker mit Compose, Java 21, Node.js 20, npm, rsync, git mit Zugriff auf GitHub (SSH-Schlüssel).
Der Benutzer ist in der Gruppe `docker` und darf `sudo` verwenden.

1. In Cloudflare (Plan Free): Domain `realmquill.com` aktiv, Tunnel angelegt, Token bereit (siehe Abschnitt Cloudflare Tunnel).
2. Alles committen und pushen. Der Server holt den Stand von `origin/main`.
3. Auf dem PC im Projektordner (Git Bash):

   ```bash
   bash deploy/scripts/install-from-local.sh
   ```

   Das Skript liest `DB_URL`, `DB_USERNAME` und `DB_PASSWORD` aus der lokalen `.env`.
   `sudo` fragt auf dem Server einmal nach dem Passwort. Das Skript fragt nach dem Token des Tunnels. Nur Enter: weiter ohne Tunnel (nur LAN), später das Skript erneut starten.
   Die Bilder (etwa 650 MB) kopiert das Skript nur beim ersten Mal. Danach: `SKIP_ASSETS=1 bash deploy/scripts/install-from-local.sh`.

Im Router ist nichts zu öffnen. Der Anschluss liegt hinter CGNAT (keine eigene öffentliche IPv4-Adresse),
darum funktioniert eine Port-Weiterleitung nicht.

## Cloudflare Tunnel

Der Container `cloudflared` baut die Verbindung von innen zu Cloudflare auf. Cloudflare beantwortet die Anfragen an
`https://realmquill.com` (mit Zertifikat) und leitet sie durch den Tunnel an Nginx weiter.

- DNS von `realmquill.com`: Nameserver bei Cloudflare. Die Domain bleibt bei Hostinger registriert.
- Tunnel: Cloudflare-Dashboard, Networks, Tunnels. Typ Cloudflared, Umgebung Docker.
- Public Hostname: `realmquill.com` (und `www`), Service `HTTP`, URL `localhost:80`.
- Token: nur in `deploy/.env` auf dem Server. Ein neues Token im Dashboard macht das alte ungültig;
  danach `CLOUDFLARE_TUNNEL_TOKEN` in `deploy/.env` ersetzen und `docker compose --profile tunnel up -d cloudflared` ausführen.
- Der Chat-Kanal bleibt offen, weil das Backend regelmässig ein Lebenszeichen sendet. Cloudflare trennt
  Verbindungen ohne Daten nach 100 Sekunden.

Ohne Export (leere Datenbank): auf dem Server `bash ~/WorldQuill/deploy/scripts/setup-server.sh`.
Flyway legt dann das Schema an. In `/etc/worldquill/backend.env` vorher `DEFAULT_USER_PASSWORD` setzen.

## Aktualisieren

```bash
bash ~/WorldQuill/deploy/scripts/deploy.sh
```

Das automatische Update ist ausgeschaltet, bis der Timer aktiv ist (Abschnitt Automatisches Update).

Ablauf (Blue/Green auf einem Host). Das bisherige Backend bedient bis zum Umschalten alle Anfragen:

1. `git pull`, Backend in den freien Slot bauen (`/opt/worldquill/backend-<freier port>.jar`), Frontend nach `frontend/dist` bauen.
2. Datenbank sichern.
3. Freien Slot starten. Flyway führt dabei neue Migrationen aus. Das Skript wartet, bis `/api/auth/config` auf dem neuen Port antwortet.
4. `deploy/nginx/backend-upstream.inc` auf den neuen Port setzen, `nginx -s reload`. Laufende Anfragen enden auf dem alten Slot.
5. Neuen Slot für den Systemstart aktivieren, alten Slot deaktivieren und stoppen. Spring Boot wartet bis 30 s auf laufende Anfragen. Offene Chat-Verbindungen bauen sich danach selbst neu auf und laden verpasste Nachrichten.
6. Frontend veröffentlichen: zuerst die neuen Dateien, dann `index.html`, zuletzt das Löschen alter Dateien.

Startet der neue Slot nicht (Zeitablauf 240 s): Das Skript zeigt das Log dieses Starts und die blockierenden Verbindungen, stoppt den neuen Slot und bricht ab.
Das bisherige Backend und das bisherige Frontend bleiben aktiv. Ausnahme: Wartet die Migration auf eine Metadatensperre, bleibt der neue Slot gestartet (ohne Anfragen).
Ein Stopp würde das wartende `ALTER TABLE` in MySQL zurücklassen; es liefe später ohne Eintrag in `flyway_schema_history`.
Dann: `db-status.sh --kill-blockers`, danach `deploy.sh` erneut starten (siehe Prüfen und Fehlersuche).

Während eines Updates laufen zwei Java-Prozesse (je `-Xmx1g` aus `JAVA_OPTS`). Der Server braucht dafür freien Arbeitsspeicher.

### Automatisches Update

Der Timer `worldquill-auto-update@<benutzer>.timer` startet alle 10 Minuten `scripts/auto-update.sh`:

1. `git fetch`. Ohne neuen Commit auf `origin/main` endet das Skript.
2. Es fragt das aktive Backend nach den aktiven Benutzern (Anfrage in den letzten 15 Minuten), direkt über den Slot-Port: `/api/internal/update-status`. Nginx sperrt diesen Pfad von aussen (404).
3. 0 aktive Benutzer: `deploy.sh` läuft (Blue/Green wie oben). Sonst wartet das Skript bis zum nächsten Lauf, höchstens `WQ_AUTO_UPDATE_MAX_WAIT_MINUTES` (Standard 120). Danach läuft das Update trotzdem; es unterbricht niemanden.
4. Offene Seiten prüfen alle 5 Minuten, ob `index.html` ein neues Skript nennt. Dann erscheint oben «Neue Version» mit dem Knopf «Neu laden». Ohne Neuladen kann eine alte Seite Fehler zeigen, weil das Update alte Dateien löscht.
5. Schlägt `deploy.sh` fehl, versucht das Skript diesen Commit nicht erneut. Ein neuer Commit oder `deploy.sh` von Hand setzt das zurück.

Einschalten (einmalig, auf dem Server):

```bash
sudo install -m 644 ~/WorldQuill/deploy/systemd/worldquill-auto-update@.service ~/WorldQuill/deploy/systemd/worldquill-auto-update@.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now "worldquill-auto-update@$USER.timer"
```

Prüfen: `systemctl list-timers 'worldquill-auto-update@*'`, Log: `journalctl -u "worldquill-auto-update@$USER" -n 50`.
Ausschalten: `sudo systemctl disable --now "worldquill-auto-update@$USER.timer"`.
Der Admin-Bereich zeigt unter «Update» die Zahl der aktiven Benutzer.

Wichtig: Jede Migration muss rückwärtskompatibel sein (Abschnitt Migrationen), denn das Update läuft unbeaufsichtigt. Eine Migration, die das nicht erfüllt: Timer vorher ausschalten und von Hand aktualisieren.

Abweichung vom ursprünglichen Plan (mehrere Container, neue Benutzer nur auf einen Container): Das Backend läuft als zwei systemd-Slots, nicht als Container. Chat-Kanäle, Anmeldesperren und Zähler liegen im Speicher einer Instanz; zwei gleichzeitig aktive Instanzen mit verteilten Benutzern würden den Chat einer Runde trennen. Darum bleibt es bei einem aktiven Slot, und das Update wartet auf eine ruhige Zeit.

### Migrationen

Während Schritt 3 bis 5 arbeitet das alte Backend mit dem neuen Schema. Darum gilt für jede Migration: rückwärtskompatibel.

- Erlaubt: neue Tabelle, neue Spalte mit `NULL` oder mit `DEFAULT`, neuer Index.
- Nicht in einem Schritt: Spalte oder Tabelle umbenennen oder löschen, Typ ändern, `NOT NULL` ohne `DEFAULT`.
  Vorgehen in zwei Releases: zuerst neu hinzufügen und beides schreiben, im nächsten Release das Alte entfernen.
- Geht das nicht: Wartungsfenster ansagen. Das Update läuft technisch gleich, aber das alte Backend kann bis zum Umschalten Fehler liefern.

### Umstellung auf zwei Backend-Slots (einmalig)

Gilt für einen Server, der noch den Einzel-Service `worldquill-backend` hat. Auf dem Server:

```bash
cd ~/WorldQuill
git pull --ff-only
bash deploy/scripts/backup-db.sh
free -h                                   # während der Umstellung laufen zwei Backends
bash deploy/scripts/setup-server.sh
```

`setup-server.sh` fragt einmal nach dem sudo-Passwort. Es installiert das Template, startet Slot 8083 neben dem alten Service,
schaltet Nginx um, stoppt und entfernt danach den alten Service samt `/opt/worldquill/backend.jar` und ersetzt die sudo-Regel.
Die Seite bleibt dabei erreichbar.

Prüfen:

```bash
cat ~/WorldQuill/deploy/nginx/backend-upstream.inc     # server 127.0.0.1:8083;
systemctl list-units 'worldquill-backend*'             # nur worldquill-backend@8083 aktiv
sudo -l | grep worldquill-backend                      # start/stop/enable/disable für @8081 und @8083
bash ~/WorldQuill/deploy/scripts/db-status.sh
```

Optional: die Zeile `SERVER_PORT=8081` in `/etc/worldquill/backend.env` löschen. Sie wirkt nicht mehr, weil der Slot den Port als Argument übergibt.

Lief zuerst noch das alte `deploy.sh`: Es bricht bei `nginx -t` ab, weil `backend-upstream.inc` fehlt.
Nginx behält dabei die geladene Konfiguration, die Seite bleibt erreichbar. Danach die Schritte oben ausführen.

## Registrierungscode

Neue Konten brauchen den Code aus `REGISTRATION_CODE` in `/etc/worldquill/backend.env`.
Ohne Code ist die Registrierung geschlossen, und die Login-Seite zeigt den Knopf "Registrieren" nicht.

```bash
nano /etc/worldquill/backend.env      # Zeile REGISTRATION_CODE=... setzen oder ändern
bash ~/WorldQuill/deploy/scripts/restart-backend.sh
```

Einen Code nur an Beta-Tester weitergeben und nach der Beta ändern oder leeren.

## Template-Konto

Ein neues Konto kann mit Beispieldaten starten. Dazu ein normales Konto anlegen (zum Beispiel `vorlage`), dort die Beispielwelten erfassen und den Namen in `TEMPLATE_USER` eintragen.
Nach jeder Registrierung kopiert das Backend die Daten dieses Kontos in das neue Konto (wie Export und Import einer Sicherung).

```bash
nano /etc/worldquill/backend.env      # Zeile TEMPLATE_USER=vorlage setzen; leer = neue Konten starten leer
bash ~/WorldQuill/deploy/scripts/restart-backend.sh
```

- Die Kopie läuft nach der Registrierung in einer eigenen Transaktion. Scheitert sie, bleibt das Konto bestehen und startet leer. Das Log enthält dann eine Warnung (`TemplateAccountInitializer`).
- Änderungen am Template wirken nur für neue Konten. Bestehende Konten ändern sich nicht.
- Das Template-Konto selbst ist ein normales Konto. Sein Passwort gehört nur dem Betreiber.

## E-Mail-Versand

Das Backend sendet Mails über das Postfach `elodinadmin@realmquill.com` bei Hostinger (SMTP).
Vorlagen: `backend/src/main/resources/mail/` (siehe README dort).

- Mit Mailversand müssen neue Konten ihre Adresse bestätigen, und die Login-Seite zeigt "Passwort vergessen?".
- Ohne `MAIL_HOST` sendet das Backend keine Mails. Neue Konten sind dann sofort aktiv, und der Login prüft die Bestätigung nicht.
- Bestehende Konten gelten nach der Migration V53 als bestätigt.
- `PUBLIC_BASE_URL` muss die öffentliche Adresse sein (`https://realmquill.com`). Sonst führen die Links in den Mails ins Leere.

1. Die Zeilen `MAIL_*`, `PUBLIC_BASE_URL`, `MAIL_CONFIRMATION_VALIDITY` und `PASSWORD_RESET_VALIDITY` aus `deploy/backend.env.example`
   in `/etc/worldquill/backend.env` übernehmen. `setup-server.sh` ändert eine bestehende Datei nicht.
2. `MAIL_PASSWORD` von Hand eintragen (Passwort des Postfachs, nicht des Hostinger-Kontos).
3. Backend neu starten: `bash ~/WorldQuill/deploy/scripts/restart-backend.sh`.

| Einstellung | Wert |
|---|---|
| SMTP-Server | `smtp.hostinger.com` |
| Port und Verschlüsselung | 465 mit SSL/TLS (`smtps`), alternativ 587 mit STARTTLS |
| Benutzer | volle Adresse `elodinadmin@realmquill.com` |
| Absender (`MAIL_FROM`) | gleich wie Benutzer, sonst schlägt die DMARC-Prüfung fehl |

DNS (die Nameserver liegen bei Cloudflare, also dort eintragen, nicht bei Hostinger).
Die genauen Werte zeigt Hostinger unter E-Mail > Domain > DNS-Einträge. Alle Einträge als "Nur DNS" (graue Wolke):

| Typ | Name | Zweck |
|---|---|---|
| MX | `@` | Empfang (`mx1.hostinger.com`, `mx2.hostinger.com`) |
| TXT | `@` | SPF, zum Beispiel `v=spf1 include:_spf.mail.hostinger.com ~all`. Nur ein SPF-Eintrag pro Domain. |
| CNAME | `hostingermail-a._domainkey` usw. | DKIM-Signatur (Werte aus Hostinger übernehmen) |
| TXT | `_dmarc` | DMARC, zum Start `v=DMARC1; p=none; rua=mailto:elodinadmin@realmquill.com` |

Prüfen:

- Ausgehende Verbindung vom Server: `nc -vz smtp.hostinger.com 465` (manche Provider sperren ausgehende SMTP-Ports).
- Zustellung und Spam-Wert: Testmail an die Adresse von mail-tester.com senden. Ziel: SPF, DKIM und DMARC "pass".
- Log beim Versand: `journalctl -u 'worldquill-backend@*' -f | grep -i mail`.

## Hintergrundaufträge

Lange Arbeiten (Karte veröffentlichen mit Shops und NPCs) laufen im Backend in einer Warteschlange (Tabelle
`background_job`, V64). Die Webanfragen bleiben dadurch frei.

- Gleichzeitige Aufträge: `JOB_WORKERS` (Standard 2), pro Benutzer einer. Jeder Auftrag braucht eine Datenbankverbindung:
  `DB_POOL_SIZE` (Standard 12) = 10 für Webanfragen + `JOB_WORKERS`. Beide Werte optional in `backend.env`.
- Beim Deploy laufen kurz zwei Slots. Beide nehmen Aufträge; ein Auftrag läuft trotzdem nur einmal (bedingtes UPDATE).
  Der alte Slot beendet seine Aufträge beim Stopp nach dem nächsten Teilschritt (höchstens 60 s) und stellt sie zurück in
  die Warteschlange. Ein Auftrag ohne Lebenszeichen seit 5 Minuten (Absturz) wartet wieder; nach 3 Versuchen gilt er
  als fehlgeschlagen.
- Log: `journalctl -u 'worldquill-backend@*' | grep -i 'auftrag\|veroeffentlicht'`.
- Stand in der Datenbank (nur Status, keine Inhalte): `SELECT status, COUNT(*) FROM background_job GROUP BY status;`

## Sichern und Wiederherstellen

```bash
bash ~/WorldQuill/deploy/scripts/backup-db.sh
bash ~/WorldQuill/deploy/scripts/import-dump.sh --replace /mnt/usb/backup/worldquill/worldquill_<datum>.sql.gz
```

`--replace` sichert zuerst den aktuellen Stand, leert dann die Datenbank und importiert den Export.

## Prüfen und Fehlersuche

| Prüfung | Befehl |
|---|---|
| Aktiver Slot | `cat ~/WorldQuill/deploy/nginx/backend-upstream.inc` |
| Backend-Log (beide Slots) | `journalctl -u 'worldquill-backend@*' -f` |
| Backend direkt | `curl -i http://127.0.0.1:<port>/api/auth/config` (Port des aktiven Slots) |
| Über Nginx | `curl -i http://127.0.0.1/api/auth/config` |
| Über den Tunnel | `curl -i https://realmquill.com/api/auth/config` |
| Tunnel-Log | `docker logs -f worldquill-cloudflared` |
| Container | `docker compose --project-directory ~/WorldQuill/deploy ps` |
| Nginx-Konfiguration | `docker exec worldquill-nginx nginx -t` |
| Tabellen in der Datenbank | `docker exec worldquill-mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -e "SHOW TABLES" worldquill'` |

Das Backend bleibt bei "Migrating schema ... to version N" stehen:
Die Migration wartet auf eine Metadatensperre. Eine andere Verbindung (MySQL-Konsole, Adminer, lokales Backend über einen
SSH-Tunnel) hat eine offene Transaktion auf derselben Tabelle. MySQL wartet dann ohne Meldung im Log.

1. `bash ~/WorldQuill/deploy/scripts/db-status.sh` zeigt die blockierende Verbindung (`blocking_pid`, Benutzer und Host).
2. Das Programm dieser Verbindung schliessen, oder `bash ~/WorldQuill/deploy/scripts/db-status.sh --kill-blockers`.
3. Die Migration läuft danach im neuen Slot von selbst weiter.
   Prüfen: `db-status.sh` (neue Zeile in der Flyway-Liste mit `success` 1, neuer Slot antwortet).
4. `deploy.sh` erneut starten. Es stoppt den wartenden Slot (die Migration ist dann fertig), baut neu und schaltet um.

`deploy.sh` warnt vor dem Start des neuen Slots vor offenen Transaktionen und zeigt nach einem Zeitablauf die blockierenden Verbindungen.
Solange die Migration wartet, können auch Anfragen des aktiven Backends auf dieselbe Tabelle hängen: MySQL stellt sie hinter das wartende `ALTER TABLE`.

Ein Import aus MariaDB scheitert an einer Stelle, die `import-dump.sh` nicht umwandelt: Meldung und Zeilennummer notieren,
die Regel in `convert_for_mysql` ergänzen, dann `import-dump.sh --replace` erneut ausführen.

## Sicherheit

- Passwörter und Token stehen nur in `deploy/.env` und `/etc/worldquill/backend.env` (Rechte 600), nie im Git.
- Datenbank und Backend lauschen nur auf `127.0.0.1`. Nginx lauscht auf Port 80 im LAN.
  Im Router ist kein Port offen; aus dem Internet geht es nur über den Tunnel (HTTPS).
- Cloudflare sieht den Datenverkehr unverschlüsselt (Ende der HTTPS-Verbindung bei Cloudflare).
- `docker compose down -v` löscht das Volume der Datenbank nicht (extern). Ein Löschen braucht `docker volume rm worldquill_mysql`.
- Die sudo-Regel erlaubt ohne Passwort nur `systemctl start|stop|enable|disable` für `worldquill-backend@8081` und `worldquill-backend@8083`.

## Offene Punkte

- Die Firewall (`ufw`) ist nicht geprüft.
- Im LAN (`http://<server-ip>`) läuft die Verbindung ohne HTTPS.

## Android-Apps veröffentlichen und aktualisieren

Die Apps (Projekte `RealmQuillChat` und `RealmQuillWorld`) liegen nicht in diesem Repository. Nach einem neuen Release-Build auf dem PC, im Ordner des Projekts:

```powershell
# Spieler-App (RealmQuillChat)
scp app\build\outputs\apk\release\app-release.apk elodin@192.168.1.11:/srv/worldquill/assets/downloads/realmquill-chat.apk
# Spielleiter-App (RealmQuillWorld)
scp app\build\outputs\apk\release\app-release.apk elodin@192.168.1.11:/srv/worldquill/assets/downloads/realmquill-world.apk
```

Foundry-Modul: `node tools/foundry-module/build.mjs` auf dem PC, danach `scp tools/foundry-module/dist/* <benutzer>@<server>:/srv/worldquill/assets/downloads/foundry/` (Ordner einmal anlegen: `mkdir -p /srv/worldquill/assets/downloads/foundry`). Foundry installiert das Modul über `https://realmquill.com/downloads/foundry/module.json` und zeigt Updates, sobald `version` steigt. Die Erweiterung verbindet sich über `/api/foundry-relay/` (SSE, eigene Nginx-Regel ohne Buffering wie beim Chat).

Der Ordner `downloads` muss einmal angelegt sein: `mkdir -p /srv/worldquill/assets/downloads`. Ein Neustart ist nicht nötig. Der Dateiname bleibt bei jeder Version gleich, damit die Links stimmen. Einstellungen > Android-Apps prüft beim Öffnen, ob die Datei da ist: ohne Datei steht dort "Noch nicht verfügbar", mit Datei der Link. Eine App veröffentlichen heisst also nur: Datei kopieren.
