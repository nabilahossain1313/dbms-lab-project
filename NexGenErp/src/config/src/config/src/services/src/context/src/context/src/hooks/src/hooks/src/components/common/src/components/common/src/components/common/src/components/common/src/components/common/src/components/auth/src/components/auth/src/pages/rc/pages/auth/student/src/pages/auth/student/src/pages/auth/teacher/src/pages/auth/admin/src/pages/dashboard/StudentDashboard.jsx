import DashboardLayout from '../../components/common/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout
      title="Student Dashboard"
      navItems={[
        { label: '📚 My Courses' },
        { label: '📝 Assignments' },
        { label: '📊 Grades' },
        { label: '📅 Schedule' },
        { label: '⚙️ Settings' },
      ]}
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Welcome back, {user?.name}!</h2>
        <p className="text-gray-500">Here's your overview for today.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: 'Enrolled Courses', value: '6', color: 'bg-indigo-500' },
          { title: 'Pending Assignments', value: '3', color: 'bg-orange-500' },
          { title: 'Current GPA', value: '3.7', color: 'bg-green-500' },
        ].map((stat) => (
          <div key={stat.title} className="rounded-xl bg-white p-5 shadow">
            <div className={`mb-3 h-12 w-12 rounded-lg ${stat.color}`} />
            <p className="text-sm text-gray-500">{stat.title}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
