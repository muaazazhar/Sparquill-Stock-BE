import dataSource from './data-source';

async function runMigrations() {
  console.log('[Sparquill Stock] Running database migrations...');
  try {
    await dataSource.initialize();
    const executed = await dataSource.runMigrations();
    if (!executed.length) {
      console.log('[Sparquill Stock] No pending migrations.');
    } else {
      for (const migration of executed) {
        console.log(`[Sparquill Stock] Applied migration: ${migration.name}`);
      }
    }
    await dataSource.destroy();
    console.log('[Sparquill Stock] Migrations complete.');
  } catch (error) {
    console.error('[Sparquill Stock] Migration failed:', error);
    process.exit(1);
  }
}

void runMigrations();
