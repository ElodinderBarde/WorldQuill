#!/usr/bin/env bash
# Test of the reputation system (standings, spread over clan relations, history). Run after run-migration-test.sh
# (uses its database container and its backend on port 18081, login switched off). Every check prints OK or FEHLER.
set -u
B="http://localhost:18081/api"
J='Content-Type: application/json'
ERRORS=0

check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "OK      $1"; else echo "FEHLER  $1: erwartet '$2', erhalten '$3'"; ERRORS=$((ERRORS + 1)); fi
}
status() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
post() { curl -s -X POST -H "$J" -d "$2" "$B$1"; }
json() { python -c "import json,sys; d=json.load(sys.stdin); print($1)"; }

# Three clans: one source, one enemy and one ally of it. The test data has two; a third
# one is added for the default user (login is off, so the backend works as this user).
docker exec rq-migtest mysql -uroot -ptest worldquill -e "INSERT INTO npc_clan (clan_name, owner_id)
  SELECT 'Rufclan', id FROM app_users WHERE username = 'Elodin' AND NOT EXISTS (SELECT 1 FROM npc_clan WHERE clan_name = 'Rufclan')" 2>/dev/null
CLANS="$(curl -s $B/clans | json "' '.join(str(c['id']) for c in sorted(d, key=lambda c: c['id'])[:3])")"
# Source A = the new clan (no standing yet); E = enemy, F = ally (clans 1 and 2 of the test data).
read -r E F A <<< "$CLANS"
check "Drei Clans vorhanden" "True" "$([ -n "${A:-}" ] && echo True || echo False)"
check "Altdaten lesbar" "200" "$(status $B/reputations)"
check "V9/V11: Altwert begrenzt und x10" "1000" "$(curl -s $B/reputations | json "[s['amount'] for s in d if s['id'] == 50][0]")"
check "V9: Altwert im Verlauf" "True" "$(curl -s $B/reputations/50/events | json "'vorher 250' in d[-1]['reason']")"
check "V9: alter Text wird Beziehung" "ENEMY" "$(curl -s $B/clan-relations | json "[r['relation'] for r in d if r['oldText'] == 'Krieg um den Hafen'][0]")"

check "Beziehung Feind" "ENEMY" "$(curl -s -X PUT -H "$J" -d "{\"sourceClanId\":$A,\"targetClanId\":$E,\"relation\":\"ENEMY\"}" $B/clan-relations | json "d['relation']")"
check "Beziehung Verbuendet" "50" "$(curl -s -X PUT -H "$J" -d "{\"sourceClanId\":$F,\"targetClanId\":$A,\"relation\":\"ALLY\"}" $B/clan-relations | json "d['sharePercent']")"
curl -s -o /dev/null -X PUT -H "$J" -d "{\"sourceClanId\":$E,\"targetClanId\":$A,\"relation\":\"ENEMY\",\"notes\":\"Gegenrichtung\"}" $B/clan-relations
check "Eine Beziehung je Paar" "1" "$(curl -s $B/clan-relations | json "sum(1 for r in d if {r['sourceClanId'], r['targetClanId']} == {$A, $E})")"
check "Beziehung zu sich selbst: 400" "400" "$(status -X PUT -H "$J" -d "{\"sourceClanId\":$A,\"targetClanId\":$A,\"relation\":\"ALLY\"}" $B/clan-relations)"
check "Unbekannte Beziehung: 400" "400" "$(status -X PUT -H "$J" -d "{\"sourceClanId\":$A,\"targetClanId\":$E,\"relation\":\"LOVE\"}" $B/clan-relations)"

BEFORE="$(curl -s $B/reputations | json 'len(d)')"
PREVIEW="$(post /reputations/changes/preview "{\"clanId\":$A,\"change\":200,\"reason\":\"Test\",\"spread\":true}")"
check "Vorschau: drei Wirkungen" "3" "$(echo "$PREVIEW" | json 'len(d)')"
check "Vorschau: Feind -100, Verbuendeter +100" "True" "$(echo "$PREVIEW" | json "sorted(e['change'] for e in d if e['relation']) == [-100, 100]")"
check "Vorschau speichert nichts" "$BEFORE" "$(curl -s $B/reputations | json 'len(d)')"

APPLIED="$(post /reputations/changes "{\"clanId\":$A,\"change\":200,\"reason\":\"Test\",\"spread\":true}")"
DIRECT_ID="$(echo "$APPLIED" | json "[e['standing']['id'] for e in d if e['relation'] is None][0]")"
check "Anwenden" "3" "$(echo "$APPLIED" | json 'len(d)')"
check "Direkter Ruf: Stufe" "FRIENDLY" "$(echo "$APPLIED" | json "[e['tierAfter'] for e in d if e['relation'] is None][0]")"
post /reputations/changes "{\"reputationId\":$DIRECT_ID,\"change\":2000,\"reason\":\"Held\",\"spread\":false}" > /dev/null
check "Obergrenze 1000" "1000" "$(curl -s $B/reputations | json "[s['amount'] for s in d if s['id'] == $DIRECT_ID][0]")"
check "Verlauf: zwei Eintraege, neuester zuerst" "Held" "$(curl -s $B/reputations/$DIRECT_ID/events | json "d[0]['reason'] if len(d) == 2 else 'Anzahl ' + str(len(d))")"
check "Aenderung 0: 400" "400" "$(status -X POST -H "$J" -d "{\"clanId\":$A,\"change\":0}" $B/reputations/changes)"
check "Ohne Clan: 400" "400" "$(status -X POST -H "$J" -d '{"change":5}' $B/reputations/changes)"
check "Unbekannter Ruf: 404" "404" "$(status $B/reputations/999999/events)"

PC="$(curl -s $B/player-characters | json "d[0]['id'] if d else ''")"
if [ -n "$PC" ]; then
  check "Ruf eines Spielers getrennt von der Gruppe" "True" "$(post /reputations/changes "{\"clanId\":$A,\"playerCharacterId\":$PC,\"change\":-5,\"spread\":false}" | json "d[0]['standing']['playerCharacterId'] == $PC and d[0]['amountAfter'] == -5")"
fi

check "Beziehung entfernen" "204" "$(status -X DELETE $B/clan-relations/$E/$A)"
check "Ruf entfernen" "204" "$(status -X DELETE $B/reputations/$DIRECT_ID)"
echo "Fehler: $ERRORS"
