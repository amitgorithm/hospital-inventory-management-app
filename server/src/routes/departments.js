const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT d.*, COUNT(a.id) as asset_count FROM departments d LEFT JOIN assets a ON a.department_id = d.id GROUP BY d.id ORDER BY d.name`);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', auth, async (req, res) => {
  const { name, code, floor, head_name, contact } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO departments (name, code, floor, head_name, contact) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name, code, floor, head_name, contact]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { name, code, floor, head_name, contact } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE departments SET name=$1, code=$2, floor=$3, head_name=$4, contact=$5 WHERE id=$6 RETURNING *`,
      [name, code, floor, head_name, contact, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('UPDATE assets SET department_id = NULL WHERE department_id = $1', [req.params.id]);
    await pool.query('DELETE FROM departments WHERE id = $1', [req.params.id]);
    res.json({ message: 'Department deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
