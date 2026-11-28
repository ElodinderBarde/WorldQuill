#!/usr/bin/env bash
# Test of the player characters (import from PDF and D&D Beyond, update, hit points). Run after
# run-migration-test.sh (uses its database container and its backend on port 18081, login switched off).
# Usage: run-player-test.sh <character sheet PDF of D&D Beyond> [D&D Beyond link of a public character]
# The link test calls dndbeyond.com; without link it is skipped. Every check prints OK or FEHLER.
set -u
PDF="${1:?Pfad zum Charakterbogen-PDF fehlt}"
LINK="${2:-}"
B="http://localhost:18081/api/player-characters"
J='Content-Type: application/json'
ERRORS=0

check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "OK      $1"; else echo "FEHLER  $1: erwartet '$2', erhalten '$3'"; ERRORS=$((ERRORS + 1)); fi
}
status() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
json() { python -c "import json,sys; d=json.load(sys.stdin); print($1)"; }
# curl on Windows needs a Windows path for uploads.
upload_path() { command -v cygpath >/dev/null && cygpath -m "$1" || echo "$1"; }
PDF_UPLOAD="$(upload_path "$PDF")"

BEFORE="$(curl -s $B | json 'len(d)')"
IMPORTED="$(curl -s -F "file=@$PDF_UPLOAD;type=application/pdf" $B/imports/pdf)"
PDF_ID="$(echo "$IMPORTED" | json "d['id']")"
check "PDF: Charakter angelegt" "$((BEFORE + 1))" "$(curl -s $B | json 'len(d)')"
check "PDF: Werte gelesen" "True" "$(echo "$IMPORTED" | json "d['maxHitPoints'] is not None and d['armorClass'] is not None and d['level'] >= 1")"
check "PDF: Angriffe gelesen" "True" "$(echo "$IMPORTED" | json "any(a['kind']=='ATTACK' for a in d['actions'])")"
check "PDF: nicht ueber Link aktualisierbar" "False" "$(echo "$IMPORTED" | json "d['refreshable']")"
check "PDF: aktuelle LP = max. LP" "True" "$(echo "$IMPORTED" | json "d['currentHitPoints'] == d['maxHitPoints']")"

check "LP setzen" "10 3" "$(curl -s -X PUT -H "$J" -d '{"current":10,"temporary":3}' $B/$PDF_ID/hit-points | json "f\"{d['currentHitPoints']} {d['temporaryHitPoints']}\"")"
check "LP ueber Maximum werden begrenzt" "True" "$(curl -s -X PUT -H "$J" -d '{"current":9999,"temporary":0}' $B/$PDF_ID/hit-points | json "d['currentHitPoints'] == d['maxHitPoints']")"
curl -s -o /dev/null -X PUT -H "$J" -d '{"current":7,"temporary":0}' $B/$PDF_ID/hit-points
curl -s -o /dev/null -F "file=@$PDF_UPLOAD;type=application/pdf" $B/imports/pdf
check "PDF erneut: aktualisiert statt Kopie" "$((BEFORE + 1))" "$(curl -s $B | json 'len(d)')"
check "PDF erneut: LP des DM bleiben" "7" "$(curl -s $B/$PDF_ID | json "d['currentHitPoints']")"

check "Fremder Link: 400" "400" "$(status -X POST -H "$J" -d '{"url":"https://example.com/characters/1"}' $B/imports/dndbeyond)"
check "PDF-Charakter aktualisieren: 400" "400" "$(status -X POST $B/$PDF_ID/refresh)"
check "Kein PDF: 400" "400" "$(status -F "file=@$(upload_path "$0");type=application/pdf" $B/imports/pdf)"
check "Negative LP: 400" "400" "$(status -X PUT -H "$J" -d '{"current":-1,"temporary":0}' $B/$PDF_ID/hit-points)"
check "Unbekannter Charakter: 404" "404" "$(status $B/999999)"

if [ -n "$LINK" ]; then
  LINKED="$(curl -s -X POST -H "$J" -d "{\"url\":\"$LINK\"}" $B/imports/dndbeyond)"
  LINK_ID="$(echo "$LINKED" | json "d['id']")"
  check "Link: Charakter angelegt" "True" "$(echo "$LINKED" | json "d['refreshable'] and d['sourceUrl'].startswith('https://www.dndbeyond.com/characters/')")"
  check "Link: aktualisieren" "200" "$(status -X POST $B/$LINK_ID/refresh)"
  curl -s -o /dev/null -X POST -H "$J" -d "{\"url\":\"$LINK\"}" $B/imports/dndbeyond
  check "Link erneut: aktualisiert statt Kopie" "$((BEFORE + 2))" "$(curl -s $B | json 'len(d)')"
  check "Privater oder fehlender Charakter: 502" "502" "$(status -X POST -H "$J" -d '{"url":"https://www.dndbeyond.com/characters/1"}' $B/imports/dndbeyond)"
fi

check "Loeschen" "204" "$(status -X DELETE $B/$PDF_ID)"
echo "Fehler: $ERRORS"
