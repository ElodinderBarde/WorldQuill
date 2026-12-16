#!/usr/bin/env bash
# Automatic update: the systemd timer worldquill-auto-update@<user>.timer starts this script every 10 minutes.
# Without a new commit on origin/main it ends at once. With a new commit it runs deploy.sh (blue/green, no downtime)
# when no user was active in the last 15 minutes, at the latest after WQ_AUTO_UPDATE_MAX_WAIT_MINUTES.
# Open pages then show "Neue Version" with a button to reload (frontend: core/ui/update).
# A failed update of a commit is not repeated; the next commit or a manual deploy.sh resets that.
# Usage by hand (on the server): bash ~/WorldQuill/deploy/scripts/auto-update.sh
set -euo pipefail
source "$(dirname "$0")/common.sh"

WQ_AUTO_UPDATE_STATE_DIR="${WQ_AUTO_UPDATE_STATE_DIR:-$HOME/.worldquill-auto-update}"
WQ_AUTO_UPDATE_MAX_WAIT_MINUTES="${WQ_AUTO_UPDATE_MAX_WAIT_MINUTES:-120}"
WQ_STATUS_PATH=/api/internal/update-status
SECONDS_PER_MINUTE=60

# Number of active users of the active slot; empty when the backend does not answer.
active_users() {
    curl -fsS --max-time "$WQ_HTTP_TIMEOUT_SECONDS" "http://127.0.0.1:$(active_backend_port)$WQ_STATUS_PATH" 2>/dev/null \
        | sed -n 's/.*"activeUsers":\([0-9][0-9]*\).*/\1/p'
}

# Minutes since this script saw the commit for the first time.
minutes_waiting() {
    local commit="$1"
    local seen_file="$WQ_AUTO_UPDATE_STATE_DIR/seen"
    if [[ "$(cut -d' ' -f1 "$seen_file" 2>/dev/null)" != "$commit" ]]; then
        printf '%s %s\n' "$commit" "$(date +%s)" > "$seen_file"
    fi
    local since
    since="$(cut -d' ' -f2 "$seen_file")"
    echo $(( ($(date +%s) - since) / SECONDS_PER_MINUTE ))
}

run_deploy() {
    local commit="$1"
    local failed_file="$WQ_AUTO_UPDATE_STATE_DIR/failed"
    if bash "$WQ_DEPLOY_DIR/scripts/deploy.sh"; then
        rm -f "$failed_file" "$WQ_AUTO_UPDATE_STATE_DIR/seen"
        log "Automatisches Update fertig"
    else
        echo "$commit" > "$failed_file"
        fail "Automatisches Update von $commit fehlgeschlagen. Kein neuer Versuch fuer diesen Stand. Log: journalctl -u 'worldquill-auto-update@*'"
    fi
}

main() {
    mkdir -p "$WQ_AUTO_UPDATE_STATE_DIR"
    # Only one run at a time: a deploy takes longer than the interval of the timer.
    exec 9> "$WQ_AUTO_UPDATE_STATE_DIR/lock"
    flock -n 9 || { log "Ein Update laeuft schon"; exit 0; }

    cd "$WQ_REPO_DIR"
    git fetch --quiet origin main
    local commit
    commit="$(git rev-parse origin/main)"
    if [[ "$(git rev-parse HEAD)" == "$commit" ]]; then
        exit 0
    fi
    if ! git merge-base --is-ancestor HEAD origin/main; then
        fail "Der Stand auf dem Server weicht von origin/main ab. Bitte von Hand pruefen (git status)."
    fi
    if [[ "$(cat "$WQ_AUTO_UPDATE_STATE_DIR/failed" 2>/dev/null)" == "$commit" ]]; then
        log "Update von $commit ist schon fehlgeschlagen. Warte auf einen neuen Stand oder deploy.sh von Hand."
        exit 0
    fi

    local users
    local waited
    users="$(active_users || true)"
    waited="$(minutes_waiting "$commit")"
    if [[ "$users" == "0" ]]; then
        log "Neuer Stand $commit, keine aktiven Benutzer: Update startet"
        run_deploy "$commit"
    elif (( waited >= WQ_AUTO_UPDATE_MAX_WAIT_MINUTES )); then
        log "Neuer Stand $commit, ${users:-unbekannt} aktive Benutzer, Wartezeit ${waited} min erreicht: Update startet"
        run_deploy "$commit"
    else
        log "Neuer Stand $commit, ${users:-unbekannt} aktive Benutzer: warte (${waited} von ${WQ_AUTO_UPDATE_MAX_WAIT_MINUTES} min)"
    fi
}

main "$@"
