import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

function envFlag(value: string | undefined, fallback = false): boolean {
  if (value === undefined || value === '') return fallback;
  return value === 'true' || value === '1';
}

export function shouldUseDbSsl(): boolean {
  if (process.env.DB_SSL === 'true' || process.env.DB_SSL === '1') return true;
  if (process.env.DB_SSL === 'false' || process.env.DB_SSL === '0') return false;
  if (process.env.DATABASE_URL) return true;
  return process.env.NODE_ENV === 'production';
}

/**
 * Shared Postgres options for Nest TypeORM and the CLI data source.
 * Prefers DATABASE_URL (Railway/Neon) and falls back to discrete DB_* vars.
 */
export function getDatabaseOptions(
  extras: Partial<PostgresConnectionOptions> = {},
): PostgresConnectionOptions {
  const ssl = shouldUseDbSsl()
    ? { rejectUnauthorized: false }
    : false;

  if (process.env.DATABASE_URL) {
    return {
      type: 'postgres',
      url: process.env.DATABASE_URL,
      ssl,
      ...extras,
    };
  }

  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sparquill_stock',
    ssl,
    ...extras,
  };
}

export function getSynchronizeFlag(): boolean {
  if (process.env.NODE_ENV === 'production') {
    return false;
  }
  return envFlag(process.env.DB_SYNCHRONIZE, false);
}
