#!/usr/bin/env bash
# Restarts the backend without downtime, with the same version: needed after a change of /etc/worldquill/backend.env.
# Starts a copy of the active jar in the free slot and switches nginx over (same steps as deploy.sh).
# Usage (on the server): bash ~/WorldQuill/deploy/scripts/restart-backend.sh
set -euo pipefail
source "$(dirname "$0")/common.sh"

main() {
    require_backend_slots
    local active
    local target
    active="$(active_backend_port)"
    target="$(free_backend_port "$active")"
    [[ -f "$(backend_jar "$active")" ]] || fail "Das Jar des aktiven Slots fehlt: $(backend_jar "$active")"
    prepare_backend_slot "$target"
    install -m 644 "$(backend_jar "$active")" "$(backend_jar "$target")"
    switch_backend "$target" "$active"
}

main "$@"
