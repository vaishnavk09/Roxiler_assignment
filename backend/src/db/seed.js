const bcrypt = require('bcryptjs');
const pool = require('../config/database');

async function seed() {
  const hash = await bcrypt.hash('Admin@123', 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    ['System Administrator User', 'admin@example.com', hash, '123 Admin Street, Admin City', 'admin']
  );

  if (result.rowCount > 0) {
    console.log('Admin user created:');
    console.log('  Email   : admin@example.com');
    console.log('  Password: Admin@123');
  } else {
    console.log('Admin user already exists, skipping.');
  }
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
