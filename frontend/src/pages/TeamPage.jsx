import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { getCached, setCached, invalidatePrefix } from '../utils/cache';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import { LoadingState, ErrorState } from '../components/ui/StateViews';

const addMemberSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  role: z.enum(['Member', 'Manager', 'Admin']),
});

export default function TeamPage() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const isAdmin = currentUser?.role === 'Admin';

  const cachedUsers = getCached('users');
  const [users, setUsers] = useState(cachedUsers || []);
  const [loading, setLoading] = useState(!cachedUsers);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { name: '', email: '', role: 'Member' },
  });

  const loadUsers = useCallback(async () => {
    const cached = getCached('users');
    if (!cached) setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/users');
      setUsers(data.data.users);
      setCached('users', data.data.users);
    } catch (err) {
      if (!cached) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, role) => {
    try {
      const { data } = await api.patch(`/users/${userId}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.data.user : u)));
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onAddMember = async (values) => {
    try {
      const { data } = await api.post('/users', values);
      setUsers((prev) => [data.data.user, ...prev]);
      toast.success('Team member added');
      setModalOpen(false);
      reset({ name: '', email: '', role: 'Member' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveUser = async (targetUser) => {
    if (
      !window.confirm(
        `Remove ${targetUser.name} from the workspace? They will be removed from all projects and unassigned from open tasks.`
      )
    ) {
      return;
    }

    const previous = users;
    setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));

    try {
      await api.delete(`/users/${targetUser._id}`);
      invalidatePrefix('users');
      invalidatePrefix('projects:');
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      toast.success('Team member removed');
    } catch (err) {
      setUsers(previous);
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingState message="Loading team members..." />;
  if (error) return <ErrorState message={error} onRetry={loadUsers} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Members</h1>
          <p className="text-sm text-slate-500">View workspace members and manage access roles.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setModalOpen(true)}>
            <UserPlus className="h-4 w-4" /> Add Team Member
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Role</th>
              {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-lace/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={u.avatar} name={u.name} size="sm" />
                    <span className="font-medium text-slate-900">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3 capitalize text-slate-500">{u.authProvider}</td>
                <td className="px-4 py-3">
                  {isAdmin && u._id !== currentUser.id ? (
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="Member">Member</option>
                      <option value="Manager">Manager</option>
                      <option value="Admin">Admin</option>
                    </select>
                  ) : (
                    <Badge label={u.role} />
                  )}
                </td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right">
                    {u._id !== currentUser.id ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveUser(u)}
                        className="cursor-pointer rounded-lg p-1.5 text-spruce transition hover:bg-bubblegum/70 hover:text-peacock"
                        title={`Remove ${u.name}`}
                        aria-label={`Remove ${u.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">You</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Team Member Modal (Admin only) */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Team Member"
      >
        <form onSubmit={handleSubmit(onAddMember)} className="space-y-4">
          <Input label="Full Name" error={errors.name?.message} {...register('name')} />
          <Input
            label="Email"
            type="email"
            placeholder="teammate@company.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-peacock">Role</label>
            <select
              className="w-full rounded-xl border border-arctic bg-white px-3 py-2 text-sm text-peacock"
              {...register('role')}
            >
              <option value="Member">Member</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Create Member
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
