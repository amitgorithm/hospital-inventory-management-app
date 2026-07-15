const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { status, asset_id } = req.query;
    let query = `SELECT m.*, a.name as asset_name, a.asset_tag FROM maintenance_records m LEFT JOIN assets a ON m.asset_id = a.id`;
    const params = [];
    const conds = [];
    if (status) { params.push(status); conds.push(`m.status = $${params.length}`); }
    if (asset_id) { params.push(asset_id); conds.push(`m.asset_id = $${params.length}`); }
    if (conds.length) query += ' WHERE ' + conds.join(' AND ');
    query += ' ORDER BY m.created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const byStatus = await pool.query('SELECT status, COUNT(*) as count FROM maintenance_records GROUP BY status');
    const byType = await pool.query('SELECT maintenance_type, COUNT(*) as count FROM maintenance_records GROUP BY maintenance_type');
    const totalCost = await pool.query('SELECT SUM(cost) as total FROM maintenance_records WHERE status = $1', ['completed']);
    const upcoming = await pool.query(`SELECT COUNT(*) FROM maintenance_records WHERE scheduled_date BETWEEN NOW() AND NOW() + INTERVAL '30 days' AND status = 'pending'`);
    res.json({ byStatus: byStatus.rows, byType: byType.rows, totalCost: parseFloat(totalCost.rows[0].total) || 0, upcoming: parseInt(upcoming.rows[0].count) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', auth, async (req, res) => {
  const { asset_id, maintenance_type, description, performed_by, vendor, cost, scheduled_date, completed_date, next_maintenance_date, status, notes } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO maintenance_records (asset_id, maintenance_type, description, performed_by, vendor, cost, scheduled_date, completed_date, next_maintenance_date, status, notes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [asset_id, maintenance_type, description, performed_by, vendor, cost || null, scheduled_date || null, completed_date || null, next_maintenance_date || null, status || 'pending', notes]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { asset_id, maintenance_type, description, performed_by, vendor, cost, scheduled_date, completed_date, next_maintenance_date, status, notes } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE maintenance_records SET asset_id=$1, maintenance_type=$2, description=$3, performed_by=$4, vendor=$5, cost=$6, scheduled_date=$7, completed_date=$8, next_maintenance_date=$9, status=$10, notes=$11 WHERE id=$12 RETURNING *`,
      [asset_id, maintenance_type, description, performed_by, vendor, cost || null, scheduled_date || null, completed_date || null, next_maintenance_date || null, status, notes, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM maintenance_records WHERE id = $1', [req.params.id]);
    res.json({ message: 'Record deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
