/**
 * Applies schema.sql against the configured database.
 * Run with: npm run migrate
 */
const fs = require('fs');
const path = require('path');
const db = require('./connection');

async function migrate() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await db.query(schema);
  console.log('Schema applied successfully.');
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
