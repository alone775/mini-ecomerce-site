import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, testConnection } from '../config/db.js';
import { seedProductsIfEmpty } from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Applies schema.sql and seeds sample products if empty.
 */
export const initializeDatabase = async () => {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf-8');

  await testConnection();
  await pool.query(schemaSql);
  const seedResult = await seedProductsIfEmpty();

  return seedResult;
};

// Allow standalone execution via `npm run db:init`
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  initializeDatabase()
    .then((result) => {
      console.log(
        result.seeded
          ? `[DB Init] Schema verified and seeded ${result.count} sample products.`
          : `[DB Init] Schema verified. Products table already has ${result.count} rows.`
      );
      return pool.end();
    })
    .catch((err) => {
      console.error('[DB Init] Failed to initialize database:', err);
      process.exit(1);
    });
}
