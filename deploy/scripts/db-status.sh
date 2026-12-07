#!/usr/bin/env bash
# Shows why the backend does not start: state of the service, Flyway history, connections, open transactions and
# connections that block a migration (metadata lock). Reads no table contents and no SQL texts (personal data).
# Usage (on the server): bash deploy/scripts/db-status.sh [--kill-blockers]
#   --kill-blockers: ends the connections that block a waiting statement, after a confirmation.
set -euo pipefail
source "$(dirname "$0")/common.sh"

show_service() {
    log "Backend-Slots (aktiv = Nginx sendet die Anfragen dorthin)"
    local active
    local port
    active="$(active_backend_port)"
    local role
    local answer
    for port in "${WQ_BACKEND_PORTS[@]}"; do
        role=frei
        if [[ "$port" == "$active" ]]; then
            role=aktiv
        fi
        answer="antwortet nicht"
        if curl -fsS -o /dev/null --max-time "$WQ_HTTP_TIMEOUT_SECONDS" "$(backend_url "$port")" 2>/dev/null; then
            answer=antwortet
        fi
        printf '  Slot %s (%s): %s, %s\n' "$port" "$role" "$(systemctl is-active "$(backend_unit "$port")" || true)" "$answer"
    done
    if legacy_service_installed; then
        warn "Alter Service $WQ_LEGACY_SERVICE ist noch installiert: $(systemctl is-active "$WQ_LEGACY_SERVICE" || true)"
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
