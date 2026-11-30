#!/usr/bin/env bash
# Updates the server to the newest state of origin/main.
# Backs up the database first, because the backend runs new Flyway migrations at the next start.
# Usage (on the server): bash ~/WorldQuill/deploy/scripts/deploy.sh
set -euo pipefail
source "$(dirname "$0")/common.sh"

# main is read completely before it runs, so git pull may change this file safely.
main() {
    cd "$WQ_REPO_DIR"
    log "Neuen Stand holen"
    git pull --ff-only
    build_backend
    build_frontend
    bash "$WQ_DEPLOY_DIR/scripts/backup-db.sh"
    compose up -d mysql
    if tunnel_configured; then
        compose --profile tunnel up -d cloudflared
    fi
    restart_backend
    reload_web_server
    log "Aktualisiert auf $(git log --oneline -1)"
}

main "$@"
