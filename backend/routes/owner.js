const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken, isOwner } = require('../middleware/auth');

router.use(verifyToken, isOwner);

// OWNER DASHBOARD - users who rated + avg rating
router.get('/dashboard', async (req, res) => {
  try {
    const store = await pool.query('SELECT * FROM stores WHERE owner_id = $1', [req.user.id]);
    if (store.rows.length === 0)
      return res.status(404).json({ message: 'No store found for this owner' });

    const storeId = store.rows[0].id;

    const avgResult = await pool.query(
      'SELECT ROUND(AVG(rating)::numeric, 2) as avg_rating FROM ratings WHERE store_id = $1',
      [storeId]
    );

    const raters = await pool.query(
      `SELECT u.name, u.email, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    res.json({
      store: store.rows[0],
      avgRating: avgResult.rows[0].avg_rating,
      raters: raters.rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;