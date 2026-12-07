#!/usr/bin/env bash
# Sets up WorldQuill on the server. Every step checks its state first, so the script can run again.
# Usage (on the server): bash ~/WorldQuill/deploy/scripts/setup-server.sh [export.sql]
# The export is imported only into an empty database (see import-dump.sh).
set -euo pipefail
source "$(dirname "$0")/common.sh"

check_tools() {
    local tool
    for tool in docker java npm openssl curl rsync gzip; do
        command -v "$tool" >/dev/null || fail "$tool ist nicht installiert."
    done
    docker info >/dev/null 2>&1 || fail "Docker ist nicht erreichbar. Ist $USER in der Gruppe docker?"
}

create_directories() {
    log "Ordner anlegen"
    sudo mkdir -p "$WQ_WWW_DIR" "$WQ_ASSETS_DIR" "$WQ_IMAGES_DIR" "$WQ_SOURCE_BOOKS_DIR" "$WQ_APP_DIR" "$WQ_ETC_DIR"
    sudo chown "$USER:$USER" "$WQ_SRV_DIR" "$WQ_WWW_DIR" "$WQ_ASSETS_DIR" "$WQ_IMAGES_DIR" \
        "$WQ_SOURCE_BOOKS_DIR" "$WQ_APP_DIR"
}

# Images come from install-from-local.sh or from an old copy in frontend/public.
# In frontend/public the build would copy them into every dist.
move_assets() {
    local folder
    local source
    for folder in "${WQ_ASSET_FOLDERS[@]}"; do
        for source in "$WQ_IMPORT_DIR/assets/$folder" "$WQ_REPO_DIR/frontend/public/$folder"; do
            [[ -d "$source" ]] || continue
            log "Bilder $source nach $WQ_ASSETS_DIR/$folder verschieben"
            rsync -a "$source/" "$WQ_ASSETS_DIR/$folder/"
            rm -rf "$source"
        done
    done
}

random_password() {
    openssl rand -base64 32 | tr -d '\n/+='
}

create_compose_env() {
    local file="$WQ_DEPLOY_DIR/.env"
    [[ -f "$file" ]] && return 0
    log "Passwoerter der Datenbank erzeugen ($file)"
    (umask 077 && printf 'MYSQL_ROOT_PASSWORD=%s\nMYSQL_PASSWORD=%s\n' "$(random_password)" "$(random_password)" > "$file")
}

# Asked at every run until a token is stored; stored only in deploy/.env (chmod 600).
# Empty input: setup continues without tunnel (LAN only).
ensure_tunnel_token() {
    local file="$WQ_DEPLOY_DIR/.env"
    tunnel_configured && return 0
    local token
    read -rsp "Token des Cloudflare Tunnels einfuegen (unsichtbar), oder nur Enter fuer spaeter: " token
    echo
    if [[ -z "$token" ]]; then
        warn "Ohne Tunnel: der Server ist nur im LAN erreichbar. Spaeter dieses Skript erneut starten."
        return 0
    fi
    sed -i '/^CLOUDFLARE_TUNNEL_TOKEN=/d' "$file"
    printf 'CLOUDFLARE_TUNNEL_TOKEN=%s\n' "$token" >> "$file"
}

start_tunnel() {
    if ! tunnel_configured; then
        log "Kein Token: Cloudflare Tunnel uebersprungen"
        return 0
    fi
    log "Cloudflare Tunnel starten"
    compose --profile tunnel up -d cloudflared
    local waited=0
    until docker logs "$WQ_TUNNEL_CONTAINER" 2>&1 | grep -q 'Registered tunnel connection'; do
        if (( waited >= WQ_START_TIMEOUT_SECONDS )); then
            docker logs --tail 30 "$WQ_TUNNEL_CONTAINER"
            fail "Der Tunnel verbindet sich nicht. Token pruefen (Log oben)."
        fi
        sleep "$WQ_POLL_SECONDS"
        waited=$(( waited + WQ_POLL_SECONDS ))
    done
}

create_backend_env() {
    [[ -f "$WQ_BACKEND_ENV" ]] && return 0
    log "Konfiguration des Backends erzeugen ($WQ_BACKEND_ENV)"
    local db_password
    local jwt_secret
    local draft
    db_password="$(grep '^MYSQL_PASSWORD=' "$WQ_DEPLOY_DIR/.env" | cut -d= -f2-)"
    jwt_secret="$(openssl rand -base64 48 | tr -d '\n')"
    draft="$(mktemp)"
    sed -e "s|__DB_PASSWORD__|$db_password|" -e "s|__JWT_SECRET__|$jwt_secret|" \
        "$WQ_DEPLOY_DIR/backend.env.example" > "$draft"
    sudo install -m 600 -o "$USER" -g "$USER" "$draft" "$WQ_BACKEND_ENV"
    rm -f "$draft"
}

start_database() {
    if ! docker volume inspect "$WQ_DB_VOLUME" >/dev/null 2>&1; then
        log "Volume $WQ_DB_VOLUME anlegen"
        docker volume create "$WQ_DB_VOLUME" >/dev/null
    fi
    log "Datenbank starten (der erste Start dauert etwa eine Minute)"
    compose up -d mysql
    wait_for_healthy "$WQ_DB_CONTAINER"
}

import_database() {
    local dump="${1:-}"
    if [[ -z "$dump" ]]; then
        log "Kein Export angegeben: Import uebersprungen"
        return 0
    fi
    if [[ "$(db_table_count)" != 0 ]]; then
        warn "Die Datenbank enthaelt schon Tabellen: Import uebersprungen."
        warn "Nach einem abgebrochenen Import: bash $WQ_DEPLOY_DIR/scripts/import-dump.sh --replace $dump"
        return 0
    fi
    bash "$WQ_DEPLOY_DIR/scripts/import-dump.sh" "$dump"
    # The export holds personal data: keep it compressed in the backup folder only.
    local archive
    archive="$(backup_directory)/import_$(date +%F_%H%M%S).sql.gz"
    gzip -c "$dump" > "$archive"
    rm -f "$dump"
    log "Export archiviert: $archive"
}

# Template with one instance per slot (worldquill-backend@8081, @8083); deploy.sh switches between them.
install_backend_service() {
    local unit="$WQ_SERVICE_TEMPLATE.service"
    log "systemd-Template $unit einrichten"
    sed "s|__USER__|$USER|" "$WQ_DEPLOY_DIR/systemd/$unit" | sudo tee "$WQ_SYSTEMD_DIR/$unit" >/dev/null
    sudo systemctl daemon-reload
}

# Runs after the switch to the first slot: nginx already sends every request there.
retire_legacy_service() {
    legacy_service_installed || return 0
    log "Bisherigen Service $WQ_LEGACY_SERVICE durch die Slots ersetzen"
    sudo systemctl disable --now "$WQ_LEGACY_SERVICE"
    sudo rm -f "$WQ_SYSTEMD_DIR/$WQ_LEGACY_SERVICE.service"
    sudo systemctl daemon-reload
    rm -f "$WQ_LEGACY_JAR"
}

# deploy.sh and restart-backend.sh start, stop, enable and disable the slots without a password prompt;
# only these commands for these two units are allowed.
allow_slot_control() {
    local file=/etc/sudoers.d/worldquill
    local draft
    local port
    local action
    log "Steuerung der Backend-Slots ohne Passwort erlauben ($file)"
    draft="$(mktemp)"
    for port in "${WQ_BACKEND_PORTS[@]}"; do
        for action in start stop enable disable; do
            printf '%s ALL=(root) NOPASSWD: /usr/bin/systemctl %s %s\n' "$USER" "$action" "$(backend_unit "$port")"
        done
    done > "$draft"
    if command -v visudo >/dev/null; then
        sudo visudo -cf "$draft" >/dev/null || fail "Die sudoers-Regel ist ungueltig."
    fi
    sudo install -m 440 -o root -g root "$draft" "$file"
    rm -f "$draft"
}

# Same switch as deploy.sh. At the first run after the old setup the single service still serves on its port:
# the first slot starts beside it, and the single service stops only after nginx has switched.
deploy_backend() {
    local active
    local target
    active="$(active_backend_port)"
    target="$(free_backend_port "$active")"
    prepare_backend_slot "$target"
    build_backend "$target"
    switch_backend "$target" "$active"
    retire_legacy_service
}

# The old update job never worked and is replaced by deploy.sh.
# DuckDNS is replaced by the tunnel: behind CGNAT it pointed to an address that does not reach the server.
update_crontab() {
    log "Crontab: alten Update-Job und DuckDNS entfernen, taegliche Sicherung eintragen"
    local backup_job="$WQ_BACKUP_CRON_TIME bash $WQ_DEPLOY_DIR/scripts/backup-db.sh >> $HOME/worldquill-backup.log 2>&1"
    {
        crontab -l 2>/dev/null | grep -v 'WorldQuill && git pull' | grep -v 'duckdns.org/update' \
            | grep -v 'scripts/backup-db.sh' || true
        printf '%s\n' "$backup_job"
    } | crontab -
}

print_summary() {
    local address
    address="$(hostname -I | cut -d' ' -f1)"
    log "Fertig."
    cat <<EOF

  Im LAN:        http://$address
  Von aussen:    https://$WQ_PUBLIC_DOMAIN (Cloudflare Tunnel, keine Port-Weiterleitung noetig)
  Backend-Log:   journalctl -u '$WQ_SERVICE_TEMPLATE*' -f
  Tunnel-Log:    docker logs -f $WQ_TUNNEL_CONTAINER
  Aktualisieren: bash $WQ_DEPLOY_DIR/scripts/deploy.sh

  Hinweis: Der alte Stack in ~/docker ist ersetzt. Nicht mehr starten (gleiche Ports), danach loeschen.
EOF
}

main() {
    check_tools
    create_directories
    move_assets
    create_compose_env
    ensure_tunnel_token
    create_backend_env
    start_database
    import_database "${1:-}"
    install_backend_service
    build_frontend
    deploy_backend
    publish_frontend
    reload_web_server
    start_tunnel
    allow_slot_control
    update_crontab
    print_summary
}

main "$@"
