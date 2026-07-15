const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const assetQuery = `
  SELECT a.*, d.name as department_name, d.code as department_code
  FROM assets a
  LEFT JOIN departments d ON a.department_id = d.id
`;

router.get('/', auth, async (req, res) => {
  try {
    const { status, category, department_id, search } = req.query;
    let query = assetQuery;
    const params = [];
    const conditions = [];
    if (status) { params.push(status); conditions.push(`a.status = $${params.length}`); }
    if (category) { params.push(category); conditions.push(`a.category = $${params.length}`); }
    if (department_id) { params.push(department_id); conditions.push(`a.department_id = $${params.length}`); }
    if (search) { params.push(`%${search}%`); conditions.push(`(a.name ILIKE $${params.length} OR a.asset_tag ILIKE $${params.length} OR a.manufacturer ILIKE $${params.length})`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY a.created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM assets');
    const byStatus = await pool.query('SELECT status, COUNT(*) as count FROM assets GROUP BY status');
    const byCategory = await pool.query('SELECT category, COUNT(*) as count FROM assets GROUP BY category ORDER BY count DESC');
    const byDept = await pool.query(`SELECT d.name, d.code, COUNT(a.id) as count FROM departments d LEFT JOIN assets a ON a.department_id = d.id GROUP BY d.id, d.name, d.code ORDER BY count DESC`);
    const warrantyExpiring = await pool.query(`SELECT COUNT(*) FROM assets WHERE warranty_expiry BETWEEN NOW() AND NOW() + INTERVAL '90 days'`);
    const totalValue = await pool.query('SELECT SUM(purchase_cost) as total FROM assets');
    res.json({
      total: parseInt(total.rows[0].count),
      byStatus: byStatus.rows,
      byCategory: byCategory.rows,
      byDepartment: byDept.rows,
      warrantyExpiring: parseInt(warrantyExpiring.rows[0].count),
      totalValue: parseFloat(totalValue.rows[0].total) || 0
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(assetQuery + ' WHERE a.id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Asset not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', auth, async (req, res) => {
  const { asset_tag, name, category, manufacturer, model, serial_number, purchase_date, purchase_cost, warranty_expiry, status, condition, location, department_id, notes } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO assets (asset_tag, name, category, manufacturer, model, serial_number, purchase_date, purchase_cost, warranty_expiry, status, condition, location, department_id, notes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [asset_tag, name, category, manufacturer, model, serial_number, purchase_date || null, purchase_cost || null, warranty_expiry || null, status || 'available', condition || 'good', location, department_id || null, notes]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { asset_tag, name, category, manufacturer, model, serial_number, purchase_date, purchase_cost, warranty_expiry, status, condition, location, department_id, notes } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE assets SET asset_tag=$1, name=$2, category=$3, manufacturer=$4, model=$5, serial_number=$6, purchase_date=$7, purchase_cost=$8, warranty_expiry=$9, status=$10, condition=$11, location=$12, department_id=$13, notes=$14, updated_at=NOW() WHERE id=$15 RETURNING *`,
      [asset_tag, name, category, manufacturer, model, serial_number, purchase_date || null, purchase_cost || null, warranty_expiry || null, status, condition, location, department_id || null, notes, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Asset not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM maintenance_records WHERE asset_id = $1', [req.params.id]);
    await pool.query('DELETE FROM asset_allocations WHERE asset_id = $1', [req.params.id]);
    await pool.query('DELETE FROM assets WHERE id = $1', [req.params.id]);
    res.json({ message: 'Asset deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
