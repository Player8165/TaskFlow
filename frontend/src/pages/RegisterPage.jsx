import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { CheckCircle2, Users, ShieldCheck } from 'lucide-react';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Logo from '../components/ui/Logo';
import ThemeSwitcher from '../components/ui/ThemeSwitcher';
import SocialAuthButtons from '../components/auth/SocialAuthButtons';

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

const highlights = [
  { icon: CheckCircle2, text: 'Launch projects and track every milestone' },
  { icon: Users, text: 'Collaborate effortlessly across roles & teams' },
  { icon: ShieldCheck, text: 'Sign up with email, Google, or Facebook' },
];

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
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-arctic/80 bg-white shadow-2xl md:grid-cols-12">
        {/* Vibrant Brand Showcase Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-peacock via-spruce to-sapphire p-8 text-lace md:col-span-5 md:flex">
          <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-ballet/35 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-pistachio/35 blur-2xl" />

          <div className="relative">
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/10 px-3.5 py-2 backdrop-blur-xs">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-peacock text-white ring-1 ring-white/20">
                <Logo className="h-5 w-5" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">TaskFlow</span>
            </div>

            <h2 className="mt-8 text-3xl font-extrabold leading-tight text-white!">
              Build momentum from day one.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-arctic">
              Create your workspace in seconds and bring clarity to every task your team owns.
            </p>
          </div>

          <ul className="relative mt-8 space-y-3.5 text-sm">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lace text-peacock">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-lace/95">{text}</span>
              </li>
            ))}
          </ul>

          <div className="relative mt-8 flex items-center gap-2">
            <span className="h-2.5 w-8 rounded-full bg-sage" />
            <span className="h-2.5 w-2.5 rounded-full bg-ballet" />
            <span className="h-2.5 w-2.5 rounded-full bg-lace" />
            <span className="h-2.5 w-2.5 rounded-full bg-arctic" />
          </div>
        </div>

        {/* Register Form Panel */}
        <div className="bg-white p-6 sm:p-9 md:col-span-7">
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
