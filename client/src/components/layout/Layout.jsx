import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

const titles = {
  '/': 'Dashboard',
  '/assets': 'Asset Management',
  '/departments': 'Departments',
  '/maintenance': 'Maintenance Records',
  '/allocations': 'Asset Allocations',
  '/reports': 'Analytics & Reports',
};

export default function Layout({ children }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title={titles[pathname] || 'MedTrack'} />
        <main className="pt-16 min-h-screen">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
