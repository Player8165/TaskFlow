import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  LayoutGrid,
  List as ListIcon,
  GripVertical,
  AlertTriangle,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { getCached, setCached, invalidatePrefix } from '../utils/cache';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import TaskCommentsModal from '../components/ui/TaskCommentsModal';
import { LoadingState, EmptyState, ErrorState } from '../components/ui/StateViews';

const TASK_STATUSES = ['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled'];

const COLUMN_ACCENTS = {
  Todo: 'border-t-arctic',
  'In Progress': 'border-t-sapphire',
  Review: 'border-t-pistachio',
  Completed: 'border-t-spruce',
  Cancelled: 'border-t-ballet',
};

const taskFormSchema = z.object({
  projectId: z.string().min(1, 'Please select a project'),
  title: z.string().trim().min(2, 'Task title must be at least 2 characters'),
  description: z.string().trim().optional(),
  assignedTo: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled']),
  dueDate: z.string().optional(),
  labels: z.string().optional(),
});

const isOverdue = (task) => {
  if (!task?.dueDate) return false;
  if (task.status === 'Completed' || task.status === 'Cancelled') return false;
  return new Date(task.dueDate) < new Date();
};

export default function MyTasksPage() {
  const { user } = useSelector((state) => state.auth);
  const canAssignOthers = user?.role === 'Admin' || user?.role === 'Manager';

  const defaultTasksCache = getCached('tasks:mine:dueDate:asc:1::::');
  const [tasks, setTasks] = useState(defaultTasksCache?.tasks || []);
  const [projects, setProjects] = useState(getCached('projects:1::')?.projects || []);
  const [pagination, setPagination] = useState(
    defaultTasksCache?.pagination || { page: 1, totalPages: 1, total: 0 }
  );
  const [filters, setFilters] = useState({
    search: '',
    projectId: '',
    status: '',
    priority: '',
    sortBy: 'dueDate',
    order: 'asc',
    page: 1,
  });
  const [quickTab, setQuickTab] = useState('all'); // 'all' | 'open' | 'overdue' | 'completed'
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'board'
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [loading, setLoading] = useState(!defaultTasksCache);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [commentsTask, setCommentsTask] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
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
      const key = `tasks:mine:${filters.sortBy}:${filters.order}:${filters.page}:${filters.projectId}:${filters.status}:${filters.priority}:${filters.search.trim()}`;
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
          limit: viewMode === 'board' ? 50 : 10,
        };
        if (filters.search.trim()) params.search = filters.search.trim();
        if (filters.projectId) params.projectId = filters.projectId;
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
    [filters, viewMode]
  );

  useEffect(() => {
    if (!filters.search.trim()) {
      fetchTasks();
      return;
    }
    const timer = setTimeout(fetchTasks, 250);
    return () => clearTimeout(timer);
  }, [fetchTasks, filters.search]);

  const loadProjectsList = useCallback(async () => {
    if (projects.length > 0) return projects;
    try {
      const res = await api.get('/projects', { params: { limit: 50 } });
      const list = res.data.data.projects || [];
      setProjects(list);
      return list;
    } catch {
      return [];
    }
  }, [projects]);

  useEffect(() => {
    loadProjectsList();
  }, [loadProjectsList]);

  const openCreateModal = async () => {
    const list = await loadProjectsList();
    if (list.length === 0) {
      toast.error('Join or create a project first to add tasks.');
      return;
    }
    setEditingTask(null);
    reset({
      projectId: filters.projectId || list[0]?._id || '',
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

  const openEditModal = async (task) => {
    await loadProjectsList();
    setEditingTask(task);
    reset({
      projectId: task.projectId?._id || task.projectId || '',
      title: task.title || '',
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority || 'Medium',
      status: task.status || 'Todo',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      labels: task.labels?.join(', ') || '',
    });
    setModalOpen(true);
  };

  const onSubmitTask = async (values) => {
    const labels = values.labels
      ? values.labels
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean)
      : [];

    try {
      if (editingTask) {
        const payload = {
          title: values.title,
          description: values.description || '',
          priority: values.priority,
          status: values.status,
          dueDate: values.dueDate || null,
          labels,
        };
        if (canAssignOthers) {
          payload.assignedTo = values.assignedTo || null;
        }
        const { data } = await api.put(`/tasks/${editingTask._id}`, payload);
        const updated = data.data.task;
        invalidatePrefix('tasks:');
        invalidatePrefix('dashboard');
        setTasks((prev) => prev.map((t) => (t._id === editingTask._id ? updated : t)));
        toast.success('Task updated');
        setModalOpen(false);
        fetchTasks({ silent: true });
        return;
      }

      const { data } = await api.post('/tasks', {
        projectId: values.projectId,
        title: values.title,
        description: values.description || '',
        assignedTo: values.assignedTo || null,
        priority: values.priority,
        status: values.status,
        dueDate: values.dueDate || undefined,
        labels,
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
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? data.data.task : t))
      );
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      setTasks(previous);
      toast.error(err.message);
    }
  };

  const handleInlinePriorityChange = async (task, newPriority) => {
    if (task.priority === newPriority) return;
    const previous = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === task._id ? { ...t, priority: newPriority } : t))
    );
    try {
      const { data } = await api.put(`/tasks/${task._id}`, { priority: newPriority });
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? data.data.task : t))
      );
      toast.success(`Priority set to ${newPriority}`);
    } catch (err) {
      setTasks(previous);
      toast.error(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    const previous = tasks;
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
    try {
      await api.delete(`/tasks/${taskId}`);
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      setPagination((prev) => ({ ...prev, total: Math.max(0, (prev.total || 1) - 1) }));
      toast.success('Task deleted');
    } catch (err) {
      setTasks(previous);
      toast.error(err.message);
    }
  };

  const handleTaskDrop = async (targetStatus) => {
    if (!draggedTaskId) return;
    const targetTask = tasks.find((t) => t._id === draggedTaskId);
    setDraggedTaskId(null);
    if (!targetTask || targetTask.status === targetStatus) return;
    await handleInlineStatusChange(targetTask, targetStatus);
  };

  const updateFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  const visibleTasks = tasks.filter((t) => {
    if (quickTab === 'open') return t.status !== 'Completed' && t.status !== 'Cancelled';
    if (quickTab === 'overdue') return isOverdue(t);
    if (quickTab === 'completed') return t.status === 'Completed';
    return true;
  });

  const overdueCount = tasks.filter(isOverdue).length;
  const openCount = tasks.filter((t) => t.status !== 'Completed' && t.status !== 'Cancelled').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;

  return (
    <div className="space-y-5">
      {/* Header + View Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-peacock">My Tasks</h1>
          <p className="text-sm text-spruce">
            Manage tasks assigned to you or created by you without an assignee.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-arctic bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list' ? 'bg-peacock text-lace' : 'text-spruce hover:bg-arctic/40'
              }`}
            >
              <ListIcon className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'board' ? 'bg-peacock text-lace' : 'text-spruce hover:bg-arctic/40'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" /> Add Task
          </Button>
        </div>
      </div>

      {/* Quick Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: `All (${tasks.length})` },
          { id: 'open', label: `Open (${openCount})` },
          { id: 'overdue', label: `Overdue (${overdueCount})`, alert: overdueCount > 0 },
          { id: 'completed', label: `Completed (${completedCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setQuickTab(tab.id)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              quickTab === tab.id
                ? tab.alert
                  ? 'bg-ballet text-peacock shadow-xs'
                  : 'bg-peacock text-lace shadow-xs'
                : tab.alert
                ? 'bg-bubblegum/70 text-peacock hover:bg-ballet/80'
                : 'border border-arctic bg-white text-spruce hover:bg-arctic/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search tasks or labels..."
            className="w-full rounded-lg border border-arctic bg-white py-2 pr-3 pl-9 text-sm text-peacock focus:border-sapphire focus:outline-none"
          />
        </div>
        <select
          value={filters.projectId}
          onChange={(e) => updateFilter('projectId', e.target.value)}
          className="rounded-lg border border-arctic bg-white px-3 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="rounded-lg border border-arctic bg-white px-3 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
        >
          <option value="">All Statuses</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => updateFilter('priority', e.target.value)}
          className="rounded-lg border border-arctic bg-white px-3 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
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
          className="rounded-lg border border-arctic bg-white px-3 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
        >
          <option value="dueDate:asc">Due Date (Earliest)</option>
          <option value="dueDate:desc">Due Date (Latest)</option>
          <option value="createdAt:desc">Newest First</option>
          <option value="priority:desc">Priority</option>
        </select>
      </div>

      {/* Tasks List or Kanban */}
      {loading ? (
        <LoadingState message="Loading your tasks..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchTasks()} />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description="No tasks match the current view or filters."
          action={<Button onClick={openCreateModal}>Add Task</Button>}
        />
      ) : viewMode === 'list' ? (
        <div className="overflow-x-auto rounded-xl border border-arctic bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-arctic bg-arctic/35 text-xs uppercase text-spruce">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-arctic/50">
              {visibleTasks.map((task) => {
                const overdue = isOverdue(task);
                const canDelete =
                  canAssignOthers || task.createdBy?._id === user?.id;

                return (
                  <tr key={task._id} className="transition hover:bg-lace/30">
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/tasks/${task._id}`}
                          className="font-semibold text-peacock hover:text-spruce hover:underline"
                        >
                          {task.title}
                        </Link>
                        {overdue && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-ballet/80 px-2 py-0.5 text-[10px] font-bold text-peacock">
                            <AlertTriangle className="h-3 w-3" /> Overdue
                          </span>
                        )}
                      </div>
                      {task.labels?.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {task.labels.slice(0, 3).map((label) => (
                            <span
                              key={label}
                              className="rounded bg-lace px-1.5 py-0.5 text-[10px] font-medium text-peacock"
                            >
                              #{label}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {task.projectId?._id ? (
                        <Link
                          to={`/projects/${task.projectId._id}`}
                          className="text-xs font-medium text-spruce hover:text-peacock hover:underline"
                        >
                          {task.projectId.name}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={task.priority}
                        onChange={(e) => handleInlinePriorityChange(task, e.target.value)}
                        aria-label={`Change priority for ${task.title}`}
                        className="rounded-lg border border-arctic bg-white px-2 py-1 text-xs font-semibold text-peacock focus:border-sapphire focus:outline-none"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={task.status}
                        onChange={(e) => handleInlineStatusChange(task, e.target.value)}
                        aria-label={`Change status for ${task.title}`}
                        className="rounded-lg border border-arctic bg-white px-2 py-1 text-xs font-semibold text-peacock focus:border-sapphire focus:outline-none"
                      >
                        {TASK_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-spruce">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCommentsTask(task)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-spruce hover:bg-arctic/50 hover:text-peacock"
                          title="View & add comments"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>{task.commentCount || 0}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          className="cursor-pointer rounded-lg p-1.5 text-spruce hover:bg-arctic/50 hover:text-peacock"
                          title="Edit task"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task._id)}
                            className="cursor-pointer rounded-lg p-1.5 text-spruce hover:bg-bubblegum/70 hover:text-peacock"
                            title="Delete task"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {TASK_STATUSES.map((columnStatus) => {
            const colTasks = visibleTasks.filter((t) => t.status === columnStatus);
            return (
              <div
                key={columnStatus}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleTaskDrop(columnStatus)}
                className={`flex min-h-[260px] flex-col rounded-xl border border-arctic border-t-4 ${COLUMN_ACCENTS[columnStatus]} bg-white/85 p-3 shadow-xs`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-peacock">
                    {columnStatus}
                  </span>
                  <span className="rounded-full bg-arctic/60 px-2 py-0.5 text-xs font-bold text-peacock">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {colTasks.map((task) => (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={() => setDraggedTaskId(task._id)}
                      onDragEnd={() => setDraggedTaskId(null)}
                      className={`cursor-grab rounded-xl border border-arctic/80 bg-white p-3 shadow-xs transition hover:border-sapphire hover:shadow-sm active:cursor-grabbing ${
                        draggedTaskId === task._id ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <Link
                          to={`/tasks/${task._id}`}
                          className="text-xs font-bold text-peacock hover:text-spruce hover:underline"
                        >
                          {task.title}
                        </Link>
                        <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </div>
                      <p className="mt-1 truncate text-[11px] font-medium text-spruce">
                        {task.projectId?.name}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                        <Badge label={task.priority} />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCommentsTask(task)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-spruce hover:bg-arctic/50 hover:text-peacock"
                            title="Comments"
                          >
                            <MessageSquare className="h-3 w-3" />
                            {task.commentCount || 0}
                          </button>
                          {task.dueDate && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-spruce">
                              <Calendar className="h-3 w-3" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'list' && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-spruce">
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

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Add Task'}
      >
        <form onSubmit={handleSubmit(onSubmitTask)} className="space-y-4">
          {!editingTask && (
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
                <p className="mt-1 text-xs font-medium text-[#b93c23]">
                  {errors.projectId.message}
                </p>
              )}
            </div>
          )}

          <Input label="Title" error={errors.title?.message} {...register('title')} />

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-peacock">Description</label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-arctic px-3.5 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              {editingTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>

      <TaskCommentsModal
        task={commentsTask}
        onClose={() => setCommentsTask(null)}
        onCommentAdded={(taskId) => {
          invalidatePrefix('tasks:');
          setTasks((prev) =>
            prev.map((t) =>
              t._id === taskId ? { ...t, commentCount: (t.commentCount || 0) + 1 } : t
            )
          );
        }}
      />
    </div>
  );
}
