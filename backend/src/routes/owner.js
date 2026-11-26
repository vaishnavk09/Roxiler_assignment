const express = require('express');
const pool = require('../config/database');
const { requireOwner } = require('../middleware/auth');

const router = express.Router();

router.use(requireOwner);

// GET /api/owner/dashboard — store info + raters list + avg rating
router.get('/dashboard', async (req, res) => {
  try {
    const storeResult = await pool.query(
      `SELECT s.id, s.name, s.address,
              ROUND(AVG(r.rating)::NUMERIC, 2) AS avg_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [req.user.id]
    );

    if (storeResult.rowCount === 0) {
      return res.json({ store: null, raters: [] });
    }

    const store = storeResult.rows[0];

    const ratersResult = await pool.query(
      `SELECT u.name, u.email, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({ store, raters: ratersResult.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
