import { useEffect, useState } from 'react';
import { Printer, Package, IndianRupee, Wrench, AlertTriangle } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../utils/api';
import StatCard from '../components/ui/StatCard';
import Table from '../components/ui/Table';
import DepartmentDistributionChart from '../components/charts/DepartmentDistributionChart';
import { formatCurrency, formatDate, daysUntil } from '../utils/format';

ChartJS.register(ArcElement, Tooltip, Legend);

const statusColors = { available: '#22c55e', in_use: '#3b82f6', maintenance: '#f59e0b', retired: '#94a3b8' };
const maintColors = { completed: '#22c55e', pending: '#f59e0b', in_progress: '#3b82f6' };

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/reports/summary');
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load report');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="card text-center text-slate-400 text-sm py-12">Loading report...</div>;
  if (error) return <div className="card text-center text-red-600">{error}</div>;

  const totalAssets = parseInt(summary?.assets?.count || 0);
  const totalValue = parseFloat(summary?.assets?.value || 0);
  const completedMaint = parseInt(summary?.maintenance?.find((m) => m.status === 'completed')?.count || 0);
  const maintCost = (summary?.maintenance || []).reduce((s, m) => s + parseFloat(m.cost || 0), 0);

  const deptChartData = (summary?.deptAssets || []).map((d) => ({ name: d.name, count: d.count }));

  const statusDoughnut = {
    labels: (summary?.byStatus || []).map((s) => s.status.replace(/_/g, ' ')),
    datasets: [{
      data: (summary?.byStatus || []).map((s) => parseInt(s.count)),
      backgroundColor: (summary?.byStatus || []).map((s) => statusColors[s.status] || '#94a3b8'),
      borderWidth: 0,
    }],
  };

  const maintDoughnut = {
    labels: (summary?.maintenance || []).map((m) => m.status.replace(/_/g, ' ')),
    datasets: [{
      data: (summary?.maintenance || []).map((m) => parseInt(m.count)),
      backgroundColor: (summary?.maintenance || []).map((m) => maintColors[m.status] || '#94a3b8'),
      borderWidth: 0,
    }],
  };

  const doughnutOpts = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 14, font: { size: 12 } } } },
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <p className="text-sm text-slate-500">Analytics overview and printable summary</p>
        <button className="btn-secondary" onClick={() => window.print()}><Printer className="w-4 h-4" /> Print Report</button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Assets" value={totalAssets} icon={Package} color="blue" />
        <StatCard title="Total Asset Value" value={formatCurrency(totalValue)} icon={IndianRupee} color="green" />
        <StatCard title="Completed Maintenance" value={completedMaint} icon={Wrench} color="purple" />
        <StatCard title="Maintenance Spend" value={formatCurrency(maintCost)} icon={IndianRupee} color="amber" />
      </div>

      {/* Department bar chart */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Asset Distribution by Department</h3>
        <div className="h-72">
          <DepartmentDistributionChart data={deptChartData} />
        </div>
      </div>

      {/* Two doughnuts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Asset Status Breakdown</h3>
          <div className="h-64 flex items-center justify-center"><Doughnut data={statusDoughnut} options={doughnutOpts} /></div>
        </div>
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Maintenance Breakdown</h3>
          <div className="h-64 flex items-center justify-center"><Doughnut data={maintDoughnut} options={doughnutOpts} /></div>
        </div>
      </div>

      {/* Warranty alerts table */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="text-sm font-semibold text-slate-800">Warranty Alerts</h3>
        </div>
        <Table
          columns={['Asset', 'Asset Tag', 'Warranty Expiry', 'Status']}
          empty={(summary?.warrantyAlert || []).length === 0}
          emptyMessage="No warranty alerts"
        >
          {(summary?.warrantyAlert || []).map((a) => {
            const days = daysUntil(a.warranty_expiry);
            const expired = days !== null && days < 0;
            return (
              <tr key={a.asset_tag} className="hover:bg-slate-50">
                <td className="table-td font-medium text-slate-700">{a.name}</td>
                <td className="table-td">{a.asset_tag}</td>
                <td className={`table-td ${expired ? 'text-red-600 font-medium' : 'text-amber-600 font-medium'}`}>{formatDate(a.warranty_expiry)}</td>
                <td className="table-td">
                  <span className={`text-xs font-medium ${expired ? 'text-red-600' : 'text-amber-600'}`}>
                    {expired ? 'Expired' : `Expires in ${days} days`}
                  </span>
                </td>
              </tr>
            );
          })}
        </Table>
      </div>

      {/* Department-wise value table */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Department-wise Asset Value</h3>
        <Table
          columns={['Department', 'Asset Count', 'Total Value']}
          empty={(summary?.deptAssets || []).length === 0}
          emptyMessage="No department data"
        >
          {(summary?.deptAssets || []).map((d) => (
            <tr key={d.name} className="hover:bg-slate-50">
              <td className="table-td font-medium text-slate-700">{d.name}</td>
              <td className="table-td">{d.count}</td>
              <td className="table-td">{formatCurrency(d.value)}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
