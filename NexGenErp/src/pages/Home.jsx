import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { ROUTES } from '../config/routes.js';

const portals = [
  { role: 'Student', login: ROUTES.STUDENT_LOGIN, accent: 'bg-blue-700' },
  { role: 'Teacher', login: ROUTES.TEACHER_LOGIN, accent: 'bg-indigo-700' },
  { role: 'Admin', login: ROUTES.ADMIN_LOGIN, accent: 'bg-slate-800' },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3 sm:px-10">
        <Brand className="h-14 w-14 rounded-lg" />
        <span className="text-lg font-bold text-slate-800 sm:text-xl">NexGen ERP</span>
      </header>
      <section className="mx-auto grid min-h-[calc(100vh-81px)] max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-2 lg:px-10">
        <div>
          <p className="mb-3 font-semibold uppercase tracking-[0.18em] text-blue-700">
            Academic management platform
          </p>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight text-slate-950 sm:text-6xl">
            A smarter campus, connected.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Sign in to manage learning, teaching, and campus operations in one place.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {portals.map(({ role, login, accent }) => (
              <Link
                key={role}
                to={login}
                className={`rounded-lg px-5 py-3 font-semibold text-white transition hover:brightness-110 ${accent}`}
              >
                {role} sign in
              </Link>
            ))}
            <Link
              to={ROUTES.STUDENT_REGISTER}
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 transition hover:bg-slate-100"
            >
              Student registration
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl shadow-2xl">
          <img
            src="/campus-admin.png"
            alt="NexGen campus building"
            className="h-72 w-full object-cover sm:h-[440px]"
          />
        </div>
      </section>
    </main>
  );
}
