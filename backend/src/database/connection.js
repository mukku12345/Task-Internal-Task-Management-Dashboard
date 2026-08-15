const { Pool } = require('pg');
const config = require('../config');

/**
 * Shared connection pool. Import this anywhere data access is needed.
 * Using a pool (not a single client) lets multiple requests run
 * concurrent queries safely.
 */
const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.dbSsl ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
  process.exit(1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(), // for multi-statement transactions
  pool,
};
