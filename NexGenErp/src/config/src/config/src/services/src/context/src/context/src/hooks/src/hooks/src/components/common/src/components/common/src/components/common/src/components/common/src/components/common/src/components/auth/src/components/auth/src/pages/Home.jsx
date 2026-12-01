import Logo from '../components/common/Logo';
import PortalCard from '../components/auth/PortalCard';
import { ROUTES } from '../config/routes';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4"><Logo /></div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Welcome to NexGen ERP</h1>
          <p className="text-gray-600">Select your portal to continue</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <PortalCard title="Student" description="Access courses, grades, and assignments"
            icon="🎓" to={ROUTES.STUDENT_LOGIN} color="indigo" />
          <PortalCard title="Teacher" description="Manage classes and student records"
            icon="👨‍🏫" to={ROUTES.TEACHER_LOGIN} color="green" />
          <PortalCard title="Admin" description="System control and user management"
            icon="⚙️" to={ROUTES.ADMIN_LOGIN} color="orange" />
        </div>
      </main>
    </div>
  );
}