/**
 * Optional postbuild migration hook.
 * On Railway, DB is often unavailable during image build (ECONNREFUSED to localhost),
 * so migrations run in `npm run start:prod` instead.
 *
 * Force build-time migrations only when explicitly requested AND a DB target exists:
 *   RUN_MIGRATE_ON_BUILD=true
 */
const { spawnSync } = require('child_process');
const path = require('path');

const forceMigrate = process.env.RUN_MIGRATE_ON_BUILD === 'true';
const hasDatabase =
  Boolean(process.env.DATABASE_URL) ||
  (Boolean(process.env.DB_HOST) && process.env.DB_HOST !== 'localhost');

if (!forceMigrate) {
  console.log(
    '[Sparquill Stock] Skipping postbuild migrations (they run on start:prod).',
  );
  process.exit(0);
}

if (!hasDatabase) {
  console.log(
    '[Sparquill Stock] Skipping postbuild migrations: DATABASE_URL / remote DB_HOST not set.',
  );
  process.exit(0);
}

const migrateScript = path.join(__dirname, '..', 'dist', 'database', 'migrate.js');
const result = spawnSync(process.execPath, [migrateScript], {
  stdio: 'inherit',
  env: process.env,
});

process.exit(result.status === null ? 1 : result.status);
