import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import Brand from '../components/Brand.jsx';

const portalContent = {
  student: {
    title: 'Student Dashboard',
    description: 'Your learning space for courses, assignments, grades, and campus updates.',
    cards: [
      { id: 'courses', title: 'My Courses' },
      { id: 'assignments', title: 'Assignments' },
      { id: 'grades', title: 'Grades' },
      { id: 'attendance', title: 'Attendance' },
      { id: 'schedule', title: 'Schedule' },
      { id: 'notices', title: 'Notices' },
    ],
  },
  teacher: {
    title: 'Teacher Dashboard',
    description: 'Manage classes, assignments, attendance, and student progress.',
    cards: [
      { id: 'courses', title: 'My Classes' },
      { id: 'assignments', title: 'Assignments' },
      { id: 'attendance', title: 'Attendance' },
      { id: 'grades', title: 'Grades' },
      { id: 'schedule', title: 'Schedule' },
      { id: 'notices', title: 'Notices' },
      { id: 'reports', title: 'Student Progress' },
    ],
  },
  admin: {
    title: 'Admin Dashboard',
    description: 'Manage academic operations and keep the campus workspace organized.',
    cards: [
      { id: 'users', title: 'Users' },
      { id: 'courses', title: 'Courses' },
      { id: 'assignments', title: 'Assignments' },
      { id: 'grades', title: 'Grades' },
      { id: 'attendance', title: 'Attendance' },
      { id: 'schedule', title: 'Schedules' },
      { id: 'notices', title: 'Notices' },
      { id: 'reports', title: 'Reports' },
    ],
  },
};

export default function DashboardPage({ role }) {
  const { user, logout } = useAuth();
  const content = portalContent[role];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3 sm:px-10">
        <div className="flex items-center gap-3">
          <Brand className="h-12 w-12 rounded-lg" />
          <span className="font-bold text-slate-800">NexGen ERP</span>
        </div>
        <button onClick={handleLogout} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">
          Sign out
        </button>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">{role} portal</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">{content.title}</h1>
        <p className="mt-2 text-slate-600">
          Welcome{user?.name ? `, ${user.name}` : ''}. {content.description}
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {content.cards.map(({ id, title }, index) => (
            <Link
              key={id}
              to={`/portal/${role}/${id}`}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <div className={`mb-5 grid h-12 w-12 place-items-center rounded-xl text-lg font-bold text-white ${
                ['bg-blue-700', 'bg-indigo-600', 'bg-cyan-700', 'bg-slate-700'][index]
              }`}>
                {index + 1}
              </div>
              <h2 className="font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm text-slate-500">Open and manage {title.toLowerCase()}.</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
