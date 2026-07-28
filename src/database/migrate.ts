import dataSource from './data-source';

async function runMigrations() {
  console.log('[NovaFlow] Running database migrations...');
  try {
    await dataSource.initialize();
    const executed = await dataSource.runMigrations();
    if (!executed.length) {
      console.log('[NovaFlow] No pending migrations.');
    } else {
      for (const migration of executed) {
        console.log(`[NovaFlow] Applied migration: ${migration.name}`);
      }
    }
    await dataSource.destroy();
    console.log('[NovaFlow] Migrations complete.');
  } catch (error) {
    console.error('[NovaFlow] Migration failed:', error);
    process.exit(1);
  }
}

void runMigrations();
