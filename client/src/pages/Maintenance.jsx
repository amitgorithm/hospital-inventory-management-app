import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Wrench, Clock, Loader, CheckCircle, IndianRupee } from 'lucide-react';
import api from '../utils/api';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatCard from '../components/ui/StatCard';
import { toast } from '../components/ui/Toast';
import { formatCurrency, formatDate } from '../utils/format';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];
const TYPES = ['preventive', 'corrective'];
const STATUSES = ['pending', 'in_progress', 'completed'];

const emptyForm = {
  asset_id: '', maintenance_type: 'preventive', description: '', performed_by: '',
  vendor: '', cost: '', scheduled_date: '', completed_date: '', next_maintenance_date: '',
  status: 'pending', notes: '',
};

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function Maintenance() {
  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const [rec, st] = await Promise.all([
        api.get('/maintenance', { params }),
        api.get('/maintenance/stats'),
      ]);
      setRecords(rec.data);
      setStats(st.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load maintenance records');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    api.get('/assets').then(({ data }) => setAssets(data)).catch(() => {});
  }, []);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const countByStatus = (s) => parseInt(stats?.byStatus?.find((x) => x.status === s)?.count || 0);
  const totalCount = (stats?.byStatus || []).reduce((sum, x) => sum + parseInt(x.count), 0);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (m) => {
    setEditing(m);
    setForm({
      asset_id: m.asset_id || '', maintenance_type: m.maintenance_type || 'preventive',
      description: m.description || '', performed_by: m.performed_by || '', vendor: m.vendor || '',
      cost: m.cost || '', scheduled_date: m.scheduled_date ? m.scheduled_date.slice(0, 10) : '',
      completed_date: m.completed_date ? m.completed_date.slice(0, 10) : '',
      next_maintenance_date: m.next_maintenance_date ? m.next_maintenance_date.slice(0, 10) : '',
      status: m.status || 'pending', notes: m.notes || '',
    });
    setModalOpen(true);
  };

  const field = (k, v) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      // Auto-set completed_date when status becomes completed and it's empty
      if (k === 'status' && v === 'completed' && !next.completed_date) {
        next.completed_date = todayStr();
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, asset_id: form.asset_id || null };
      if (editing) {
        await api.put(`/maintenance/${editing.id}`, payload);
        toast.success('Maintenance record updated successfully');
      } else {
        await api.post('/maintenance', payload);
        toast.success('Maintenance record added successfully');
      }
      setModalOpen(false);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save record');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/maintenance/${deleteTarget.id}`);
      toast.success('Maintenance record deleted successfully');
      setDeleteTarget(null);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete record');
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total" value={totalCount} icon={Wrench} color="blue" />
        <StatCard title="Pending" value={countByStatus('pending')} icon={Clock} color="amber" />
        <StatCard title="In Progress" value={countByStatus('in_progress')} icon={Loader} color="teal" />
        <StatCard title="Completed" value={countByStatus('completed')} icon={CheckCircle} color="green" />
        <StatCard title="Total Cost" value={formatCurrency(stats?.totalCost)} icon={IndianRupee} color="green" />
      </div>

      {/* Filter tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex gap-1 bg-white rounded-lg border border-slate-100 p-1 overflow-x-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setStatusFilter(t.key)}
              className={`px-3 sm:px-4 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === t.key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button className="btn-primary justify-center" onClick={openAdd}><Plus className="w-4 h-4" /> Add Record</button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading records...</div>
        ) : (
          <Table
            columns={['Asset', 'Type', 'Description', 'Performed By', 'Vendor', 'Cost', 'Scheduled', 'Status', 'Actions']}
            empty={records.length === 0}
            emptyMessage="No maintenance records found"
          >
            {records.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50">
                <td className="table-td">
                  <div className="font-medium text-slate-700">{m.asset_name || 'Unknown'}</div>
                  <div className="text-xs text-slate-400">{m.asset_tag}</div>
                </td>
                <td className="table-td"><Badge value={m.maintenance_type} /></td>
                <td className="table-td max-w-xs truncate" title={m.description}>{m.description}</td>
                <td className="table-td">{m.performed_by || '—'}</td>
                <td className="table-td">{m.vendor || '—'}</td>
                <td className="table-td">{formatCurrency(m.cost)}</td>
                <td className="table-td">{formatDate(m.scheduled_date)}</td>
                <td className="table-td"><Badge value={m.status} /></td>
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteTarget(m)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>

      {/* Add/Edit modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Maintenance Record' : 'Add Maintenance Record'} size="lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Asset *</label>
            <select className="input" required value={form.asset_id} onChange={(e) => field('asset_id', e.target.value)}>
              <option value="">Select asset...</option>
              {assets.map((a) => <option key={a.id} value={a.id}>{a.asset_tag} — {a.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Type *</label>
            <select className="input" value={form.maintenance_type} onChange={(e) => field('maintenance_type', e.target.value)}>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => field('status', e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => field('description', e.target.value)} />
          </div>
          <div>
            <label className="label">Performed By</label>
            <input className="input" value={form.performed_by} onChange={(e) => field('performed_by', e.target.value)} />
          </div>
          <div>
            <label className="label">Vendor</label>
            <input className="input" value={form.vendor} onChange={(e) => field('vendor', e.target.value)} />
          </div>
          <div>
            <label className="label">Cost (₹)</label>
            <input type="number" className="input" value={form.cost} onChange={(e) => field('cost', e.target.value)} />
          </div>
          <div>
            <label className="label">Scheduled Date</label>
            <input type="date" className="input" value={form.scheduled_date} onChange={(e) => field('scheduled_date', e.target.value)} />
          </div>
          <div>
            <label className="label">Completed Date</label>
            <input type="date" className="input" value={form.completed_date} onChange={(e) => field('completed_date', e.target.value)} />
          </div>
          <div>
            <label className="label">Next Maintenance Date</label>
            <input type="date" className="input" value={form.next_maintenance_date} onChange={(e) => field('next_maintenance_date', e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => field('notes', e.target.value)} />
          </div>
          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Record"
        message="Are you sure you want to delete this maintenance record?"
      />
    </div>
  );
}
