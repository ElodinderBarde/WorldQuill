#!/usr/bin/env bash
# Updates the server to the newest state of origin/main without downtime: the new backend starts in the free slot,
# nginx switches over when it answers, then the old slot stops (README, Abschnitt Aktualisieren).
# Backs up the database first, because the new backend runs new Flyway migrations at its start.
# Usage (on the server): bash ~/WorldQuill/deploy/scripts/deploy.sh
set -euo pipefail
source "$(dirname "$0")/common.sh"

# main is read completely before it runs, so git pull may change this file safely.
main() {
    cd "$WQ_REPO_DIR"
    log "Neuen Stand holen"
    git pull --ff-only
    require_backend_slots
    local active
    local target
    active="$(active_backend_port)"
    target="$(free_backend_port "$active")"
    prepare_backend_slot "$target"
    build_backend "$target"
    build_frontend
    bash "$WQ_DEPLOY_DIR/scripts/backup-db.sh"
    compose up -d mysql
    if tunnel_configured; then
        compose --profile tunnel up -d cloudflared
    fi
    switch_backend "$target" "$active"
    publish_frontend
    log "Aktualisiert auf $(git log --oneline -1)"
}

main "$@"
