import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { loginUser, clearAuthError } from '../features/auth/authSlice';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Logo from '../components/ui/Logo';
import ThemeSwitcher from '../components/ui/ThemeSwitcher';
import SocialAuthButtons from '../components/auth/SocialAuthButtons';
import AuthShowcasePanel from '../components/auth/AuthShowcasePanel';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, error } = useSelector((state) => state.auth);
  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (user) navigate(from, { replace: true });
    return () => {
      dispatch(clearAuthError());
    };
  }, [user, navigate, from, dispatch]);

  const onSubmit = async (values) => {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="taskflow-auth-bg relative flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="fixed top-4 right-4 z-30">
        <ThemeSwitcher placement="down" compact />
      </div>
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-arctic/80 bg-white shadow-2xl md:grid-cols-12">
        <AuthShowcasePanel />

        {/* Sign-in Form Panel */}
        <div className="flex flex-col justify-center bg-white p-6 sm:p-10 md:col-span-6">
          <div className="mb-6 text-center md:text-left">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-lace px-3 py-1 text-xs font-bold text-peacock ring-1 ring-sage/50 md:hidden">
              <Logo className="h-4 w-4 text-peacock" />
              TaskFlow
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-peacock sm:text-3xl">
              Sign in to TaskFlow
            </h1>
            <p className="mt-1 text-sm text-spruce">Manage your projects and team tasks</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-ballet bg-bubblegum/55 px-3.5 py-2.5 text-sm font-medium text-peacock">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" loading={loading} className="w-full py-2.5">
              Sign In
            </Button>
          </form>

          <SocialAuthButtons />

          <p className="mt-6 text-center text-sm text-spruce">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-bold text-peacock underline decoration-ballet decoration-2 underline-offset-4 hover:text-spruce">
              Create one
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
