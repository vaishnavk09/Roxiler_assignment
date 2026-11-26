const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { requireAdmin } = require('../middleware/auth');
const { validateName, validateEmail, validatePassword, validateAddress } = require('../utils/validate');

const router = express.Router();

// All admin routes require admin role
router.use(requireAdmin);

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [users, stores, ratings] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM stores'),
      pool.query('SELECT COUNT(*) FROM ratings'),
    ]);
    res.json({
      totalUsers:   parseInt(users.rows[0].count),
      totalStores:  parseInt(stores.rows[0].count),
      totalRatings: parseInt(ratings.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/users  — list all users with optional filters and sorting
router.get('/users', async (req, res) => {
  const { name, email, address, role, sortBy = 'name', sortOrder = 'asc' } = req.query;

  const allowed = ['name', 'email', 'address', 'role', 'created_at'];
  const col = allowed.includes(sortBy) ? sortBy : 'name';
  const dir = sortOrder === 'desc' ? 'DESC' : 'ASC';

  const conditions = [];
  const params = [];

  if (name) {
    params.push(`%${name}%`);
    conditions.push(`name ILIKE $${params.length}`);
  }
  if (email) {
    params.push(`%${email}%`);
    conditions.push(`email ILIKE $${params.length}`);
  }
  if (address) {
    params.push(`%${address}%`);
    conditions.push(`address ILIKE $${params.length}`);
  }
  if (role) {
    params.push(role);
    conditions.push(`role = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT id, name, email, address, role, created_at FROM users ${where} ORDER BY ${col} ${dir}`;

  try {
    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/users/:id  — single user detail
router.get('/users/:id', async (req, res) => {
  try {
    const userResult = await pool.query(
      'SELECT id, name, email, address, role FROM users WHERE id = $1',
      [req.params.id]
    );
    if (userResult.rowCount === 0) return res.status(404).json({ error: 'User not found' });

    const user = userResult.rows[0];

    if (user.role === 'owner') {
      const ratingResult = await pool.query(
        `SELECT ROUND(AVG(r.rating)::NUMERIC, 2) AS avg_rating
         FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id
         WHERE s.owner_id = $1`,
        [user.id]
      );
      user.averageRating = ratingResult.rows[0].avg_rating;
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/admin/users  — create a user (any role)
router.post('/users', async (req, res) => {
  const { name, email, password, address, role } = req.body;

  const nameErr = validateName(name);
  if (nameErr) return res.status(400).json({ error: nameErr });

  const emailErr = validateEmail(email);
  if (emailErr) return res.status(400).json({ error: emailErr });

  const passErr = validatePassword(password);
  if (passErr) return res.status(400).json({ error: passErr });

  const addrErr = validateAddress(address);
  if (addrErr) return res.status(400).json({ error: addrErr });

  if (!['admin', 'user', 'owner'].includes(role)) {
    return res.status(400).json({ error: 'Role must be admin, user, or owner' });
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role`,
      [name.trim(), email.toLowerCase(), hash, address || '', role]
    );

    res.status(201).json({ message: 'User created', user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/stores — list stores with avg rating
router.get('/stores', async (req, res) => {
  const { name, email, address, sortBy = 'name', sortOrder = 'asc' } = req.query;

  const allowed = ['name', 'email', 'address', 'avg_rating', 'created_at'];
  const col = allowed.includes(sortBy) ? sortBy : 'name';
  const dir = sortOrder === 'desc' ? 'DESC' : 'ASC';

  const conditions = [];
  const params = [];

  if (name) {
    params.push(`%${name}%`);
    conditions.push(`s.name ILIKE $${params.length}`);
  }
  if (email) {
    params.push(`%${email}%`);
    conditions.push(`s.email ILIKE $${params.length}`);
  }
  if (address) {
    params.push(`%${address}%`);
    conditions.push(`s.address ILIKE $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT s.id, s.name, s.email, s.address, s.owner_id,
           ROUND(AVG(r.rating)::NUMERIC, 2) AS avg_rating
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    ${where}
    GROUP BY s.id
    ORDER BY ${col === 'avg_rating' ? 'avg_rating' : `s.${col}`} ${dir} NULLS LAST
  `;

  try {
    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/admin/stores — create a store
router.post('/stores', async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  const nameErr = validateName(name);
  if (nameErr) return res.status(400).json({ error: nameErr });

  const emailErr = email ? validateEmail(email) : null;
  if (emailErr) return res.status(400).json({ error: emailErr });

  const addrErr = validateAddress(address);
  if (addrErr) return res.status(400).json({ error: addrErr });

  try {
    if (ownerId) {
      const ownerCheck = await pool.query(
        "SELECT id FROM users WHERE id = $1 AND role = 'owner'",
        [ownerId]
      );
      if (ownerCheck.rowCount === 0) {
        return res.status(400).json({ error: 'Owner not found or user is not a store owner' });
      }
    }

    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name.trim(), email || null, address || '', ownerId || null]
    );

    res.status(201).json({ message: 'Store created', store: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/owners — list users with role 'owner' (for store assignment dropdown)
router.get('/owners', async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email FROM users WHERE role = 'owner' ORDER BY name"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
