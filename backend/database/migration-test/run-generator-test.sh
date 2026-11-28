#!/usr/bin/env bash
# Test of the NPC generator (previews, family, save, portrait port). Run after run-migration-test.sh
# (uses its database container and its backend on port 18081, login switched off).
# Loads generator-seed.sql once; every check prints OK or FEHLER; at the end the number of errors.
# Run it once per fresh test database: the synthetic names are enough for one run (each NPC of a user needs
# its own pair of first and last name); a second run reports "Alle passenden Namen sind vergeben".
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
B="http://localhost:18081/api"
J='Content-Type: application/json'
ERRORS=0

docker exec rq-migtest mysql -uroot -ptest worldquill -e "SELECT 1 FROM race WHERE race_ID = 101" 2>/dev/null | grep -q 1 \
  || docker exec -i rq-migtest mysql --default-character-set=utf8mb4 -uroot -ptest worldquill < "$HERE/generator-seed.sql" 2>&1 | grep -v Warning

check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "OK      $1"; else echo "FEHLER  $1: erwartet '$2', erhalten '$3'"; ERRORS=$((ERRORS + 1)); fi
}
status() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
post() { curl -s -X POST -H "$J" -d "$2" "$B$1"; }
json() { python -c "import json,sys; d=json.load(sys.stdin); print($1)"; }

NPCS_BEFORE="$(curl -s "$B/npcs" | json "d['totalItems']")"
ELF_WOMAN='{"raceId":102,"genderId":102,"clanId":1,"clan_position":"Wache","strength":18}'
PREVIEW="$(post /npc-generator/previews "$ELF_WOMAN")"
check "Feste Werte bleiben (Volk)" "Elf" "$(echo "$PREVIEW" | json "d['npc']['race']")"
check "Name passt zu Volk und Geschlecht" "True" "$(echo "$PREVIEW" | json "d['npc']['firstname'] in ('Lira','Aerin','Elanor','Faelis','Ilyra','Naeris') and d['npc']['lastname']=='Laubwind'")"
check "Fester Wert STR" "18" "$(echo "$PREVIEW" | json "d['npc']['stats']['strength']")"
check "Clanrolle bleibt" "Wache" "$(echo "$PREVIEW" | json "d['npc']['clanPosition']")"
check "Alter im Bereich des Volks" "True" "$(echo "$PREVIEW" | json "100 <= d['npc']['age'] <= 750")"
check "Kleidung passt zum Geschlecht" "True" "$(echo "$PREVIEW" | json "d['npc']['jackets'] in ('Mieder','Umhang')")"
check "Kein Bart bei Frau" "None" "$(echo "$PREVIEW" | json "d['npc']['beardstyle']")"
check "Symbol bleibt leer" "None" "$(echo "$PREVIEW" | json "d['npc']['symbol']")"
check "Prompt ohne Namen" "False" "$(echo "$PREVIEW" | json "'Lira' in d['portraitPrompt']")"
check "Vorschau speichert nichts" "$NPCS_BEFORE" "$(curl -s "$B/npcs" | json "d['totalItems']")"

check "Fester Vorname bestimmt Volk" "Elf" "$(post /npc-generator/previews '{"firstnameId":104}' | json "d['npc']['race']")"
check "Vorname eines anderen Volks: 400" "400" "$(status -X POST -H "$J" -d '{"firstnameId":101,"raceId":102}' $B/npc-generator/previews)"
check "Unbekannte Id: 400" "400" "$(status -X POST -H "$J" -d '{"raceId":999}' $B/npc-generator/previews)"

DRAFT="$(echo "$PREVIEW" | json "json.dumps(d['draft'])")"
FAMILY="$(post /npc-generator/family-previews "{\"source\":$DRAFT,\"memberCount\":6}")"
check "Familie: Volk wie Quelle" "True" "$(echo "$FAMILY" | json "all(r['npc']['race']=='Elf' for r in d)")"
check "Familie: Nachname wie Quelle" "True" "$(echo "$FAMILY" | json "all(r['npc']['lastname']=='Laubwind' for r in d)")"
check "Familie: hoechstens ein Partner" "True" "$(echo "$FAMILY" | json "sum(r['relationType']=='PARTNER' for r in d) <= 1")"
SOURCE_AGE="$(echo "$PREVIEW" | json "d['npc']['age']")"
check "Familie: Eltern aelter, Kinder juenger" "True" "$(echo "$FAMILY" | json "all((r['npc']['age']>$SOURCE_AGE) if r['relationType'] in ('PARENT','GRANDPARENT') else (r['npc']['age']<$SOURCE_AGE) if r['relationType'] in ('CHILD','GRANDCHILD') else True for r in d)")"
check "Familie: Anzahl ausserhalb 1..20: 400" "400" "$(status -X POST -H "$J" -d "{\"source\":$DRAFT,\"memberCount\":21}" $B/npc-generator/family-previews)"
check "Familien-Vorschau speichert nichts" "$NPCS_BEFORE" "$(curl -s "$B/npcs" | json "d['totalItems']")"

SAVE_BODY="$(echo "$FAMILY" | DRAFT="$DRAFT" python -c "import json,os,sys; f=json.load(sys.stdin); print(json.dumps({'npc': json.loads(os.environ['DRAFT']), 'family': [{'relationType': r['relationType'], 'npc': r['draft']} for r in f]}))")"
MEMBERS="$(echo "$FAMILY" | json 'len(d)')"
NPCS_BEFORE_SAVE="$(curl -s "$B/npcs" | json "d['totalItems']")"
SAVED="$(post /npc-generator/npcs "$SAVE_BODY")"
NPC_ID="$(echo "$SAVED" | json "d['npcId']")"
check "Speichern legt NPC und Verwandte an" "$((NPCS_BEFORE_SAVE + MEMBERS + 1))" "$(curl -s "$B/npcs" | json "d['totalItems']")"
check "Gespeicherter NPC hat Clan" "Testclan" "$(curl -s "$B/npcs/$NPC_ID" | json "d['clan']")"
check "Stammbaum der Quelle" "$MEMBERS" "$(curl -s "$B/family-trees/$NPC_ID" | json 'len(d)')"
FIRST_RELATIVE="$(curl -s "$B/family-trees/$NPC_ID" | json "d[0]['relatedNpcId']")"
FIRST_ROLE="$(curl -s "$B/family-trees/$NPC_ID" | json "d[0]['relationType']")"
INVERSE="$(python -c "print({'PARENT':'CHILD','CHILD':'PARENT','GRANDPARENT':'GRANDCHILD','GRANDCHILD':'GRANDPARENT','PARENT_IN_LAW':'CHILD_IN_LAW','CHILD_IN_LAW':'PARENT_IN_LAW'}.get('$FIRST_ROLE','$FIRST_ROLE'))")"
check "Gegenrichtung gespeichert" "$INVERSE" "$(curl -s "$B/family-trees/$FIRST_RELATIVE" | json "[r['relationType'] for r in d if r['relatedNpcId']==$NPC_ID][0]")"

NEW_NAME="Neuname$(date +%s)"
NEW_NAME_ID="$(post /first-names "{\"firstname\":\"$NEW_NAME\",\"race\":{\"id\":101},\"gender\":{\"id\":101}}" | json "d['id']")"
check "Neuer Vorname mit Volk angelegt" "Mensch" "$(post /npc-generator/previews "{\"firstnameId\":$NEW_NAME_ID}" | json "d['npc']['race']")"

check "KI-Port ohne Anbieter: nicht verfuegbar" "False" "$(curl -s "$B/npc-generator/portraits/config" | json "d['available']")"
check "KI-Port ohne Anbieter: 503" "503" "$(status -X POST -H "$J" -d '{"prompt":"a portrait"}' $B/npc-generator/portraits)"
check "KI-Port leerer Prompt: 400" "400" "$(status -X POST -H "$J" -d '{"prompt":" "}' $B/npc-generator/portraits)"

echo "Fehler: $ERRORS"
