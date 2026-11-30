#!/usr/bin/env bash
# Imports an export (MySQL or MariaDB, .sql or .sql.gz) into the database worldquill.
# Without --replace: only into an empty database. With --replace: backup, then delete and import.
# Usage: bash deploy/scripts/import-dump.sh [--replace] <export.sql[.gz]>
set -euo pipefail
source "$(dirname "$0")/common.sh"

read_dump() {
    local dump="$1"
    if [[ "$dump" == *.gz ]]; then
        gzip -dc "$dump"
    else
        cat "$dump"
    fi
}

# MariaDB exports: the sandbox line stops the MySQL client, MySQL has no uca1400 collations,
# and a DEFINER names a user that does not exist on the server.
convert_for_mysql() {
    sed -E \
        -e '\#^/\*M!999999#d' \
        -e 's/utf8mb4_uca1400_[a-z_]+/utf8mb4_0900_ai_ci/g' \
        -e 's/utf8mb3_uca1400_[a-z_]+/utf8mb3_general_ci/g' \
        -e 's/DEFINER=`[^`]+`@`[^`]+`//g'
}

recreate_database() {
    log "Sicherung vor dem Ersetzen"
    bash "$(dirname "$0")/backup-db.sh"
    log "Datenbank $WQ_DB_NAME leeren"
    db_query "DROP DATABASE \`$WQ_DB_NAME\`; CREATE DATABASE \`$WQ_DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
}

main() {
    local replace=false
    if [[ "${1:-}" == "--replace" ]]; then
        replace=true
        shift
    fi
    local dump="${1:-}"
    [[ -n "$dump" ]] || fail "Pfad zum Export fehlt."
    [[ -f "$dump" ]] || fail "Datei nicht gefunden: $dump"

    if [[ "$(db_table_count)" != 0 ]]; then
        $replace || fail "Die Datenbank $WQ_DB_NAME enthaelt schon Tabellen. Ersetzen mit --replace."
        recreate_database
    fi

    log "Export $dump nach $WQ_DB_NAME importieren"
    read_dump "$dump" | convert_for_mysql \
        | docker exec -i "$WQ_DB_CONTAINER" sh -c \
            'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot --default-character-set=utf8mb4 "$1"' sh "$WQ_DB_NAME"
    log "Import fertig: $(db_table_count) Tabellen"
}

main "$@"
