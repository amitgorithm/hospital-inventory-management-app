const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT al.*, a.name as asset_name, a.asset_tag, d.name as department_name
      FROM asset_allocations al
      LEFT JOIN assets a ON al.asset_id = a.id
      LEFT JOIN departments d ON al.department_id = d.id
      ORDER BY al.created_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', auth, async (req, res) => {
  const { asset_id, department_id, allocated_by, allocation_date, purpose } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO asset_allocations (asset_id, department_id, allocated_by, allocation_date, purpose, status) VALUES ($1,$2,$3,$4,$5,'active') RETURNING *`,
      [asset_id, department_id, allocated_by, allocation_date, purpose]
    );
    await pool.query('UPDATE assets SET department_id = $1, status = $2 WHERE id = $3', [department_id, 'in_use', asset_id]);
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id/return', auth, async (req, res) => {
  const { return_date } = req.body;
  try {
    const { rows } = await pool.query(`UPDATE asset_allocations SET status='returned', return_date=$1 WHERE id=$2 RETURNING *`, [return_date, req.params.id]);
    if (rows.length) await pool.query('UPDATE assets SET department_id=NULL, status=$1 WHERE id=$2', ['available', rows[0].asset_id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
