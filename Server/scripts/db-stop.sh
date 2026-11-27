#!/usr/bin/env bash
#
# Stop the self-contained PostgreSQL cluster started by db-start.sh.
# Does not affect any other PostgreSQL installation.
set -euo pipefail

SERVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PGDATA="${PGDATA:-$SERVER_DIR/.pgdata}"

PGBIN=""
for d in $(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V); do
  if [ -x "$d/pg_ctl" ]; then PGBIN="$d"; fi
done
if [ -z "$PGBIN" ]; then
  echo "ERROR: PostgreSQL server binaries not found in /usr/lib/postgresql/*/bin" >&2
  exit 1
fi

if [ ! -s "$PGDATA/PG_VERSION" ]; then
  echo "No cluster found at $PGDATA — nothing to stop."
  exit 0
fi

if "$PGBIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
  "$PGBIN/pg_ctl" -D "$PGDATA" stop -m fast
  echo "PostgreSQL cluster stopped."
else
  echo "Cluster not running."
fi
