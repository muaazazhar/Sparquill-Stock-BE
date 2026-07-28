#!/usr/bin/env bash
set -euo pipefail

echo "[NovaFlow] Applying migrations..."
node dist/database/migrate.js

echo "[NovaFlow] Starting API..."
exec node dist/main.js
