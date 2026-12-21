import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Logo from '../components/ui/Logo';
import ThemeSwitcher from '../components/ui/ThemeSwitcher';
import SocialAuthButtons from '../components/auth/SocialAuthButtons';
import AuthShowcasePanel from '../components/auth/AuthShowcasePanel';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
    return () => {
      dispatch(clearAuthError());
    };
  }, [user, navigate, dispatch]);

  const onSubmit = async ({ name, email, password }) => {
    const result = await dispatch(registerUser({ name, email, password }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created!');
      navigate('/dashboard');
    }
  };

  return (
    <div className="taskflow-auth-bg relative flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="fixed top-4 right-4 z-30">
        <ThemeSwitcher placement="down" compact />
      </div>
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-arctic/80 bg-white shadow-2xl md:grid-cols-12">
        <AuthShowcasePanel />

        {/* Register Form Panel */}
        <div className="flex flex-col justify-center bg-white p-6 sm:p-10 md:col-span-6">
          <div className="mb-6 text-center md:text-left">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-lace px-3 py-1 text-xs font-bold text-peacock ring-1 ring-sage/50 md:hidden">
              <Logo className="h-4 w-4 text-peacock" />
              TaskFlow
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-peacock sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-spruce">Start collaborating with your team</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-ballet bg-bubblegum/55 px-3.5 py-2.5 text-sm font-medium text-peacock">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Alex Rivera"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Minimum 6 characters"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <Button type="submit" loading={loading} className="w-full py-2.5">
              Create Account
            </Button>
          </form>

          <SocialAuthButtons />

          <p className="mt-6 text-center text-sm text-spruce">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-peacock underline decoration-ballet decoration-2 underline-offset-4 hover:text-spruce">
              Sign in
            </Link>
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-arctic/70 pt-4 text-xs text-slate-500">
            <Link to="/privacy-policy" className="hover:text-peacock hover:underline">
              Privacy Policy
            </Link>
            <span aria-hidden="true">&middot;</span>
            <Link to="/terms-of-service" className="hover:text-peacock hover:underline">
              Terms of Service
            </Link>
            <span aria-hidden="true">&middot;</span>
            <Link to="/data-deletion" className="hover:text-peacock hover:underline">
              Data Deletion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
