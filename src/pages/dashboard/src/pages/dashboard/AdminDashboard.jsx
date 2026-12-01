import DashboardLayout from '../../components/common/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';

export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <DashboardLayout
      title="Admin Dashboard"
      navItems={[
        { label: '👥 Users' },
        { label: '🏫 Departments' },
        { label: '📊 Reports' },
        { label: '🔧 System Settings' },
        { label: '📜 Audit Logs' },
      ]}
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-1">
        Admin Panel — {user?.name}
      </h2>
      <p className="text-gray-500 mb-6">Full system control.</p>
      <div className="grid md:grid-cols-4 gap-4">
        {[
          { title: 'Total Users', value: '1,204' },
          { title: 'Teachers', value: '86' },
          { title: 'Students', value: '1,100' },
          { title: 'Active Sessions', value: '342' },
        ].map((s) => (
          <div key={s.title} className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500">{s.title}</p>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}