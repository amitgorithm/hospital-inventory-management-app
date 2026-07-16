import { useEffect, useState } from 'react';
import {
  Package, Activity, CheckCircle, Wrench, IndianRupee, AlertTriangle
} from 'lucide-react';
import api from '../utils/api';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import EquipmentStatusChart from '../components/charts/EquipmentStatusChart';
import DepartmentDistributionChart from '../components/charts/DepartmentDistributionChart';
import MaintenanceTrendChart from '../components/charts/MaintenanceTrendChart';
import { formatCurrency, formatDate, daysUntil } from '../utils/format';

const countByStatus = (byStatus, status) =>
  parseInt(byStatus?.find((s) => s.status === status)?.count || 0);

function SkeletonCard() {
  return <div className="bg-white rounded-xl shadow-sm border border-slate-100 animate-pulse h-20 sm:h-28" />;
}

export default function Dashboard() {
  const [assetStats, setAssetStats] = useState(null);
  const [maintStats, setMaintStats] = useState(null);
  const [summary, setSummary] = useState(null);
  const [recentMaint, setRecentMaint] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [a, m, s, recent] = await Promise.all([
          api.get('/assets/stats'),
          api.get('/maintenance/stats'),
          api.get('/reports/summary'),
          api.get('/maintenance'),
        ]);
        setAssetStats(a.data);
        setMaintStats(m.data);
        setSummary(s.data);
        setRecentMaint(recent.data.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="card lg:col-span-2 h-80 animate-pulse" />
          <div className="card lg:col-span-3 h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="card text-center text-red-600">{error}</div>;
  }

  const total = assetStats?.total || 0;
  const inUse = countByStatus(assetStats?.byStatus, 'in_use');
  const available = countByStatus(assetStats?.byStatus, 'available');
  const underMaint = countByStatus(assetStats?.byStatus, 'maintenance');
  const warrantyAlerts = (summary?.warrantyAlert || []);

  return (
    <div className="space-y-6">
      {/* Stat cards — each links to the relevant section */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <StatCard title="Total Assets" value={total} icon={Package} color="blue" to="/assets" />
        <StatCard title="In Use" value={inUse} icon={Activity} color="teal" to="/allocations" />
        <StatCard title="Available" value={available} icon={CheckCircle} color="green" to="/assets" />
        <StatCard title="Under Maintenance" value={underMaint} icon={Wrench} color="amber" to="/maintenance" />
        <StatCard title="Total Value" value={formatCurrency(assetStats?.totalValue)} icon={IndianRupee} color="green" to="/reports" />
        <StatCard title="Warranty Alerts" value={warrantyAlerts.length} icon={AlertTriangle} color="red" to="/reports" />
      </div>

      {/* 1. Maintenance Trend */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Maintenance Trend</h3>
        <div className="h-64">
          <MaintenanceTrendChart />
        </div>
      </div>

      {/* 2. Assets by Department  +  3. Equipment Status */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="card lg:col-span-3">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Assets by Department</h3>
          <div className="h-64">
            <DepartmentDistributionChart data={assetStats?.byDepartment} />
          </div>
        </div>
        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Equipment Status</h3>
          <div className="h-64 flex items-center justify-center">
            <EquipmentStatusChart data={assetStats?.byStatus} />
          </div>
        </div>
      </div>

      {/* Recent maintenance */}
      <div className="grid grid-cols-1 gap-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Recent Maintenance</h3>
          {recentMaint.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No maintenance records</p>
          ) : (
            <div className="space-y-3">
              {recentMaint.map((m) => (
                <div key={m.id} className="flex items-center justify-between border-b border-slate-50 pb-3 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{m.asset_name || 'Unknown Asset'}</p>
                    <p className="text-xs text-slate-400 truncate">{m.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge value={m.maintenance_type} />
                    <Badge value={m.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Warranty alerts */}
      {warrantyAlerts.length > 0 && (
        <div className="card border-amber-200 bg-amber-50/40">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-800">Warranty Alerts ({warrantyAlerts.length})</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {warrantyAlerts.slice(0, 6).map((a) => {
              const days = daysUntil(a.warranty_expiry);
              const expired = days !== null && days < 0;
              return (
                <div key={a.asset_tag} className="bg-white rounded-lg p-3 border border-slate-100 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{a.name}</p>
                    <p className="text-xs text-slate-400">{a.asset_tag}</p>
                  </div>
                  <span className={`text-xs font-medium ${expired ? 'text-red-600' : 'text-amber-600'}`}>
                    {expired ? 'Expired' : `${days}d`}
                    <span className="block text-slate-400">{formatDate(a.warranty_expiry)}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
