const express = require('express');
const pool = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// GET /api/stores — list all stores with avg rating and current user's rating
router.get('/', async (req, res) => {
  const { name, address, sortBy = 'name', sortOrder = 'asc' } = req.query;

  const allowed = ['name', 'address', 'avg_rating'];
  const col = allowed.includes(sortBy) ? sortBy : 'name';
  const dir = sortOrder === 'desc' ? 'DESC' : 'ASC';

  const conditions = [];
  const params = [req.user.id];

  if (name) {
    params.push(`%${name}%`);
    conditions.push(`s.name ILIKE $${params.length}`);
  }
  if (address) {
    params.push(`%${address}%`);
    conditions.push(`s.address ILIKE $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT
      s.id, s.name, s.address,
      ROUND(AVG(r.rating)::NUMERIC, 2) AS avg_rating,
      ur.rating AS user_rating
    FROM stores s
    LEFT JOIN ratings r  ON r.store_id = s.id
    LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
    ${where}
    GROUP BY s.id, ur.rating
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

// POST /api/stores/:id/rating — submit a rating
router.post('/:id/rating', async (req, res) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({ error: 'Only normal users can submit ratings' });
  }

  const storeId = parseInt(req.params.id);
  const { rating } = req.body;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
  }

  try {
    const store = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (store.rowCount === 0) return res.status(404).json({ error: 'Store not found' });

    const existing = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [req.user.id, storeId]
    );
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'You have already rated this store. Use PUT to update.' });
    }

    await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)',
      [req.user.id, storeId, rating]
    );

    res.status(201).json({ message: 'Rating submitted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/stores/:id/rating — update an existing rating
router.put('/:id/rating', async (req, res) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({ error: 'Only normal users can update ratings' });
  }

  const storeId = parseInt(req.params.id);
  const { rating } = req.body;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
  }

  try {
    const result = await pool.query(
      'UPDATE ratings SET rating = $1 WHERE user_id = $2 AND store_id = $3',
      [rating, req.user.id, storeId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'No existing rating found. Submit a rating first.' });
    }

    res.json({ message: 'Rating updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
