#!/usr/bin/env bash
# Runs on the developer PC (Git Bash). Exports the local database, copies the export and the images
# to the server, brings the server repository to origin/main and starts setup-server.sh there.
# Usage (in the project folder): bash deploy/scripts/install-from-local.sh
# Options as environment variables: SERVER, SKIP_ASSETS=1, LOCAL_DB_USER, DUMP_TOOL.
set -euo pipefail

SERVER="${SERVER:-elodin@192.168.1.11}"
REPO_URL="${REPO_URL:-git@github.com:ElodinderBarde/WorldQuill.git}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
REMOTE_IMPORT_DIR=worldquill-import
ASSET_FOLDERS=(Maps npc-images)

log() { printf '\033[1;36m[lokal]\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m[lokal] FEHLER:\033[0m %s\n' "$*" >&2; exit 1; }

env_value() {
    [[ -f "$ROOT/.env" ]] || return 0
    grep -m 1 "^$1=" "$ROOT/.env" | cut -d= -f2- | tr -d '\r'
}

find_dump_tool() {
    command -v mariadb-dump || ls /c/Program\ Files/MariaDB*/bin/mariadb-dump.exe 2>/dev/null | tail -n 1
}

check_pushed() {
    log "Pruefen, ob der lokale Stand gepusht ist"
    git -C "$ROOT" fetch --quiet origin
    [[ -z "$(git -C "$ROOT" status --porcelain --untracked-files=no)" ]] \
        || fail "Es gibt Aenderungen ohne Commit."
    [[ "$(git -C "$ROOT" rev-parse HEAD)" == "$(git -C "$ROOT" rev-parse origin/main)" ]] \
        || fail "Der lokale Stand ist nicht gleich origin/main. Zuerst committen und pushen."
}

# Reads host, port and database from DB_URL in .env (jdbc:mysql or jdbc:mariadb).
export_database() {
    local target="$1"
    local db_url
    local host=127.0.0.1
    local port=3309
    local database=worldquill
    db_url="$(env_value DB_URL)"
    if [[ "$db_url" =~ ^jdbc:[a-z]+://([^:/]+):([0-9]+)/([^?]+) ]]; then
        host="${BASH_REMATCH[1]}"
        port="${BASH_REMATCH[2]}"
        database="${BASH_REMATCH[3]}"
    fi
    local user="${LOCAL_DB_USER:-$(env_value DB_USERNAME)}"
    user="${user:-root}"
    local dump_tool="${DUMP_TOOL:-$(find_dump_tool)}"
    [[ -n "$dump_tool" ]] || fail "mariadb-dump nicht gefunden. Pfad mit DUMP_TOOL angeben."

    # A native Windows program cannot prompt for the password in Git Bash: MYSQL_PWD passes it.
    local password
    password="$(env_value DB_PASSWORD)"
    if [[ -z "$password" || -n "${LOCAL_DB_USER:-}" ]]; then
        read -rsp "Passwort fuer $user auf $host:$port: " password
        echo
    fi
    log "Datenbank $database exportieren ($host:$port, Benutzer $user)"
    MYSQL_PWD="$password" "$dump_tool" -h"$host" -P"$port" -u"$user" --single-transaction --routines \
        --triggers --default-character-set=utf8mb4 "$database" > "$target"
}

copy_to_server() {
    local dump="$1"
    log "Export auf den Server kopieren"
    ssh "$SERVER" "mkdir -p $REMOTE_IMPORT_DIR/assets"
    scp -q "$dump" "$SERVER:$REMOTE_IMPORT_DIR/worldquill.sql"
    if [[ "${SKIP_ASSETS:-}" == 1 ]]; then
        log "Bilder uebersprungen (SKIP_ASSETS=1)"
        return 0
    fi
    local folder
    for folder in "${ASSET_FOLDERS[@]}"; do
        [[ -d "$ROOT/frontend/public/$folder" ]] || continue
        log "Bilder $folder kopieren (gross, das dauert)"
        scp -rq "$ROOT/frontend/public/$folder" "$SERVER:$REMOTE_IMPORT_DIR/assets/"
    done
}

# Local changes on the server are saved as a patch, then replaced by origin/main.
run_setup_on_server() {
    log "Server-Repository aktualisieren und Einrichtung starten"
    ssh -t "$SERVER" "set -e
        [ -d ~/WorldQuill/.git ] || git clone '$REPO_URL' ~/WorldQuill
        cd ~/WorldQuill
        mkdir -p ~/backup
        git diff > ~/backup/server-changes_\$(date +%F_%H%M%S).patch
        git fetch origin
        git reset --hard origin/main
        bash deploy/scripts/setup-server.sh ~/$REMOTE_IMPORT_DIR/worldquill.sql"
}

main() {
    check_pushed
    local work_dir
    work_dir="$(mktemp -d)"
    # The export holds personal data: never leave it in the temp folder.
    trap 'rm -rf "$work_dir"' EXIT
    export_database "$work_dir/worldquill.sql"
    copy_to_server "$work_dir/worldquill.sql"
    run_setup_on_server
}

main "$@"
