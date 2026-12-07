#!/usr/bin/env bash
# Shared settings and functions of the server scripts. Values from the environment win.

WQ_REPO_DIR="${WQ_REPO_DIR:-$HOME/WorldQuill}"
WQ_DEPLOY_DIR="$WQ_REPO_DIR/deploy"

WQ_SRV_DIR="${WQ_SRV_DIR:-/srv/worldquill}"
WQ_WWW_DIR="$WQ_SRV_DIR/www"
WQ_ASSETS_DIR="$WQ_SRV_DIR/assets"
WQ_IMAGES_DIR="$WQ_SRV_DIR/images"
WQ_SOURCE_BOOKS_DIR="$WQ_SRV_DIR/source-books"
# Large image folders of frontend/public that are not in Git. Nginx serves them from WQ_ASSETS_DIR.
WQ_ASSET_FOLDERS=(Maps npc-images)

WQ_APP_DIR="${WQ_APP_DIR:-/opt/worldquill}"
WQ_ETC_DIR=/etc/worldquill
WQ_BACKEND_ENV="$WQ_ETC_DIR/backend.env"
# Two slots of the backend (blue/green): an update starts the new version in the free slot while the active slot
# keeps serving, then nginx switches over. The slot is the port; 8082 belongs to Adminer.
WQ_BACKEND_PORTS=(8081 8083)
WQ_SERVICE_TEMPLATE=worldquill-backend@
WQ_SYSTEMD_DIR=/etc/systemd/system
# Single service before the slots; setup-server.sh replaces it once (retire_legacy_service).
WQ_LEGACY_SERVICE=worldquill-backend
WQ_LEGACY_PORT=8081
WQ_LEGACY_JAR="$WQ_APP_DIR/backend.jar"
# Generated, not in Git: the server line of the upstream that default.conf includes. Single source of the active slot.
WQ_UPSTREAM_FILE="$WQ_DEPLOY_DIR/nginx/backend-upstream.inc"
# Time for the nginx workers to take the new upstream before the old slot stops accepting connections.
WQ_SWITCH_GRACE_SECONDS=2

WQ_DB_CONTAINER=worldquill-mysql
WQ_DB_VOLUME=worldquill_mysql
WQ_DB_NAME=worldquill
WQ_WEB_CONTAINER=worldquill-nginx
WQ_TUNNEL_CONTAINER=worldquill-cloudflared
WQ_PUBLIC_DOMAIN=realmquill.com

WQ_IMPORT_DIR="${WQ_IMPORT_DIR:-$HOME/worldquill-import}"
WQ_BACKUP_DIR="${WQ_BACKUP_DIR:-/mnt/usb/backup/worldquill}"
WQ_BACKUP_FALLBACK_DIR="$HOME/backup/worldquill"
WQ_BACKUP_KEEP_DAYS=14
WQ_BACKUP_CRON_TIME="0 3 * * *"

WQ_HEALTH_PATH=/api/auth/config
WQ_PUBLIC_URL="http://127.0.0.1/api/auth/config"
WQ_START_TIMEOUT_SECONDS=240
WQ_POLL_SECONDS=3
WQ_HTTP_TIMEOUT_SECONDS=5

log() { printf '\033[1;36m[worldquill]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[worldquill] Warnung:\033[0m %s\n' "$*" >&2; }
fail() { printf '\033[1;31m[worldquill] FEHLER:\033[0m %s\n' "$*" >&2; exit 1; }

compose() {
    docker compose --project-directory "$WQ_DEPLOY_DIR" -f "$WQ_DEPLOY_DIR/docker-compose.yml" "$@"
}

# Runs one SQL statement as root inside the database container. The password stays inside the container.
db_query() {
    docker exec -i "$WQ_DB_CONTAINER" sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot -N -B -e "$1"' sh "$1"
}

# Same as db_query, but as a table with column names (for people, not for scripts).
db_query_table() {
    docker exec -i "$WQ_DB_CONTAINER" sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot -t -e "$1"' sh "$1"
}

# The diagnosis below reads only states, never table contents or SQL texts: the tables hold personal data.
show_flyway_history() {
    db_query_table "SELECT installed_rank, version, description, success, installed_on
                    FROM $WQ_DB_NAME.flyway_schema_history ORDER BY installed_rank DESC LIMIT 5"
}

show_open_transactions() {
    db_query_table "SELECT t.trx_mysql_thread_id AS id, p.user, p.host, p.command, t.trx_state, t.trx_started,
                           TIMESTAMPDIFF(SECOND, t.trx_started, NOW()) AS seconds
                    FROM information_schema.innodb_trx t
                    LEFT JOIN information_schema.processlist p ON p.id = t.trx_mysql_thread_id
                    ORDER BY t.trx_started"
}

# A migration (ALTER TABLE) waits for a metadata lock as long as another connection uses the table in an open
# transaction; MySQL waits up to lock_wait_timeout (default one year) and writes nothing to the log.
# The view also lists the waiting connection as blocker of itself (its own SHARED_UPGRADABLE lock of the ALTER):
# that row is left out, otherwise --kill-blockers would end the migration itself.
LOCK_WAITS_OF_OTHERS="FROM sys.schema_table_lock_waits WHERE object_schema = '$WQ_DB_NAME' AND blocking_pid <> waiting_pid"

show_lock_waits() {
    db_query_table "SELECT object_name, waiting_pid, waiting_lock_type, blocking_pid, blocking_lock_type, blocking_account
                    $LOCK_WAITS_OF_OTHERS"
}

blocking_connection_ids() {
    db_query "SELECT DISTINCT blocking_pid $LOCK_WAITS_OF_OTHERS"
}

kill_blocking_connections() {
    local ids
    ids="$(blocking_connection_ids)"
    if [[ -z "$ids" ]]; then
        log "Keine blockierende Verbindung."
        return
    fi
    warn "Diese Verbindungen blockieren: $(echo $ids). Ihre offenen Transaktionen gehen verloren (Rollback)."
    local answer
    read -r -p "Verbindungen beenden? (ja/nein) " answer
    [[ "$answer" == ja ]] || { log "Nichts beendet."; return; }
    local id
    for id in $ids; do
        db_query "KILL $id"
        log "Verbindung $id beendet."
    done
}

# Warns before a restart: an open transaction of another program blocks every migration on its tables.
warn_open_transactions() {
    local count
    count="$(db_query "SELECT COUNT(*) FROM information_schema.innodb_trx")"
    if (( count > 0 )); then
        warn "$count offene Transaktion(en). Eine Migration auf denselben Tabellen wartet, bis sie enden."
        show_open_transactions
    fi
}

tunnel_configured() {
    grep -q '^CLOUDFLARE_TUNNEL_TOKEN=.' "$WQ_DEPLOY_DIR/.env" 2>/dev/null
}

db_table_count() {
    db_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$WQ_DB_NAME'"
}

wait_for_healthy() {
    local container="$1"
    local waited=0
    until [[ "$(docker inspect -f '{{.State.Health.Status}}' "$container" 2>/dev/null)" == healthy ]]; do
        if (( waited >= WQ_START_TIMEOUT_SECONDS )); then
            fail "$container ist nach $WQ_START_TIMEOUT_SECONDS Sekunden nicht bereit."
        fi
        sleep "$WQ_POLL_SECONDS"
        waited=$(( waited + WQ_POLL_SECONDS ))
    done
}

# Returns 0 as soon as the URL answers with a 2xx status, 1 after the timeout.
wait_for_url() {
    local url="$1"
    local timeout_seconds="$2"
    local waited=0
    until curl -fsS -o /dev/null --max-time "$WQ_HTTP_TIMEOUT_SECONDS" "$url" 2>/dev/null; do
        if (( waited >= timeout_seconds )); then
            return 1
        fi
        sleep "$WQ_POLL_SECONDS"
        waited=$(( waited + WQ_POLL_SECONDS ))
    done
}

backup_directory() {
    if mkdir -p "$WQ_BACKUP_DIR" 2>/dev/null && [[ -w "$WQ_BACKUP_DIR" ]]; then
        printf '%s\n' "$WQ_BACKUP_DIR"
        return
    fi
    warn "$WQ_BACKUP_DIR ist nicht beschreibbar. Sicherung nach $WQ_BACKUP_FALLBACK_DIR."
    mkdir -p "$WQ_BACKUP_FALLBACK_DIR"
    printf '%s\n' "$WQ_BACKUP_FALLBACK_DIR"
}

backend_unit() {
    printf '%s%s\n' "$WQ_SERVICE_TEMPLATE" "$1"
}

backend_jar() {
    printf '%s/backend-%s.jar\n' "$WQ_APP_DIR" "$1"
}

backend_url() {
    printf 'http://127.0.0.1:%s%s\n' "$1" "$WQ_HEALTH_PATH"
}

slot_running() {
    systemctl is-active --quiet "$(backend_unit "$1")"
}

legacy_service_installed() {
    [[ -f "$WQ_SYSTEMD_DIR/$WQ_LEGACY_SERVICE.service" ]]
}

# deploy.sh needs the slots; the switch from the single service needs sudo with password (setup-server.sh).
require_backend_slots() {
    if legacy_service_installed || [[ ! -f "$WQ_SYSTEMD_DIR/$WQ_SERVICE_TEMPLATE.service" ]]; then
        fail "Die Backend-Slots sind nicht eingerichtet. Einmalig: bash $WQ_DEPLOY_DIR/scripts/setup-server.sh (README, Abschnitt Umstellung auf zwei Backend-Slots)."
    fi
}

# Before the first switch the file is missing, and the single service of the old setup serves on its port.
active_backend_port() {
    if [[ ! -f "$WQ_UPSTREAM_FILE" ]]; then
        printf '%s\n' "$WQ_LEGACY_PORT"
        return
    fi
    local port
    port="$(sed -n 's/^server 127\.0\.0\.1:\([0-9][0-9]*\);$/\1/p' "$WQ_UPSTREAM_FILE")"
    [[ " ${WQ_BACKEND_PORTS[*]} " == *" $port "* ]] || fail "$WQ_UPSTREAM_FILE nennt keinen bekannten Slot."
    printf '%s\n' "$port"
}

free_backend_port() {
    local active="$1"
    local port
    for port in "${WQ_BACKEND_PORTS[@]}"; do
        if [[ "$port" != "$active" ]]; then
            printf '%s\n' "$port"
            return
        fi
    done
}

# Nginx mounts the folder, not the file: the rename makes the complete new file visible at once.
write_backend_upstream() {
    local port="$1"
    local draft
    draft="$(mktemp "$WQ_UPSTREAM_FILE.XXXXXX")"
    printf '# Generated by deploy/scripts/common.sh (active slot of the backend). Not in Git.\nserver 127.0.0.1:%s;\n' \
        "$port" > "$draft"
    chmod 644 "$draft"
    mv -f "$draft" "$WQ_UPSTREAM_FILE"
}

# Without the file nginx does not start: default.conf includes it.
ensure_backend_upstream() {
    [[ -f "$WQ_UPSTREAM_FILE" ]] && return 0
    write_backend_upstream "$(active_backend_port)"
}

# A slot that waits for a metadata lock must not stop: MySQL keeps the waiting ALTER TABLE of the closed connection
# and runs it later, without an entry in flyway_schema_history. The next start then fails on the same migration.
stop_slot_unless_migrating() {
    local port="$1"
    if [[ -n "$(blocking_connection_ids)" ]]; then
        show_lock_waits
        fail "Slot $port wartet auf eine Sperre (Migration). Zuerst: bash $WQ_DEPLOY_DIR/scripts/db-status.sh --kill-blockers. Danach erneut starten."
    fi
    sudo systemctl stop "$(backend_unit "$port")"
}

# A slot still running here is a rest of an aborted update and serves no requests.
prepare_backend_slot() {
    local port="$1"
    if slot_running "$port"; then
        warn "Slot $port laeuft noch von einem abgebrochenen Update. Er wird gestoppt."
        stop_slot_unless_migrating "$port"
    fi
}

build_backend() {
    local port="$1"
    log "Backend bauen (Slot $port)"
    (cd "$WQ_REPO_DIR/backend" && sh ./mvnw -q -DskipTests package)
    local jar
    jar="$(ls "$WQ_REPO_DIR"/backend/target/DnD-Tool-*.jar | head -n 1)"
    [[ -f "$jar" ]] || fail "Das Jar des Backends fehlt in backend/target."
    install -m 644 "$jar" "$(backend_jar "$port")"
}

# The active slot keeps serving meanwhile. Both versions use the same database: migrations must stay backward
# compatible (README, Abschnitt Migrationen).
start_backend_slot() {
    local port="$1"
    local unit
    unit="$(backend_unit "$port")"
    log "Backend im Slot $port starten (Flyway prueft dabei die Migrationen, das aktive Backend laeuft weiter)"
    warn_open_transactions
    local started_at
    started_at="$(date '+%Y-%m-%d %H:%M:%S')"
    sudo systemctl start "$unit"
    if wait_for_url "$(backend_url "$port")" "$WQ_START_TIMEOUT_SECONDS"; then
        return 0
    fi
    # Only the log of this start: the tail of an earlier process (stack traces) hides the cause.
    journalctl -u "$unit" --since "$started_at" --no-pager | tail -n 60
    log "Blockierende Verbindungen (leer = keine)"
    show_lock_waits
    if [[ -n "$(blocking_connection_ids)" ]]; then
        warn "Slot $port bleibt gestartet, ohne Anfragen: die Migration wartet auf eine Sperre."
        warn "Solange sie wartet, koennen auch Anfragen des aktiven Backends auf dieselbe Tabelle haengen."
        fail "Blocker beenden: bash $WQ_DEPLOY_DIR/scripts/db-status.sh --kill-blockers. Danach das Update erneut starten."
    fi
    sudo systemctl stop "$unit"
    fail "Das neue Backend (Slot $port) antwortet nicht und ist gestoppt. Das bisherige Backend bedient weiter. Log oben pruefen. Details: bash $WQ_DEPLOY_DIR/scripts/db-status.sh"
}

route_backend_to() {
    local port="$1"
    local previous="$2"
    log "Nginx auf Slot $port umschalten"
    write_backend_upstream "$port"
    if docker inspect "$WQ_WEB_CONTAINER" >/dev/null 2>&1 && ! docker exec "$WQ_WEB_CONTAINER" nginx -t; then
        write_backend_upstream "$previous"
        sudo systemctl stop "$(backend_unit "$port")"
        fail "Die Nginx-Konfiguration ist ungueltig. Nginx bleibt beim Slot $previous, Slot $port ist gestoppt."
    fi
    reload_web_server
}

# Graceful shutdown of Spring Boot: running requests may finish (up to 30 s; open chat streams take that long).
# The jar goes too: a later start of this slot must never run an old version against a newer schema.
retire_backend_slot() {
    local port="$1"
    local unit
    unit="$(backend_unit "$port")"
    sudo systemctl disable "$unit"
    if slot_running "$port"; then
        log "Bisheriges Backend (Slot $port) beenden"
        sudo systemctl stop "$unit"
    fi
    rm -f "$(backend_jar "$port")"
}

# Blue/green on one host: nginx sends requests to the old slot until the new one answers.
switch_backend() {
    local port="$1"
    local previous="$2"
    start_backend_slot "$port"
    route_backend_to "$port" "$previous"
    sudo systemctl enable "$(backend_unit "$port")"
    # Nginx workers of the old configuration finish their requests before the old slot stops accepting.
    sleep "$WQ_SWITCH_GRACE_SECONDS"
    retire_backend_slot "$previous"
    log "Backend aktiv im Slot $port"
}

build_frontend() {
    log "Frontend bauen"
    (cd "$WQ_REPO_DIR/frontend" && npm ci --no-audit --no-fund && npm run build)
}

# No gap: first the new files, then index.html (rsync replaces it atomically), only then the old files go.
# A visitor gets the new index.html only when every file it names is in place.
publish_frontend() {
    local dist="$WQ_REPO_DIR/frontend/dist"
    [[ -f "$dist/index.html" ]] || fail "Der Build des Frontends fehlt ($dist)."
    log "Frontend veroeffentlichen"
    rsync -a --exclude=/index.html "$dist/" "$WQ_WWW_DIR/"
    rsync -a "$dist/index.html" "$WQ_WWW_DIR/index.html"
    rsync -a --delete "$dist/" "$WQ_WWW_DIR/"
}

reload_web_server() {
    log "Webserver starten bzw. Konfiguration neu laden"
    ensure_backend_upstream
    compose up -d nginx
    docker exec "$WQ_WEB_CONTAINER" nginx -t
    docker exec "$WQ_WEB_CONTAINER" nginx -s reload
    wait_for_url "$WQ_PUBLIC_URL" "$WQ_START_TIMEOUT_SECONDS" || fail "Nginx leitet /api nicht an das Backend weiter."
}
