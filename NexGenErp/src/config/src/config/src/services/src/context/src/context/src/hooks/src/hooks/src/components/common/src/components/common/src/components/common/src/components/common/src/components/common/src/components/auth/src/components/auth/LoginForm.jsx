import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InputField from '../common/InputField';
import PasswordField from '../common/PasswordField';
import MicrosoftButton from '../common/MicrosoftButton';
import Button from '../common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import { ROUTES } from '../../config/routes';

const ROLE_DASHBOARDS = {
  student: ROUTES.STUDENT_DASHBOARD,
  teacher: ROUTES.TEACHER_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
};

const ROLE_LOGINS = {
  student: ROUTES.STUDENT_LOGIN,
  teacher: ROUTES.TEACHER_LOGIN,
  admin: ROUTES.ADMIN_LOGIN,
};

function firebaseError(code) {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again later.';
    case 'auth/popup-closed-by-user':
      return 'Login popup closed';
    case 'auth/account-exists-with-different-credential':
      return 'This email uses a different login method';
    default:
      return 'Login failed. Please try again.';
  }
}

export default function LoginForm({ role, showMicrosoft = false }) {
  const { login, microsoftLogin } = useAuth();
  const navigate = useNavigate();
  const { values, errors, setErrors, handleChange } = useForm({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const errs = {};
    if (!values.email) errs.email = 'Email is required';
    if (!values.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // role mismatch হলে সঠিক লগইনে পাঠান
  const routeByRole = (actualRole) => {
    const dashboard = ROLE_DASHBOARDS[actualRole];
    const loginPage = ROLE_LOGINS[actualRole];

    if (!dashboard || !loginPage) {
      setServerError('This account has an unsupported role. Contact admin.');
      return;
    }

    if (actualRole && actualRole !== role) {
      setServerError(
        `This account belongs to the ${actualRole} portal. Redirecting...`
      );
      setTimeout(() => navigate(loginPage), 1500);
      return;
    }
    navigate(dashboard);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const { role: actualRole } = await login(values.email, values.password);
      if (!actualRole) {
        setServerError('No role assigned to this account. Contact admin.');
        return;
      }
      routeByRole(actualRole);
    } catch (err) {
      setServerError(firebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoft = async () => {
    setServerError('');
    setLoading(true);
    try {
      const { role: actualRole } = await microsoftLogin();
      if (!actualRole) {
        setServerError('No role assigned. Contact admin.');
        return;
      }
      routeByRole(actualRole);
    } catch (err) {
      setServerError(firebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-1">
      <InputField
        label="Email" name="email" type="email"
        value={values.email} onChange={handleChange}
        placeholder="you@example.com" error={errors.email} required
      />
      <PasswordField
        label="Password" name="password"
        value={values.password} onChange={handleChange}
        placeholder="••••••••" error={errors.password} required
      />
      <div className="flex justify-end mb-4">
        <a href="#" className="text-sm text-indigo-600 hover:underline">Forgot password?</a>
      </div>

      {serverError && (
        <p className="text-sm text-red-500 bg-red-50 p-2 rounded mb-3">{serverError}</p>
      )}

      <Button type="submit" loading={loading}>Sign In</Button>

      {showMicrosoft && (
        <>
          <div className="flex items-center gap-3 my-4">
            <hr className="flex-1" />
            <span className="text-xs text-gray-400">OR</span>
            <hr className="flex-1" />
          </div>
          <MicrosoftButton onClick={handleMicrosoft} disabled={loading} />
        </>
      )}
    </form>
  );
}