#!/usr/bin/env bash
set -euo pipefail

echo "[Sparquill Stock] Applying migrations..."
node dist/database/migrate.js

echo "[Sparquill Stock] Starting API..."
exec node dist/main.js
