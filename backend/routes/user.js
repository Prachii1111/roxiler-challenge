const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);

// GET ALL STORES with user's own rating
router.get('/stores', async (req, res) => {
  const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
  const allowed = ['name', 'address'];
  const sortCol = allowed.includes(sortBy) ? `s.${sortBy}` : 's.name';
  const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let values = [req.user.id];
  let idx = 2;

  if (name) { conditions.push(`s.name ILIKE $${idx++}`); values.push(`%${name}%`); }
  if (address) { conditions.push(`s.address ILIKE $${idx++}`); values.push(`%${address}%`); }

  const where = conditions.length ? 'AND ' + conditions.join(' AND ') : '';
  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.address, s.email,
        ROUND(AVG(r.rating)::numeric, 2) as overall_rating,
        MAX(CASE WHEN r.user_id = $1 THEN r.rating END) as my_rating,
        MAX(CASE WHEN r.user_id = $1 THEN r.id END) as my_rating_id
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE 1=1 ${where}
       GROUP BY s.id
       ORDER BY ${sortCol} ${sortOrder}`,
      values
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// SUBMIT RATING
router.post('/ratings', async (req, res) => {
  const { store_id, rating } = req.body;
  if (!rating || rating < 1 || rating > 5)
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });

  try {
    const exists = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [req.user.id, store_id]
    );
    if (exists.rows.length > 0)
      return res.status(400).json({ message: 'Already rated. Use update instead.' });

    const result = await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,$3) RETURNING *',
      [req.user.id, store_id, rating]
    );
    res.status(201).json({ message: 'Rating submitted', rating: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// UPDATE RATING
router.put('/ratings/:id', async (req, res) => {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5)
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });

  try {
    const check = await pool.query(
      'SELECT id FROM ratings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (check.rows.length === 0)
      return res.status(403).json({ message: 'Not allowed' });

    const result = await pool.query(
      'UPDATE ratings SET rating = $1 WHERE id = $2 RETURNING *',
      [rating, req.params.id]
    );
    res.json({ message: 'Rating updated', rating: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;