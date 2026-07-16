import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Building2, MapPin, User, Phone, Package } from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { toast } from '../components/ui/Toast';

const emptyForm = { name: '', code: '', floor: '', head_name: '', contact: '' };

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (d) => {
    setEditing(d);
    setForm({ name: d.name || '', code: d.code || '', floor: d.floor || '', head_name: d.head_name || '', contact: d.contact || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/departments/${editing.id}`, form);
        toast.success('Department updated successfully');
      } else {
        await api.post('/departments', form);
        toast.success('Department created successfully');
      }
      setModalOpen(false);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/departments/${deleteTarget.id}`);
      toast.success('Department deleted successfully');
      setDeleteTarget(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete department');
    }
  };

  const field = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{departments.length} departments</p>
        <button className="btn-primary" onClick={openAdd}><Plus className="w-4 h-4" /> Add Department</button>
      </div>

      {loading ? (
        <div className="card text-center text-slate-400 text-sm py-12">Loading departments...</div>
      ) : departments.length === 0 ? (
        <div className="card text-center text-slate-400 text-sm py-12">No departments found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((d) => (
            <div key={d.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">{d.name}</h3>
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{d.code}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteTarget(d)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {d.floor || '—'}</div>
                <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" /> {d.head_name || '—'}</div>
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /> {d.contact || '—'}</div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-slate-400" />
                <span className="font-medium text-slate-700">{d.asset_count}</span>
                <span className="text-slate-400">assets</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Name *</label>
            <input className="input" required value={form.name} onChange={(e) => field('name', e.target.value)} />
          </div>
          <div>
            <label className="label">Code *</label>
            <input className="input" required value={form.code} onChange={(e) => field('code', e.target.value)} />
          </div>
          <div>
            <label className="label">Floor</label>
            <input className="input" value={form.floor} onChange={(e) => field('floor', e.target.value)} />
          </div>
          <div>
            <label className="label">Head Name</label>
            <input className="input" value={form.head_name} onChange={(e) => field('head_name', e.target.value)} />
          </div>
          <div>
            <label className="label">Contact</label>
            <input className="input" value={form.contact} onChange={(e) => field('contact', e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Department"
        message={`Delete "${deleteTarget?.name}"? Assets in this department will become unassigned.`}
      />
    </div>
  );
}
