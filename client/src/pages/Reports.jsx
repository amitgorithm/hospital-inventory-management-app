import { useEffect, useState } from 'react';
import { Printer, Download, Package, IndianRupee, Wrench, AlertTriangle } from 'lucide-react';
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

  // Export the current report as a two-section CSV using only native browser APIs.
  const exportCSV = () => {
    if (!summary) {
      console.warn('Report data not loaded yet — CSV export skipped.');
      return;
    }

    // Wrap every field in double quotes (escaping any embedded quotes) so values
    // containing commas open cleanly in Excel.
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const lines = [];

    // Section 1 — Department Asset Summary
    lines.push(['Department', 'Code', 'Asset Count', 'Total Value (INR)'].map(cell).join(','));
    (summary.deptAssets || []).forEach((d) => {
      // Plain number: no ₹ symbol, no thousands separators.
      lines.push([d.name, d.code, d.count, Number(d.value || 0)].map(cell).join(','));
    });

    // Blank line separating the two sections
    lines.push('');

    // Section 2 — Warranty Alerts
    lines.push(['Asset Name', 'Asset Tag', 'Warranty Expiry', 'Status'].map(cell).join(','));
    (summary.warrantyAlert || []).forEach((a) => {
      const expiryDate = a.warranty_expiry ? new Date(a.warranty_expiry) : null;
      const expiryStr = expiryDate ? `${expiryDate.getFullYear()}-${pad(expiryDate.getMonth() + 1)}-${pad(expiryDate.getDate())}` : '';
      const status = expiryDate && expiryDate < startOfToday ? 'Expired' : 'Expiring Soon';
      lines.push([a.name, a.asset_tag, expiryStr, status].map(cell).join(','));
    });

    const csv = lines.join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medtrack-report-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 print:hidden">
        <p className="text-sm text-slate-500">Analytics overview and printable summary</p>
        <div className="flex items-center gap-2">
          <button className="btn-secondary flex-1 sm:flex-none justify-center" onClick={exportCSV}><Download className="w-4 h-4" /> Export CSV</button>
          <button className="btn-secondary flex-1 sm:flex-none justify-center" onClick={() => window.print()}><Printer className="w-4 h-4" /> Print Report</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Assets" value={totalAssets} icon={Package} color="blue" />
        <StatCard title="Total Asset Value" value={formatCurrency(totalValue)} icon={IndianRupee} color="green" />
        <StatCard title="Completed Maintenance" value={completedMaint} icon={Wrench} color="teal" />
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
                    {expired ? 'Expired' : 'Expiring Soon'}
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
