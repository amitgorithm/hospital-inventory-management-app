const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

router.get('/summary', auth, async (req, res) => {
  try {
    const assets = await pool.query('SELECT COUNT(*), SUM(purchase_cost) as value FROM assets');
    const byStatus = await pool.query('SELECT status, COUNT(*) FROM assets GROUP BY status');
    const maintenance = await pool.query('SELECT status, COUNT(*), SUM(cost) as cost FROM maintenance_records GROUP BY status');
    const deptAssets = await pool.query(`SELECT d.name, d.code, COUNT(a.id) as count, SUM(a.purchase_cost) as value FROM departments d LEFT JOIN assets a ON a.department_id = d.id GROUP BY d.id, d.name, d.code ORDER BY count DESC`);
    const warrantyAlert = await pool.query(`SELECT name, asset_tag, warranty_expiry FROM assets WHERE warranty_expiry < NOW() + INTERVAL '90 days' ORDER BY warranty_expiry`);
    res.json({ assets: assets.rows[0], byStatus: byStatus.rows, maintenance: maintenance.rows, deptAssets: deptAssets.rows, warrantyAlert: warrantyAlert.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
