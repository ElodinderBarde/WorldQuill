# Server-Betrieb

Dieser Ordner enthält alles, um WorldQuill auf dem Server (Ubuntu mit Docker) aufzubauen und zu aktualisieren.
Der Server lässt sich damit jederzeit aus dem Repository neu aufbauen.

## Aufbau auf dem Server

| Teil | Wo | Wie |
|---|---|---|
| Datenbank | Container `worldquill-mysql` (MySQL 8.4.9) | Docker Compose, Port nur auf `127.0.0.1:3306` |
| Daten der Datenbank | Volume `worldquill_mysql` | extern: `docker compose down -v` löscht es nicht |
| Backend | `/opt/worldquill/backend.jar` | systemd-Service `worldquill-backend`, nur auf `127.0.0.1:8081` |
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
| `scripts/setup-server.sh` | Server | Ordner, Passwörter, Datenbank, Import, Backend-Service, Frontend, Nginx, sudo-Regel, Cronjob. Jeder Schritt prüft zuerst seinen Zustand. Das Skript darf mehrmals laufen. |
| `scripts/deploy.sh` | Server | Aktualisieren: `git pull`, bauen, Datenbank sichern, Backend neu starten, Nginx neu laden |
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

Das Skript sichert die Datenbank vor dem Neustart. Neue Flyway-Migrationen laufen beim Start des Backends.
Es gibt absichtlich keine automatische Aktualisierung: Eine Migration soll nicht unbeaufsichtigt auf echten Daten laufen.

## Registrierungscode

Neue Konten brauchen den Code aus `REGISTRATION_CODE` in `/etc/worldquill/backend.env`.
Ohne Code ist die Registrierung geschlossen, und die Login-Seite zeigt den Knopf "Registrieren" nicht.

```bash
nano /etc/worldquill/backend.env      # Zeile REGISTRATION_CODE=... setzen oder ändern
sudo systemctl restart worldquill-backend
```

Einen Code nur an Beta-Tester weitergeben und nach der Beta ändern oder leeren.

## Template-Konto

Ein neues Konto kann mit Beispieldaten starten. Dazu ein normales Konto anlegen (zum Beispiel `vorlage`), dort die Beispielwelten erfassen und den Namen in `TEMPLATE_USER` eintragen.
Nach jeder Registrierung kopiert das Backend die Daten dieses Kontos in das neue Konto (wie Export und Import einer Sicherung).

```bash
nano /etc/worldquill/backend.env      # Zeile TEMPLATE_USER=vorlage setzen; leer = neue Konten starten leer
sudo systemctl restart worldquill-backend
```

- Die Kopie läuft nach der Registrierung in einer eigenen Transaktion. Scheitert sie, bleibt das Konto bestehen und startet leer. Das Log enthält dann eine Warnung (`TemplateAccountInitializer`).
- Änderungen am Template wirken nur für neue Konten. Bestehende Konten ändern sich nicht.
- Das Template-Konto selbst ist ein normales Konto. Sein Passwort gehört nur dem Betreiber.

## Sichern und Wiederherstellen

```bash
bash ~/WorldQuill/deploy/scripts/backup-db.sh
bash ~/WorldQuill/deploy/scripts/import-dump.sh --replace /mnt/usb/backup/worldquill/worldquill_<datum>.sql.gz
```

`--replace` sichert zuerst den aktuellen Stand, leert dann die Datenbank und importiert den Export.

## Prüfen und Fehlersuche

| Prüfung | Befehl |
|---|---|
| Backend-Log | `journalctl -u worldquill-backend -f` |
| Backend direkt | `curl -i http://127.0.0.1:8081/api/auth/config` |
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
3. Die Migration läuft danach von selbst weiter. Ein Neustart des Backends ist nicht nötig.
   Prüfen: `curl -i http://127.0.0.1:8081/api/auth/config` und `db-status.sh` (neue Zeile in der Flyway-Liste mit `success` 1).

`deploy.sh` warnt vor dem Neustart vor offenen Transaktionen und zeigt nach einem Zeitablauf die blockierenden Verbindungen.

Ein Import aus MariaDB scheitert an einer Stelle, die `import-dump.sh` nicht umwandelt: Meldung und Zeilennummer notieren,
die Regel in `convert_for_mysql` ergänzen, dann `import-dump.sh --replace` erneut ausführen.

## Sicherheit

- Passwörter und Token stehen nur in `deploy/.env` und `/etc/worldquill/backend.env` (Rechte 600), nie im Git.
- Datenbank und Backend lauschen nur auf `127.0.0.1`. Nginx lauscht auf Port 80 im LAN.
  Im Router ist kein Port offen; aus dem Internet geht es nur über den Tunnel (HTTPS).
- Cloudflare sieht den Datenverkehr unverschlüsselt (Ende der HTTPS-Verbindung bei Cloudflare).
- `docker compose down -v` löscht das Volume der Datenbank nicht (extern). Ein Löschen braucht `docker volume rm worldquill_mysql`.
- Die sudo-Regel erlaubt ohne Passwort nur `systemctl restart worldquill-backend`.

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

Der Ordner `downloads` muss einmal angelegt sein: `mkdir -p /srv/worldquill/assets/downloads`. Ein Neustart ist nicht nötig. Der Dateiname bleibt bei jeder Version gleich, damit die Links stimmen. Einstellungen > Android-Apps prüft beim Öffnen, ob die Datei da ist: ohne Datei steht dort "Noch nicht verfügbar", mit Datei der Link. Eine App veröffentlichen heisst also nur: Datei kopieren.
