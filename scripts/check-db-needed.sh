#!/bin/bash
# Проверяет, использует ли проект базу данных.
# Ищет src/lib/db.ts (адаптер SQLite/PostgreSQL) или API-роуты.
# Если нет — возвращает exit code 2 (блокировка вызова инструмента).

DB_ADAPTER="src/lib/db.ts"
API_DIR="src/app/api"

# Проверка наличия адаптера БД
if [ -f "$DB_ADAPTER" ]; then
  echo "OK: src/lib/db.ts exists — database creation allowed"
  exit 0
fi

# Проверка наличия API-роутов (обычно используют БД)
if [ -d "$API_DIR" ]; then
  ROUTE_COUNT=$(find "$API_DIR" -name '*.ts' -o -name '*.tsx' 2>/dev/null | wc -l)
  if [ "$ROUTE_COUNT" -gt 0 ]; then
    echo "OK: Found $ROUTE_COUNT API route(s) — database creation allowed"
    exit 0
  fi
fi

echo "BLOCKED: No database adapter (src/lib/db.ts) or API routes found — create_database is not needed. This saves money."
exit 2
