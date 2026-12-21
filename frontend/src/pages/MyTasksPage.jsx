import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { getCached, setCached, invalidatePrefix } from '../utils/cache';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { LoadingState, EmptyState, ErrorState } from '../components/ui/StateViews';

const createTaskSchema = z.object({
  projectId: z.string().min(1, 'Please select a project'),
  title: z.string().trim().min(2, 'Task title must be at least 2 characters'),
  description: z.string().trim().optional(),
  assignedTo: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled']),
  dueDate: z.string().optional(),
  labels: z.string().optional(),
});

export default function MyTasksPage() {
  const { user } = useSelector((state) => state.auth);
  const canAssignOthers = user?.role === 'Admin' || user?.role === 'Manager';

  const defaultTasksCache = getCached('tasks:mine:dueDate:asc:1:::');
  const [tasks, setTasks] = useState(defaultTasksCache?.tasks || []);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(
    defaultTasksCache?.pagination || { page: 1, totalPages: 1, total: 0 }
  );
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sortBy: 'dueDate',
    order: 'asc',
    page: 1,
  });
  const [loading, setLoading] = useState(!defaultTasksCache);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      projectId: '',
      title: '',
      description: '',
      assignedTo: user?.id || '',
      priority: 'Medium',
      status: 'Todo',
      dueDate: '',
      labels: '',
    },
  });

  const selectedProjectId = watch('projectId');
  const selectedProject = projects.find((p) => p._id === selectedProjectId);

  const fetchTasks = useCallback(
    async ({ silent = false } = {}) => {
      const key = `tasks:mine:${filters.sortBy}:${filters.order}:${filters.page}:${filters.status}:${filters.priority}:${filters.search.trim()}`;
      const cached = getCached(key);
      if (!silent) {
        if (cached) {
          setTasks(cached.tasks);
          setPagination(cached.pagination);
          setLoading(false);
        } else {
          setLoading(true);
        }
      }
      setError(null);
      try {
        const params = {
          mine: 'true',
          sortBy: filters.sortBy,
          order: filters.order,
          page: filters.page,
          limit: 10,
        };
        if (filters.search.trim()) params.search = filters.search.trim();
        if (filters.status) params.status = filters.status;
        if (filters.priority) params.priority = filters.priority;

        const { data } = await api.get('/tasks', { params });
        setTasks(data.data.tasks);
        setPagination(data.data.pagination);
        setCached(key, data.data);
      } catch (err) {
        if (!silent && !cached) setError(err.message);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    if (!filters.search.trim()) {
      fetchTasks();
      return;
    }
    const timer = setTimeout(fetchTasks, 250);
    return () => clearTimeout(timer);
  }, [fetchTasks, filters.search]);

  const loadProjectsForModal = async () => {
    if (projects.length > 0) return projects;
    try {
      const res = await api.get('/projects', { params: { limit: 50 } });
      const list = res.data.data.projects || [];
      setProjects(list);
      return list;
    } catch {
      return [];
    }
  };

  const openCreateModal = async () => {
    const list = await loadProjectsForModal();
    if (list.length === 0) {
      toast.error('Join or create a project first to add tasks.');
      return;
    }
    reset({
      projectId: list[0]?._id || '',
      title: '',
      description: '',
      assignedTo: user?.id || '',
      priority: 'Medium',
      status: 'Todo',
      dueDate: '',
      labels: '',
    });
    setModalOpen(true);
  };

  const onCreateTask = async (values) => {
    try {
      const { data } = await api.post('/tasks', {
        projectId: values.projectId,
        title: values.title,
        description: values.description || '',
        assignedTo: values.assignedTo || null,
        priority: values.priority,
        status: values.status,
        dueDate: values.dueDate || undefined,
        labels: values.labels
          ? values.labels
              .split(',')
              .map((l) => l.trim())
              .filter(Boolean)
          : [],
      });
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      setModalOpen(false);
      const created = data.data.task;
      const assignedId = created?.assignedTo?._id || created?.assignedTo;
      const createdById = created?.createdBy?._id || created?.createdBy;
      const belongsInMyTasks =
        String(assignedId || '') === String(user?.id || '') ||
        (!assignedId && String(createdById || '') === String(user?.id || ''));

      if (belongsInMyTasks) {
        setTasks((prev) => [created, ...prev]);
        setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }));
        toast.success('Task created');
        fetchTasks({ silent: true });
      } else {
        toast.success(
          `Task created in ${created?.projectId?.name || 'project'} (assigned to ${created?.assignedTo?.name})`
        );
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleInlineStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;
    const previous = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === task._id ? { ...t, status: newStatus } : t))
    );
    try {
      const { data } = await api.patch(`/tasks/${task._id}/status`, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? data.data.task : t))
      );
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      setTasks(previous);
      toast.error(err.message);
    }
  };

  const updateFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
          <p className="text-sm text-slate-500">All tasks currently assigned to you.</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" /> Add Task
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search tasks or labels..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Review">Review</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          value={filters.priority}
          onChange={(e) => updateFilter('priority', e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
        <select
          value={`${filters.sortBy}:${filters.order}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split(':');
            setFilters((prev) => ({ ...prev, sortBy, order, page: 1 }));
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="dueDate:asc">Due Date (Earliest)</option>
          <option value="dueDate:desc">Due Date (Latest)</option>
          <option value="createdAt:desc">Newest First</option>
          <option value="priority:desc">Priority</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingState message="Loading your tasks..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTasks} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description="You have no assigned tasks matching the current filters."
          action={<Button onClick={openCreateModal}>Add Task</Button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <Link to={`/tasks/${task._id}`} className="hover:text-indigo-600">
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{task.projectId?.name}</td>
                  <td className="px-4 py-3">
                    <Badge label={task.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={task.status}
                      onChange={(e) => handleInlineStatusChange(task, e.target.value)}
                      aria-label={`Change status for ${task.title}`}
                      className="rounded-lg border border-arctic bg-white px-2 py-1 text-xs font-semibold text-peacock focus:border-sapphire focus:outline-none"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Review">Review</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} tasks)
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={filters.page <= 1}
              onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Task">
        <form onSubmit={handleSubmit(onCreateTask)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-peacock">Project</label>
            <select
              className="w-full rounded-xl border border-arctic bg-white px-3 py-2 text-sm text-peacock"
              {...register('projectId')}
            >
              <option value="">Select a project...</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            {errors.projectId && (
              <p className="mt-1 text-xs font-medium text-[#b93c23]">{errors.projectId.message}</p>
            )}
          </div>

          <Input label="Title" error={errors.title?.message} {...register('title')} />

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-peacock">Description</label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-arctic px-3.5 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-peacock">Priority</label>
              <select
                className="w-full rounded-xl border border-arctic bg-white px-3 py-2 text-sm text-peacock"
                {...register('priority')}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-peacock">Status</label>
              <select
                className="w-full rounded-xl border border-arctic bg-white px-3 py-2 text-sm text-peacock"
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
              <label className="mb-1.5 block text-sm font-semibold text-peacock">Assign To</label>
              <select
                className="w-full rounded-xl border border-arctic bg-white px-3 py-2 text-sm text-peacock"
                {...register('assignedTo')}
              >
                <option value="">Unassigned</option>
                {canAssignOthers ? (
                  (selectedProject?.members || []).map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name}
                    </option>
                  ))
                ) : (
                  <option value={user?.id}>{user?.name} (Me)</option>
                )}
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
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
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
