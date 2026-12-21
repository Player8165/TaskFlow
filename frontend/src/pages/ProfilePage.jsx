import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { updateProfile } from '../features/auth/authSlice';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  avatar: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(6, 'New password must be at least 6 characters')
    .or(z.literal(''))
    .optional(),
});

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      avatar: user?.avatar || '',
      currentPassword: '',
      newPassword: '',
    },
  });

  const liveAvatar = watch('avatar');
  const liveName = watch('name');
  const previewSrc = liveAvatar?.trim() || user?.avatar || '';
  const hasValidPreviewUrl = /^https?:\/\/.+/i.test(previewSrc);

  const onSubmit = async (values) => {
    const payload = { name: values.name, avatar: values.avatar };
    if (values.newPassword) {
      payload.currentPassword = values.currentPassword;
      payload.newPassword = values.newPassword;
    }

    const result = await dispatch(updateProfile(payload));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated');
      reset({ ...values, currentPassword: '', newPassword: '' });
    } else {
      toast.error(result.payload?.message || 'Update failed');
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
        <p className="text-sm text-slate-500">Manage your personal details and security.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3.5">
            <Avatar src={previewSrc} name={liveName || user?.name} size="lg" />
            <div>
              <p className="text-base font-bold text-slate-900">{liveName || user?.name}</p>
              <p className="text-sm font-medium text-slate-700">{user?.email}</p>
              <p className="text-xs capitalize text-slate-500">
                Sign-in method: {user?.authProvider}
                {hasValidPreviewUrl && ' • Click avatar to preview'}
              </p>
            </div>
          </div>
          <Badge label={user?.role} />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" error={errors.name?.message} {...register('name')} />

          <div className="space-y-2">
            <Input
              label="Avatar URL (optional)"
              placeholder="https://..."
              error={errors.avatar?.message}
              {...register('avatar')}
            />
            {hasValidPreviewUrl && (
              <div className="flex items-center justify-between rounded-lg border border-arctic/70 bg-slate-50 px-3 py-2 text-xs">
                <span className="text-spruce">Live preview updated above</span>
                <a
                  href={previewSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-peacock hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open in new tab
                </a>
              </div>
            )}
          </div>

          {user?.authProvider === 'local' && (
            <div className="space-y-4 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Change Password</p>
              <Input
                label="Current Password"
                type="password"
                error={errors.currentPassword?.message}
                {...register('currentPassword')}
              />
              <Input
                label="New Password"
                type="password"
                error={errors.newPassword?.message}
                {...register('newPassword')}
              />
            </div>
          )}

          <div className="pt-2">
            <Button type="submit" loading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
