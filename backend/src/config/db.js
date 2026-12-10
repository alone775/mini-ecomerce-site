import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Build connection configuration from DATABASE_URL or discrete DB_* variables
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'webengoel_ecommerce',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD ?? '',
    };

export const pool = new Pool({
  ...poolConfig,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[PostgreSQL] Unexpected idle client error:', err.message);
});

/**
 * Execute a parameterized SQL query using the shared pool.
 */
export const query = (text, params = []) => pool.query(text, params);

/**
 * Acquire a dedicated client from the pool (used for transactions).
 */
export const getClient = () => pool.connect();

/**
 * Verify database connectivity on startup or health checks.
 */
export const testConnection = async () => {
  const result = await pool.query('SELECT NOW() AS connected_at');
  return result.rows[0];
};
