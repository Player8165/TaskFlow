import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, UserPlus, UserMinus, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { LoadingState, EmptyState, ErrorState } from '../components/ui/StateViews';

const taskSchema = z.object({
  title: z.string().trim().min(2, 'Task title is required'),
  description: z.string().trim().optional(),
  assignedTo: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled']),
  dueDate: z.string().optional(),
  labels: z.string().optional(),
});

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const canManage =
    user?.role === 'Admin' ||
    (user?.role === 'Manager' && project?.owner?._id === user?.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      assignedTo: '',
      priority: 'Medium',
      status: 'Todo',
      dueDate: '',
      labels: '',
    },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get('/tasks', { params: { projectId: id, limit: 50 } }),
      ]);
      setProject(projRes.data.data.project);
      setTasks(tasksRes.data.data.tasks);

      if (user?.role === 'Admin' || user?.role === 'Manager') {
        const usersRes = await api.get('/users');
        setAllUsers(usersRes.data.data.users);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, user?.role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddMember = async () => {
    if (!selectedUserId) return;
    try {
      const { data } = await api.post(`/projects/${id}/members`, { userId: selectedUserId });
      setProject(data.data.project);
      setSelectedUserId('');
      toast.success('Member added');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      const { data } = await api.delete(`/projects/${id}/members/${memberId}`);
      setProject(data.data.project);
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onCreateTask = async (values) => {
    try {
      await api.post('/tasks', {
        title: values.title,
        description: values.description || '',
        projectId: id,
        assignedTo: values.assignedTo || null,
        priority: values.priority,
        status: values.status,
        dueDate: values.dueDate || undefined,
        labels: values.labels
          ? values.labels.split(',').map((l) => l.trim()).filter(Boolean)
          : [],
      });
      toast.success('Task created');
      setTaskModalOpen(false);
      reset();
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingState message="Loading project..." />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const availableUsers = allUsers.filter(
    (u) => !project.members.some((m) => m._id === u._id)
  );

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </Link>

      {/* Project Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
              <Badge label={project.status} />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {project.description || 'No description provided.'}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Owner: <span className="font-medium text-slate-700">{project.owner?.name}</span>
              {project.dueDate && ` • Due ${new Date(project.dueDate).toLocaleDateString()}`}
            </p>
          </div>
          <Button onClick={() => setTaskModalOpen(true)}>
            <Plus className="h-4 w-4" /> Add Task
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Tasks List */}
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Tasks ({tasks.length})</h2>
          {tasks.length === 0 ? (
            <EmptyState
              title="No tasks yet"
              description="Create the first task for this project."
              action={<Button onClick={() => setTaskModalOpen(true)}>Create Task</Button>}
            />
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {tasks.map((task) => (
                <Link
                  key={task._id}
                  to={`/tasks/${task._id}`}
                  className="flex flex-col justify-between gap-2 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Assignee: {task.assignedTo?.name || 'Unassigned'}
                      {task.dueDate && ` • Due ${new Date(task.dueDate).toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge label={task.priority} />
                    <Badge label={task.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Members Panel */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Team Members ({project.members.length})
          </h2>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            {canManage && availableUsers.length > 0 && (
              <div className="mb-4 flex gap-2">
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                >
                  <option value="">Select user to add...</option>
                  {availableUsers.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={handleAddMember} disabled={!selectedUserId}>
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            )}

            <ul className="divide-y divide-slate-100">
              {project.members.map((member) => (
                <li key={member._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge label={member.role} />
                    {canManage && member._id !== project.owner?._id && (
                      <button
                        onClick={() => handleRemoveMember(member._id)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Remove member"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Create Task Modal */}
      <Modal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Create Task">
        <form onSubmit={handleSubmit(onCreateTask)} className="space-y-4">
          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              {...register('description')}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                {...register('priority')}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                {...register('status')}
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Assign To</label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                {...register('assignedTo')}
              >
                <option value="">Unassigned</option>
                {project.members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <Input label="Due Date" type="date" {...register('dueDate')} />
          </div>
          <Input
            label="Labels (comma-separated)"
            placeholder="frontend, bug, urgent"
            {...register('labels')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}