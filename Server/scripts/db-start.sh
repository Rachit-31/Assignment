#!/usr/bin/env bash
#
# Start a SELF-CONTAINED PostgreSQL cluster for this project.
# - runs as the current OS user
# - separate data directory (.pgdata) and socket dir (.pgsocket)
# - separate port (default 5433; system PostgreSQL stays on 5432)
# - does NOT touch any existing PostgreSQL installation or database
set -euo pipefail

SERVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PGDATA="${PGDATA:-$SERVER_DIR/.pgdata}"
PGSOCKET="${PGSOCKET:-$SERVER_DIR/.pgsocket}"
PGPORT="${PGPORT:-5433}"
PGUSER="$(id -un)"
DBNAME="${PGDATABASE:-support_ticket_db}"

# Locate the newest installed PostgreSQL server binaries.
PGBIN=""
for d in $(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V); do
  if [ -x "$d/initdb" ] && [ -x "$d/pg_ctl" ]; then PGBIN="$d"; fi
done
if [ -z "$PGBIN" ]; then
  echo "ERROR: PostgreSQL server binaries not found in /usr/lib/postgresql/*/bin" >&2
  exit 1
fi

mkdir -p "$PGDATA" "$PGSOCKET"

# Initialize a brand-new cluster once. trust auth is safe because it's local-only.
if [ ! -s "$PGDATA/PG_VERSION" ]; then
  echo "Initializing new PostgreSQL cluster at $PGDATA (user=$PGUSER, port=$PGPORT)…"
  "$PGBIN/initdb" -D "$PGDATA" -U "$PGUSER" --auth=trust -E UTF8 >/dev/null
fi

# Start (idempotent).
if "$PGBIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
  echo "PostgreSQL cluster already running."
else
  echo "Starting PostgreSQL cluster on port $PGPORT…"
  "$PGBIN/pg_ctl" -D "$PGDATA" -l "$PGDATA/postgresql.log" \
    -o "-k $PGSOCKET -p $PGPORT -c listen_addresses=127.0.0.1" start
fi

# Create the application database if it doesn't exist.
if ! "$PGBIN/psql" -h 127.0.0.1 -p "$PGPORT" -U "$PGUSER" -d postgres \
      -tAc "SELECT 1 FROM pg_database WHERE datname = '$DBNAME'" | grep -q 1; then
  echo "Creating database '$DBNAME'…"
  "$PGBIN/createdb" -h 127.0.0.1 -p "$PGPORT" -U "$PGUSER" "$DBNAME"
fi

echo "PostgreSQL ready on 127.0.0.1:$PGPORT, database '$DBNAME' (data: $PGDATA)."
