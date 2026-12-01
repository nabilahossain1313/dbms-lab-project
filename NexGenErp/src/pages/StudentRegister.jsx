import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { friendlyAuthError } from '../auth/authErrors.js';
import { useAuth } from '../auth/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { ROUTES } from '../config/routes.js';

export default function StudentRegister() {
  const { registerStudent } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerStudent(form);
      navigate(ROUTES.STUDENT_DASHBOARD);
    } catch (registrationError) {
      setError(friendlyAuthError(registrationError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create student account"
      subtitle="Register to access your NexGen student portal."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-800">
          Full name
          <input name="name" required value={form.name} onChange={handleChange} autoComplete="name" className="form-input" />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Student ID
          <input name="studentId" required value={form.studentId} onChange={handleChange} className="form-input" />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Email
          <input name="email" type="email" required value={form.email} onChange={handleChange} autoComplete="email" className="form-input" />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Phone
          <input name="phone" type="tel" value={form.phone} onChange={handleChange} autoComplete="tel" className="form-input" />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Password
          <input name="password" type="password" required value={form.password} onChange={handleChange} autoComplete="new-password" className="form-input" />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Confirm password
          <input name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" className="form-input" />
        </label>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Register'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already registered?{' '}
        <Link to={ROUTES.STUDENT_LOGIN} className="font-semibold text-blue-700 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
