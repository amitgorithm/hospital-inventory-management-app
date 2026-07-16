import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, QrCode } from 'lucide-react';
import api from '../utils/api';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import QRCodeModal from '../components/QRCodeModal';
import { toast } from '../components/ui/Toast';
import { formatCurrency, formatDate, daysUntil } from '../utils/format';

const CATEGORIES = [
  'Diagnostic', 'Life Support', 'Imaging', 'Monitoring', 'Emergency', 'Surgical',
  'Laboratory', 'Anesthesia', 'Mobility', 'Furniture', 'Respiratory',
  'Drug Delivery', 'Renal', 'Sterilization', 'Other',
];
const STATUSES = ['available', 'in_use', 'maintenance', 'retired'];
const CONDITIONS = ['excellent', 'good', 'fair', 'poor'];

const emptyForm = {
  asset_tag: '', name: '', category: 'Diagnostic', manufacturer: '', model: '',
  serial_number: '', purchase_date: '', purchase_cost: '', warranty_expiry: '',
  status: 'available', condition: 'good', location: '', department_id: '', notes: '',
};

export default function Assets() {
  const [assets, setAssets] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [qrAsset, setQrAsset] = useState(null);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      const { data } = await api.get('/assets', { params });
      setAssets(data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    api.get('/departments').then(({ data }) => setDepartments(data)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchAssets, 300);
    return () => clearTimeout(t);
  }, [fetchAssets]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (a) => {
    setEditing(a);
    setForm({
      asset_tag: a.asset_tag || '', name: a.name || '', category: a.category || 'Diagnostic',
      manufacturer: a.manufacturer || '', model: a.model || '', serial_number: a.serial_number || '',
      purchase_date: a.purchase_date ? a.purchase_date.slice(0, 10) : '',
      purchase_cost: a.purchase_cost || '',
      warranty_expiry: a.warranty_expiry ? a.warranty_expiry.slice(0, 10) : '',
      status: a.status || 'available', condition: a.condition || 'good',
      location: a.location || '', department_id: a.department_id || '', notes: a.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, department_id: form.department_id || null };
      if (editing) {
        await api.put(`/assets/${editing.id}`, payload);
        toast.success('Asset updated successfully');
      } else {
        await api.post('/assets', payload);
        toast.success('Asset added successfully');
      }
      setModalOpen(false);
      fetchAssets();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save asset');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/assets/${deleteTarget.id}`);
      toast.success('Asset deleted successfully');
      setDeleteTarget(null);
      fetchAssets();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete asset');
    }
  };

  const warrantyCell = (date) => {
    const days = daysUntil(date);
    let cls = 'text-slate-600';
    if (days !== null && days < 0) cls = 'text-red-600 font-medium';
    else if (days !== null && days <= 90) cls = 'text-amber-600 font-medium';
    return <span className={cls}>{formatDate(date)}</span>;
  };

  const field = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="card flex flex-col md:flex-row gap-3 md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            className="input pl-9"
            placeholder="Search by name, tag, or manufacturer..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <select className="input md:w-44" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        <select className="input md:w-44" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn-primary justify-center" onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Asset
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading assets...</div>
        ) : (
          <Table
            columns={['Asset Tag', 'Name', 'Category', 'Status', 'Condition', 'Department', 'Cost', 'Warranty', 'Actions']}
            empty={assets.length === 0}
            emptyMessage="No assets found"
          >
            {assets.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="table-td font-medium text-slate-800">{a.asset_tag}</td>
                <td className="table-td">
                  <div className="font-medium text-slate-700">{a.name}</div>
                  <div className="text-xs text-slate-400">{a.manufacturer} {a.model}</div>
                </td>
                <td className="table-td">{a.category}</td>
                <td className="table-td"><Badge value={a.status} /></td>
                <td className="table-td"><Badge value={a.condition} /></td>
                <td className="table-td">{a.department_name || <span className="text-slate-400">Unassigned</span>}</td>
                <td className="table-td">{formatCurrency(a.purchase_cost)}</td>
                <td className="table-td">{warrantyCell(a.warranty_expiry)}</td>
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQrAsset(a)} className="p-1.5 rounded-lg hover:bg-green-50 text-green-600" title="View QR Code">
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(a)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>

      {/* Add/Edit modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Asset' : 'Add Asset'} size="lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Asset Tag *</label>
            <input className="input" required value={form.asset_tag} onChange={(e) => field('asset_tag', e.target.value)} />
          </div>
          <div>
            <label className="label">Name *</label>
            <input className="input" required value={form.name} onChange={(e) => field('name', e.target.value)} />
          </div>
          <div>
            <label className="label">Category *</label>
            <select className="input" value={form.category} onChange={(e) => field('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Manufacturer</label>
            <input className="input" value={form.manufacturer} onChange={(e) => field('manufacturer', e.target.value)} />
          </div>
          <div>
            <label className="label">Model</label>
            <input className="input" value={form.model} onChange={(e) => field('model', e.target.value)} />
          </div>
          <div>
            <label className="label">Serial Number</label>
            <input className="input" value={form.serial_number} onChange={(e) => field('serial_number', e.target.value)} />
          </div>
          <div>
            <label className="label">Purchase Date</label>
            <input type="date" className="input" value={form.purchase_date} onChange={(e) => field('purchase_date', e.target.value)} />
          </div>
          <div>
            <label className="label">Purchase Cost (₹)</label>
            <input type="number" className="input" value={form.purchase_cost} onChange={(e) => field('purchase_cost', e.target.value)} />
          </div>
          <div>
            <label className="label">Warranty Expiry</label>
            <input type="date" className="input" value={form.warranty_expiry} onChange={(e) => field('warranty_expiry', e.target.value)} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => field('status', e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Condition</label>
            <select className="input" value={form.condition} onChange={(e) => field('condition', e.target.value)}>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input" value={form.location} onChange={(e) => field('location', e.target.value)} />
          </div>
          <div>
            <label className="label">Department</label>
            <select className="input" value={form.department_id} onChange={(e) => field('department_id', e.target.value)}>
              <option value="">Unassigned</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => field('notes', e.target.value)} />
          </div>
          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Asset' : 'Create Asset'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Asset"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />

      {qrAsset && <QRCodeModal asset={qrAsset} onClose={() => setQrAsset(null)} />}
    </div>
  );
}
