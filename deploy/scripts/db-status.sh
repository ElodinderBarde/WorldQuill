#!/usr/bin/env bash
# Shows why the backend does not start: state of the service, Flyway history, connections, open transactions and
# connections that block a migration (metadata lock). Reads no table contents and no SQL texts (personal data).
# Usage (on the server): bash deploy/scripts/db-status.sh [--kill-blockers]
#   --kill-blockers: ends the connections that block a waiting statement, after a confirmation.
set -euo pipefail
source "$(dirname "$0")/common.sh"

show_service() {
    log "Backend-Service"
    systemctl is-active "$WQ_SERVICE" || true
    if curl -fsS -o /dev/null --max-time "$WQ_HTTP_TIMEOUT_SECONDS" "$WQ_BACKEND_URL" 2>/dev/null; then
        log "Backend antwortet."
    else
        warn "Backend antwortet nicht."
    fi
}

main() {
    local kill_blockers=false
    [[ "${1:-}" == --kill-blockers ]] && kill_blockers=true

    show_service

    log "Flyway: letzte Migrationen (success 0 = fehlgeschlagen)"
    show_flyway_history

    log "Verbindungen (ohne SQL-Text)"
    db_query_table "SELECT id, user, host, db, command, time, state FROM information_schema.processlist
                    WHERE command <> 'Daemon' ORDER BY time DESC"

    log "Offene Transaktionen"
    show_open_transactions

    log "Blockierende Verbindungen (Metadatensperren)"
    show_lock_waits

    if [[ "$kill_blockers" == true ]]; then
        kill_blocking_connections
    fi
}

main "$@"
