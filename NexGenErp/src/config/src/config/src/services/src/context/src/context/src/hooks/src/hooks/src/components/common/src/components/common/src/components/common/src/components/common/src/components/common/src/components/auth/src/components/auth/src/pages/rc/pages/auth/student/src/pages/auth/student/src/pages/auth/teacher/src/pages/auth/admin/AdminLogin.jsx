import AuthLayout from '../../../components/auth/AuthLayout';
import LoginForm from '../../../components/auth/LoginForm';
import { ROLES } from '../../../config/routes';

export default function AdminLogin() {
  return (
    <AuthLayout title="Admin Login" subtitle="Authorized personnel only">
      <LoginForm role={ROLES.ADMIN} showMicrosoft={false} />
    </AuthLayout>
  );
}