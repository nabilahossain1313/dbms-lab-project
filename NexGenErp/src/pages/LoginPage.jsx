import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { friendlyAuthError } from '../auth/authErrors.js';
import { ROUTES } from '../config/routes.js';

const dashboardByRole = {
  student: ROUTES.STUDENT_DASHBOARD,
  teacher: ROUTES.TEACHER_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
};

export default function LoginPage({ role }) {
  const { login, googleLogin, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const completeLogin = ({ user: signedInUser, role: actualRole }) => {
    if (!dashboardByRole[actualRole]) {
      setError('This account has no valid portal role. Contact an administrator.');
      return;
    }
    if (actualRole !== role) {
      setError(`This account belongs to the ${actualRole} portal. Redirecting...`);
      window.setTimeout(() => navigate(dashboardByRole[actualRole]), 1200);
      return;
    }
    navigate(dashboardByRole[signedInUser.role]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      completeLogin(await login(email.trim(), password));
    } catch (authError) {
      setError(friendlyAuthError(authError));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      completeLogin(await googleLogin());
    } catch (authError) {
      setError(friendlyAuthError(authError));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email.trim());
      setNotice('If an account exists for this address, a password reset link has been sent.');
    } catch (authError) {
      setError(friendlyAuthError(authError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-800">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        {role === 'student' && (
          <div className="text-right">
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={loading}
              className="text-sm font-medium text-blue-700 hover:underline disabled:opacity-60"
            >
              Forgot password?
            </button>
          </div>
        )}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        OR
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={handleGoogle}
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
      >
        <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full border border-slate-300 font-bold text-blue-700">
          G
        </span>
        Continue with Google
      </button>
      {role === 'student' && (
        <p className="mt-6 text-center text-sm text-slate-600">
          New student?{' '}
          <Link to={ROUTES.STUDENT_REGISTER} className="font-semibold text-blue-700 hover:underline">
            Create an account
          </Link>
        </p>
      )}
    </div>
  );
}
