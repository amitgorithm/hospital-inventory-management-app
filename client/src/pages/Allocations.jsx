import { useEffect, useState, useCallback } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import api from '../utils/api';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import { toast } from '../components/ui/Toast';
import { formatDate } from '../utils/format';

const todayStr = () => new Date().toISOString().slice(0, 10);

const emptyForm = { asset_id: '', department_id: '', allocated_by: '', allocation_date: todayStr(), purpose: '' };

export default function Allocations() {
  const [allocations, setAllocations] = useState([]);
  const [assets, setAssets] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchAllocations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/allocations');
      setAllocations(data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load allocations');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRefs = useCallback(async () => {
    try {
      const [a, d] = await Promise.all([api.get('/assets'), api.get('/departments')]);
      setAssets(a.data);
      setDepartments(d.data);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { fetchAllocations(); fetchRefs(); }, [fetchAllocations, fetchRefs]);

  const availableAssets = assets.filter((a) => a.status === 'available');

  const openAdd = () => { setForm(emptyForm); setModalOpen(true); };

  const field = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/allocations', form);
      toast.success('Asset allocated successfully');
      setModalOpen(false);
      fetchAllocations();
      fetchRefs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to allocate asset');
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (al) => {
    try {
      await api.put(`/allocations/${al.id}/return`, { return_date: todayStr() });
      toast.success('Asset returned successfully');
      fetchAllocations();
      fetchRefs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to return asset');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{allocations.length} allocations</p>
        <button className="btn-primary" onClick={openAdd}><Plus className="w-4 h-4" /> Allocate Asset</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading allocations...</div>
        ) : (
          <Table
            columns={['Asset', 'Department', 'Allocated By', 'Allocation Date', 'Return Date', 'Purpose', 'Status', 'Actions']}
            empty={allocations.length === 0}
            emptyMessage="No allocations found"
          >
            {allocations.map((al) => (
              <tr key={al.id} className="hover:bg-slate-50">
                <td className="table-td">
                  <div className="font-medium text-slate-700">{al.asset_name || 'Unknown'}</div>
                  <div className="text-xs text-slate-400">{al.asset_tag}</div>
                </td>
                <td className="table-td">{al.department_name || '—'}</td>
                <td className="table-td">{al.allocated_by || '—'}</td>
                <td className="table-td">{formatDate(al.allocation_date)}</td>
                <td className="table-td">{formatDate(al.return_date)}</td>
                <td className="table-td max-w-xs truncate" title={al.purpose}>{al.purpose || '—'}</td>
                <td className="table-td"><Badge value={al.status} /></td>
                <td className="table-td">
                  {al.status === 'active' ? (
                    <button onClick={() => handleReturn(al)} className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
                      <RotateCcw className="w-3.5 h-3.5" /> Return
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Allocate Asset">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Asset (available only) *</label>
            <select className="input" required value={form.asset_id} onChange={(e) => field('asset_id', e.target.value)}>
              <option value="">Select asset...</option>
              {availableAssets.map((a) => <option key={a.id} value={a.id}>{a.asset_tag} — {a.name}</option>)}
            </select>
            {availableAssets.length === 0 && <p className="text-xs text-amber-600 mt-1">No available assets to allocate.</p>}
          </div>
          <div>
            <label className="label">Department *</label>
            <select className="input" required value={form.department_id} onChange={(e) => field('department_id', e.target.value)}>
              <option value="">Select department...</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Allocated By</label>
            <input className="input" value={form.allocated_by} onChange={(e) => field('allocated_by', e.target.value)} />
          </div>
          <div>
            <label className="label">Allocation Date *</label>
            <input type="date" className="input" required value={form.allocation_date} onChange={(e) => field('allocation_date', e.target.value)} />
          </div>
          <div>
            <label className="label">Purpose</label>
            <textarea className="input" rows={2} value={form.purpose} onChange={(e) => field('purpose', e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Allocating...' : 'Allocate'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
