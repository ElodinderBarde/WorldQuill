#!/usr/bin/env bash
# Test of the recycle bin of the notes (V10). Run after run-migration-test.sh (uses its backend on port 18081,
# login switched off). Every check prints OK or FEHLER.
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

ROOT="$(curl -s $B/folders/tree | json "d[0]['id']")"
TRASH_BEFORE="$(curl -s $B/notes-trash | json 'len(d)')"
F1="$(post /folders "{\"name\":\"Papierkorb-Test\",\"parentId\":$ROOT}" | json "d['id']")"
F2="$(post /folders "{\"name\":\"Unterordner\",\"parentId\":$F1}" | json "d['id']")"
N1="$(post /notes "{\"title\":\"Im Unterordner\",\"content\":\"Inhalt **eins**\",\"folderId\":$F2}" | json "d['id']")"
N2="$(post /notes "{\"title\":\"Einzeln\",\"content\":\"zwei\",\"folderId\":$ROOT}" | json "d['id']")"
check "Notiz aendern (frueher Fehler 500)" "200" "$(status -X PUT -H "$J" -d '{"title":"Einzeln","content":"zwei!"}' $B/notes/$N2)"

check "Hauptordner: 400" "400" "$(status -X POST -H "$J" -d "{\"folderIds\":[$ROOT]}" $B/notes-trash)"
check "Ordner und Notiz darin: ein Eintrag" "1" "$(post /notes-trash "{\"folderIds\":[$F1],\"noteIds\":[$N1]}" | json "d['moved']")"
check "Ordner weg" "404" "$(status $B/notes/$N1)"
check "Loeschen per DELETE geht in den Papierkorb" "204" "$(status -X DELETE $B/notes/$N2)"
LIST="$(curl -s $B/notes-trash)"
check "Zwei neue Eintraege" "$((TRASH_BEFORE + 2))" "$(echo "$LIST" | json 'len(d)')"
check "Ordner mit 1 Notiz" "True" "$(echo "$LIST" | json "any(i['itemType']=='FOLDER' and i['title']=='Papierkorb-Test' and i['noteCount']==1 for i in d)")"
check "Ablauf nach 24 h" "True" "$(echo "$LIST" | json "all(i['expiresAt'] > i['deletedAt'] for i in d)")"

FOLDER_ITEM="$(echo "$LIST" | json "[i['id'] for i in d if i['title']=='Papierkorb-Test'][0]")"
NOTE_ITEM="$(echo "$LIST" | json "[i['id'] for i in d if i['title']=='Einzeln'][0]")"
RESTORED="$(post /notes-trash/$FOLDER_ITEM/restore '')"
check "Ordner wiederhergestellt im alten Ordner" "$ROOT" "$(echo "$RESTORED" | json "d['folderId']")"
TREE="$(curl -s $B/folders/tree)"
check "Unterordner und Notiz wieder da" "True" "$(echo "$TREE" | json "'Im Unterordner' in json.dumps(d) and 'Unterordner' in json.dumps(d)")"
NEW_NOTE="$(echo "$TREE" | python -c "
import json,sys
def walk(f):
    for n in f.get('notes') or []:
        if n['title']=='Im Unterordner': print(n['id'])
    for c in f.get('children') or []: walk(c)
for r in json.load(sys.stdin): walk(r)")"
check "Inhalt erhalten" "Inhalt **eins**" "$(curl -s $B/notes/$NEW_NOTE | json "d['content']")"
check "Endgueltig loeschen" "204" "$(status -X DELETE $B/notes-trash/$NOTE_ITEM)"
check "Wiederherstellen danach: 404" "404" "$(status -X POST $B/notes-trash/$NOTE_ITEM/restore)"
check "Papierkorb wieder wie vorher" "$TRASH_BEFORE" "$(curl -s $B/notes-trash | json 'len(d)')"
NEW_FOLDER="$(echo "$RESTORED" | json "d['id']")"
check "Aufraeumen" "1" "$(post /notes-trash "{\"folderIds\":[$NEW_FOLDER]}" | json "d['moved']")"
echo "Fehler: $ERRORS"
