import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function DepartmentDistributionChart({ data }) {
  const deptData = (data || []).slice(0, 8);
  return (
    <Bar
      data={{
        labels: deptData.map(d => d.name),
        datasets: [{
          label: 'Assets',
          data: deptData.map(d => parseInt(d.count)),
          backgroundColor: '#3b82f6',
          borderRadius: 6,
        }],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: { grid: { color: '#f1f5f9' }, beginAtZero: true, ticks: { precision: 0 } }
        }
      }}
    />
  );
}
