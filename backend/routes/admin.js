const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.use(verifyToken, isAdmin);

// DASHBOARD STATS
router.get('/dashboard', async (req, res) => {
  try {
    const users = await pool.query("SELECT COUNT(*) FROM users WHERE role != 'admin'");
    const stores = await pool.query('SELECT COUNT(*) FROM stores');
    const ratings = await pool.query('SELECT COUNT(*) FROM ratings');
    res.json({
      totalUsers: parseInt(users.rows[0].count),
      totalStores: parseInt(stores.rows[0].count),
      totalRatings: parseInt(ratings.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ADD USER (admin or normal)
router.post('/users', async (req, res) => {
  const { name, email, password, address, role } = req.body;

  if (!name || name.length < 20 || name.length > 60)
    return res.status(400).json({ message: 'Name must be 20-60 characters' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ message: 'Invalid email' });
  if (password.length < 8 || password.length > 16 || !/[A-Z]/.test(password) || !/[!@#$%^&*(),.?":{}|<>]/.test(password))
    return res.status(400).json({ message: 'Invalid password format' });
  if (address && address.length > 400)
    return res.status(400).json({ message: 'Address max 400 characters' });

  try {
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.rows.length > 0) return res.status(400).json({ message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role',
      [name, email, hashed, address, role || 'user']
    );
    res.status(201).json({ message: 'User created', user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// LIST ALL USERS with filters + sorting
router.get('/users', async (req, res) => {
  const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
  const allowed = ['name', 'email', 'address', 'role'];
  const sortCol = allowed.includes(sortBy) ? sortBy : 'name';
  const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let values = [];
  let idx = 1;

  if (name) { conditions.push(`name ILIKE $${idx++}`); values.push(`%${name}%`); }
  if (email) { conditions.push(`email ILIKE $${idx++}`); values.push(`%${email}%`); }
  if (address) { conditions.push(`address ILIKE $${idx++}`); values.push(`%${address}%`); }
  if (role) { conditions.push(`role = $${idx++}`); values.push(role); }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
        CASE WHEN u.role = 'store_owner' THEN (
          SELECT ROUND(AVG(r.rating)::numeric, 2) FROM stores s
          LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id = u.id
        ) END as store_rating
       FROM users u ${where} ORDER BY ${sortCol} ${sortOrder}`,
      values
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ADD STORE
router.post('/stores', async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  if (!name || name.length < 20 || name.length > 60)
    return res.status(400).json({ message: 'Store name must be 20-60 characters' });
  if (address && address.length > 400)
    return res.status(400).json({ message: 'Address max 400 characters' });

  try {
    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, email, address, owner_id || null]
    );
    res.status(201).json({ message: 'Store created', store: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// LIST ALL STORES with filters + sorting
router.get('/stores', async (req, res) => {
  const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;
  const allowed = ['name', 'email', 'address'];
  const sortCol = allowed.includes(sortBy) ? `s.${sortBy}` : 's.name';
  const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let values = [];
  let idx = 1;

  if (name) { conditions.push(`s.name ILIKE $${idx++}`); values.push(`%${name}%`); }
  if (email) { conditions.push(`s.email ILIKE $${idx++}`); values.push(`%${email}%`); }
  if (address) { conditions.push(`s.address ILIKE $${idx++}`); values.push(`%${address}%`); }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  try {
    const result = await pool.query(
      `SELECT s.*, ROUND(AVG(r.rating)::numeric, 2) as avg_rating
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       ${where} GROUP BY s.id ORDER BY ${sortCol} ${sortOrder}`,
      values
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;