const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

async function initDb() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('Database tables created successfully.');
  process.exit(0);
}

initDb().catch((err) => {
  console.error('Error initializing database:', err.message);
  process.exit(1);
});
