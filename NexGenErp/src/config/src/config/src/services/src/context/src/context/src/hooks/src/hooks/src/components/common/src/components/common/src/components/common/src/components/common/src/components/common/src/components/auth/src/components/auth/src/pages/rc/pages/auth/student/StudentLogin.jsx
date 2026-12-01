import { Link } from 'react-router-dom';
import AuthLayout from '../../../components/auth/AuthLayout';
import LoginForm from '../../../components/auth/LoginForm';
import { ROUTES, ROLES } from '../../../config/routes';

export default function StudentLogin() {
  return (
    <AuthLayout
      title="Student Login"
      subtitle="Sign in to access your student dashboard"
      footer={
        <>
          Don't have an account?{' '}
          <Link to={ROUTES.STUDENT_REGISTER} className="text-indigo-600 font-medium hover:underline">
            Register here
          </Link>
        </>
      }
    >
      <LoginForm role={ROLES.STUDENT} showMicrosoft />
    </AuthLayout>
  );
}