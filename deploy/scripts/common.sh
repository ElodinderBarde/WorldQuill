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
WQ_JAR="$WQ_APP_DIR/backend.jar"
WQ_ETC_DIR=/etc/worldquill
WQ_BACKEND_ENV="$WQ_ETC_DIR/backend.env"
WQ_SERVICE=worldquill-backend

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

WQ_BACKEND_URL="http://127.0.0.1:8081/api/auth/config"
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

build_backend() {
    log "Backend bauen"
    (cd "$WQ_REPO_DIR/backend" && sh ./mvnw -q -DskipTests package)
    local jar
    jar="$(ls "$WQ_REPO_DIR"/backend/target/DnD-Tool-*.jar | head -n 1)"
    [[ -f "$jar" ]] || fail "Das Jar des Backends fehlt in backend/target."
    install -m 644 "$jar" "$WQ_JAR"
}

restart_backend() {
    log "Backend starten (Flyway prueft dabei die Migrationen)"
    warn_open_transactions
    local started_at
    started_at="$(date '+%Y-%m-%d %H:%M:%S')"
    sudo systemctl restart "$WQ_SERVICE"
    if ! wait_for_url "$WQ_BACKEND_URL" "$WQ_START_TIMEOUT_SECONDS"; then
        # Only the log of this start: the tail of the old process (stack traces) hides the cause.
        journalctl -u "$WQ_SERVICE" --since "$started_at" --no-pager | tail -n 60
        log "Blockierende Verbindungen (leer = keine)"
        show_lock_waits
        fail "Das Backend antwortet nicht. Log und Sperren oben pruefen. Details: bash $WQ_DEPLOY_DIR/scripts/db-status.sh"
    fi
}

build_frontend() {
    log "Frontend bauen"
    (cd "$WQ_REPO_DIR/frontend" && npm ci --no-audit --no-fund && npm run build)
    rsync -a --delete "$WQ_REPO_DIR/frontend/dist/" "$WQ_WWW_DIR/"
}

reload_web_server() {
    log "Webserver starten bzw. Konfiguration neu laden"
    compose up -d nginx
    docker exec "$WQ_WEB_CONTAINER" nginx -t
    docker exec "$WQ_WEB_CONTAINER" nginx -s reload
    wait_for_url "$WQ_PUBLIC_URL" "$WQ_START_TIMEOUT_SECONDS" || fail "Nginx leitet /api nicht an das Backend weiter."
}
