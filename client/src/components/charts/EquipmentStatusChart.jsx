import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend);

export default function EquipmentStatusChart({ data }) {
  const statusData = data || [];
  const labels = statusData.map(d => d.status.replace(/_/g, ' '));
  const values = statusData.map(d => parseInt(d.count));
  const colors = { available: '#22c55e', in_use: '#3b82f6', maintenance: '#f59e0b', retired: '#94a3b8' };

  return (
    <Doughnut
      data={{
        labels,
        datasets: [{
          data: values,
          backgroundColor: statusData.map(d => colors[d.status] || '#94a3b8'),
          borderWidth: 0,
          hoverOffset: 4,
        }],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, padding: 16, font: { size: 12 } } }
        }
      }}
    />
  );
}
