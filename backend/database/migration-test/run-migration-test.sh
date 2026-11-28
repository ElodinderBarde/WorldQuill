#!/usr/bin/env bash
# Tests the Flyway migrations without real data:
#  1. Starts MySQL 8.4.9 in Docker (port 33999) and loads only the structure of a dump (no INSERTs).
#  2. Adds synthetic rows (synthetic.sql).
#  3. Starts the backend on port 18081 against this database (Flyway runs the migrations).
#  4. Calls every GET endpoint without path variable; reports every answer other than 200/404.
# Usage (Git Bash, from the project root): backend/database/migration-test/run-migration-test.sh [dump]
# Default dump: backend/database/worldquill.sql. Needs Docker Desktop, Java 21, Maven, Node.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
DUMP="${1:-$ROOT/backend/database/worldquill.sql}"
MVN="${MVN:-$ROOT/backend/mvnw}"
WORK="$(mktemp -d)"
PORT=18081

echo "Struktur aus $DUMP lesen (ohne Daten)"
{
  echo "SET FOREIGN_KEY_CHECKS=0;"
  awk '/^CREATE TABLE/{p=1} p{print} p && /ENGINE=/{p=0; print ""} /^DELIMITER \/\//{t=1} t{print} /^DELIMITER ;/{t=0}' "$DUMP"
  echo "SET FOREIGN_KEY_CHECKS=1;"
} > "$WORK/schema.sql"

docker rm -f rq-migtest >/dev/null 2>&1
docker run -d --name rq-migtest -e MYSQL_ROOT_PASSWORD=test -e MYSQL_DATABASE=worldquill \
  -p 33999:3306 mysql:8.4.9 --character-set-server=utf8mb4 >/dev/null || exit 1
for i in $(seq 1 40); do
  docker exec rq-migtest mysql -uroot -ptest -e "SELECT 1" >/dev/null 2>&1 && break
  sleep 3
done
docker exec -i rq-migtest mysql --default-character-set=utf8mb4 -uroot -ptest worldquill < "$WORK/schema.sql" 2>&1 | grep -v Warning
docker exec -i rq-migtest mysql --default-character-set=utf8mb4 -uroot -ptest worldquill < "$HERE/synthetic.sql" 2>&1 | grep -v Warning

# Only the test backend on the test port is stopped, never a backend on 8081.
for pid in $(netstat -ano | grep -E "0\.0\.0\.0:$PORT " | awk '{print $NF}' | sort -u); do
  taskkill //PID "$pid" //F >/dev/null 2>&1
done

cd "$ROOT/backend" || exit 1
export DB_URL="jdbc:mysql://localhost:33999/worldquill?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
export DB_USERNAME=root DB_PASSWORD=test SERVER_PORT=$PORT AUTH_ENABLED=false
("$MVN" -q spring-boot:run > "$WORK/run.log" 2>&1 &)
for i in $(seq 1 60); do
  grep -qE "Started DnDToolApplication|Application run failed|BUILD FAILURE" "$WORK/run.log" && break
  sleep 4
done
grep -E "Migrating|Successfully (applied|baselined)|Started DnDTool|Message    :|Application run failed" "$WORK/run.log" | cut -c1-220
grep -q "Started DnDToolApplication" "$WORK/run.log" || { echo "Start fehlgeschlagen, Log: $WORK/run.log"; exit 1; }

FAILED=0
for path in $(node "$ROOT/tools/endpoints.mjs" "$ROOT" list | awk '$1 == "GET" {print $2}' | grep -v "{"); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:$PORT$path")
  case "$code" in 200|400|401|404) ;; *) echo "$code $path"; FAILED=1 ;; esac
done
[ "$FAILED" = 0 ] && echo "OK: alle GET-Endpunkte ohne Serverfehler" || echo "FEHLER: siehe Liste oben, Log: $WORK/run.log"
echo "Aufraeumen: taskkill des Prozesses auf Port $PORT und 'docker rm -f rq-migtest'"
