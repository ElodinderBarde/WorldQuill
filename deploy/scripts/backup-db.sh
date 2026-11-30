#!/usr/bin/env bash
# Writes a compressed export of the database and deletes exports older than WQ_BACKUP_KEEP_DAYS.
# Usage: bash deploy/scripts/backup-db.sh (cron runs it daily, see setup-server.sh)
set -euo pipefail
source "$(dirname "$0")/common.sh"

main() {
    local target_dir
    local file
    target_dir="$(backup_directory)"
    file="$target_dir/${WQ_DB_NAME}_$(date +%F_%H%M%S).sql.gz"

    # Write to a temporary name first: a failed export must not look like a valid backup.
    docker exec "$WQ_DB_CONTAINER" sh -c \
        'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -uroot --single-transaction --routines --triggers "$1"' \
        sh "$WQ_DB_NAME" | gzip > "$file.part"
    mv "$file.part" "$file"
    find "$target_dir" -name "${WQ_DB_NAME}_*.sql.gz" -mtime +"$WQ_BACKUP_KEEP_DAYS" -delete
    log "Sicherung: $file"
}

main "$@"
