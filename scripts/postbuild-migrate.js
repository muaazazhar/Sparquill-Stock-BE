/**
 * Runs after `nest build`.
 * On Railway/CI, applies migrations automatically.
 * Locally, skip unless RUN_MIGRATE_ON_BUILD=true.
 */
const { spawnSync } = require('child_process');
const path = require('path');

const shouldMigrate =
  process.env.RUN_MIGRATE_ON_BUILD === 'true' ||
  Boolean(process.env.RAILWAY_ENVIRONMENT) ||
  process.env.CI === 'true';

if (!shouldMigrate) {
  console.log(
    '[NovaFlow] Skipping postbuild migrations (set RUN_MIGRATE_ON_BUILD=true to force).',
  );
  process.exit(0);
}

const migrateScript = path.join(__dirname, '..', 'dist', 'database', 'migrate.js');
const result = spawnSync(process.execPath, [migrateScript], {
  stdio: 'inherit',
  env: process.env,
});

process.exit(result.status === null ? 1 : result.status);
