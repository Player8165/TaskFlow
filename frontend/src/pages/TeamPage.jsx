import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import { LoadingState, ErrorState } from '../components/ui/StateViews';

const addMemberSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['Member', 'Manager', 'Admin']),
});

export default function TeamPage() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const isAdmin = currentUser?.role === 'Admin';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { name: '', email: '', password: '', role: 'Member' },
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/users');
      setUsers(data.data.users);
    } catch (err) {
      setError(err.message);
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
      reset({ name: '', email: '', password: '', role: 'Member' });
    } catch (err) {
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
          <Input
            label="Temporary Password"
            type="password"
            placeholder="Minimum 6 characters"
            error={errors.password?.message}
            {...register('password')}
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
