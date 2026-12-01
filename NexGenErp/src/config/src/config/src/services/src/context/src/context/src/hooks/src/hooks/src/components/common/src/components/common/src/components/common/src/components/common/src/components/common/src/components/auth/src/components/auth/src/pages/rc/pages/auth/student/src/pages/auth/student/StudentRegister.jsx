import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../../components/auth/AuthLayout';
import InputField from '../../../components/common/InputField';
import PasswordField from '../../../components/common/PasswordField';
import Button from '../../../components/common/Button';
import { useForm } from '../../../hooks/useForm';
import { useAuth } from '../../../hooks/useAuth';
import { ROUTES, ROLES } from '../../../config/routes';

export default function StudentRegister() {
  const navigate = useNavigate();
  const { register, logout } = useAuth();
  const { values, errors, setErrors, handleChange } = useForm({
    name: '', email: '', password: '', confirmPassword: '', studentId: '',
  });
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const errs = {};
    if (!values.name) errs.name = 'Name is required';
    if (!values.email) errs.email = 'Email is required';
    if (values.password.length < 6) errs.password = 'At least 6 characters';
    if (values.password !== values.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!values.studentId) errs.studentId = 'Student ID is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        role: ROLES.STUDENT,
        extra: { studentId: values.studentId },
      });
      // Firebase auto sign-in করে — আমরা চাইলে logout করে login-এ পাঠাই
      await logout();
      navigate(ROUTES.STUDENT_LOGIN);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setServerError('This email is already registered.');
      } else {
        setServerError(err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Student Registration"
      subtitle="Create your student account"
      footer={
        <>
          Already registered?{' '}
          <Link to={ROUTES.STUDENT_LOGIN} className="text-indigo-600 font-medium hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <InputField label="Full Name" name="name" value={values.name}
          onChange={handleChange} error={errors.name} required />
        <InputField label="Student ID" name="studentId" value={values.studentId}
          onChange={handleChange} error={errors.studentId} required />
        <InputField label="Email" name="email" type="email" value={values.email}
          onChange={handleChange} error={errors.email} required />
        <PasswordField label="Password" name="password" value={values.password}
          onChange={handleChange} error={errors.password} required />
        <PasswordField label="Confirm Password" name="confirmPassword"
          value={values.confirmPassword} onChange={handleChange}
          error={errors.confirmPassword} required />

        {serverError && (
          <p className="text-sm text-red-500 bg-red-50 p-2 rounded mb-3">{serverError}</p>
        )}
        <Button type="submit" loading={loading}>Create Account</Button>
      </form>
    </AuthLayout>
  );
}