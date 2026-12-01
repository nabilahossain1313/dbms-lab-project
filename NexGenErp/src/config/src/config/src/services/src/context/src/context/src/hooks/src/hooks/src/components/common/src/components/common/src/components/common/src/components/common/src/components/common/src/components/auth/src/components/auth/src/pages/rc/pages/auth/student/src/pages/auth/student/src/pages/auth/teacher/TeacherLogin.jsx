import AuthLayout from '../../../components/auth/AuthLayout';
import LoginForm from '../../../components/auth/LoginForm';
import { ROLES } from '../../../config/routes';

export default function TeacherLogin() {
  return (
    <AuthLayout title="Teacher Login" subtitle="Sign in to your teaching portal">
      <LoginForm role={ROLES.TEACHER} showMicrosoft />
    </AuthLayout>
  );
}