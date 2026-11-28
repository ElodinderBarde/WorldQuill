#!/usr/bin/env bash
# Isolation test with login switched on. Run after run-migration-test.sh (uses its database container).
# User 1 = Elodin (password "klartext" from synthetic.sql), user 2 is registered here.
# Every check prints OK or FEHLER; at the end the number of errors.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
MVN="${MVN:-$ROOT/backend/mvnw}"
PORT=18081
B="http://localhost:$PORT"
J='Content-Type: application/json'
LOG="$(mktemp)"
ERRORS=0

for pid in $(netstat -ano | grep -E "0\.0\.0\.0:$PORT " | awk '{print $NF}' | sort -u); do
  taskkill //PID "$pid" //F >/dev/null 2>&1
done
sleep 2
cd "$ROOT/backend" || exit 1
export DB_URL="jdbc:mysql://localhost:33999/worldquill?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
export DB_USERNAME=root DB_PASSWORD=test SERVER_PORT=$PORT AUTH_ENABLED=true
("$MVN" -q spring-boot:run > "$LOG" 2>&1 &)
for i in $(seq 1 60); do
  grep -qE "Started DnDToolApplication|Application run failed" "$LOG" && break
  sleep 4
done
grep -q "Started DnDToolApplication" "$LOG" || { echo "Start fehlgeschlagen: $LOG"; exit 1; }

check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "OK      $1"; else echo "FEHLER  $1: erwartet '$2', erhalten '$3'"; ERRORS=$((ERRORS + 1)); fi
}
status() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
token() { curl -s -X POST -H "$J" -d "{\"usernameOrEmail\":\"$1\",\"password\":\"$2\"}" "$B/api/auth/login" \
  | python -c "import json,sys; print(json.load(sys.stdin).get('token',''))"; }
json() { python -c "import json,sys; d=json.load(sys.stdin); print($1)"; }

check "Login-Schalter gemeldet" "True" "$(curl -s $B/api/auth/config | json "d['enabled']")"
check "ohne Login: Shops gesperrt" "401" "$(status $B/api/shops)"

T1="$(token Elodin klartext)"
curl -s -o /dev/null -X POST -H "$J" -d '{"username":"zweiter","email":"zweiter@test.local","password":"geheim123"}' "$B/api/auth/register"
T2="$(token zweiter geheim123)"
A1="Authorization: Bearer $T1"
A2="Authorization: Bearer $T2"
check "Login Benutzer 1" "1" "$([ -n "$T1" ] && echo 1)"
check "Login Benutzer 2" "1" "$([ -n "$T2" ] && echo 1)"

check "B1 sieht seine Kampagne" "1" "$(curl -s -H "$A1" $B/api/campaigns | json 'len(d)')"
check "B2 sieht keine fremde Kampagne" "0" "$(curl -s -H "$A2" $B/api/campaigns | json 'len(d)')"
check "B1 liest Shop 1" "200" "$(status -H "$A1" $B/api/shops/1)"
check "B2 liest fremden Shop nicht" "404" "$(status -H "$A2" $B/api/shops/1)"
check "B2 sieht keine fremden Shops" "0" "$(curl -s -H "$A2" $B/api/shops | json 'len(d)')"
check "B2 sieht keine fremden NPCs" "0" "$(curl -s -H "$A2" "$B/api/npcs" | json "d['totalItems']")"
check "B2 sieht fremde Clans nicht" "0" "$(curl -s -H "$A2" $B/api/clans | json 'len(d)')"
check "B2 sieht fremde Staedte nicht" "0" "$(curl -s -H "$A2" $B/api/cities | json 'len(d)')"
check "B2 sieht fremden World-Baum nicht" "404" "$(status -H "$A2" $B/api/world/campaigns/1/tree)"
check "B2 aendert fremde Shop-Notiz nicht" "404" "$(status -X PUT -H "$A2" -H "$J" -d '{"notes":"boese"}' $B/api/shops/1/notes)"
check "B2 aendert fremde Dorf-Notiz nicht" "404" "$(status -X PUT -H "$A2" -H "$J" -d '{"notes":"boese"}' $B/api/world/village/1/note)"
check "B2 findet fremde Notizen nicht" "0" "$(curl -s -H "$A2" "$B/api/notes/search?q=Test" | json 'len(d)')"
check "B2 liest fremde Notiz nicht" "404" "$(status -H "$A2" $B/api/notes/1)"

check "B2 sieht fremde Ruf-Eintraege nicht" "0" "$(curl -s -H "$A2" $B/api/reputations | json 'len(d)')"
check "B2 sieht fremde Shop-Beziehungen nicht" "0" "$(curl -s -H "$A2" $B/api/shop-relations | json 'len(d)')"
check "B2 sieht fremde Stats nicht" "0" "$(curl -s -H "$A2" $B/api/stats | json 'len(d)')"
check "B1 liest seine Ruf-Eintraege" "200" "$(status -H "$A1" $B/api/reputations)"
check "B1 liest seine Shop-Items" "200" "$(status -H "$A1" $B/api/shop-items/by-shop/1)"
check "B2 sieht fremde Clan-Beziehungen nicht" "0" "$(curl -s -H "$A2" $B/api/clan-relations | json 'len(d)')"
check "B2 sieht fremde Spieler nicht" "0" "$(curl -s -H "$A2" $B/api/player-characters | json 'len(d)')"
check "B2 liest fremden Ruf-Verlauf nicht" "404" "$(status -H "$A2" $B/api/reputations/50/events)"
check "B2 aendert fremden Ruf nicht" "404" "$(status -X POST -H "$A2" -H "$J" -d '{"reputationId":50,"change":5}' $B/api/reputations/changes)"
check "B2 nutzt fremden Clan nicht" "404" "$(status -X POST -H "$A2" -H "$J" -d '{"clanId":1,"change":5}' $B/api/reputations/changes)"
B1_CITIES_BEFORE="$(curl -s -H "$A1" $B/api/cities | json 'len(d)')"
check "B2 legt Kampagne an" "200" "$(status -X POST -H "$A2" -H "$J" -d '{"campaignName":"Zweite Welt","appUserId":1}' $B/api/campaigns)"
check "B2 legt gleichnamige Stadt an" "200" "$(status -X POST -H "$A2" -H "$J" -d '{"cityName":"Teststadt","citymap":""}' $B/api/cities)"
check "B2 sieht eigene Kampagne" "Zweite Welt" "$(curl -s -H "$A2" $B/api/campaigns | json "d[0]['campaignName']")"
check "B1 sieht fremde Kampagne nicht" "1" "$(curl -s -H "$A1" $B/api/campaigns | json 'len(d)')"
check "B1 sieht fremde Stadt nicht" "$B1_CITIES_BEFORE" "$(curl -s -H "$A1" $B/api/cities | json 'len(d)')"

echo "Fehler: $ERRORS (Log: $LOG)"
