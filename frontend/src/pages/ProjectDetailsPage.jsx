import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, UserPlus, UserMinus, ArrowLeft, LayoutGrid, List as ListIcon, Search, GripVertical, Clock, RefreshCw, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { invalidatePrefix } from '../utils/cache';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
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
  const [viewMode, setViewMode] = useState('list');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [commentsTask, setCommentsTask] = useState(null);
  const [activity, setActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityActionFilter, setActivityActionFilter] = useState('');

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

  const loadActivity = useCallback(
    async (actionFilter = activityActionFilter) => {
      setActivityLoading(true);
      try {
        const params = { limit: 60 };
        if (actionFilter) params.action = actionFilter;
        const { data } = await api.get(`/projects/${id}/activity`, { params });
        setActivity(data.data.activity || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setActivityLoading(false);
      }
    },
    [id, activityActionFilter]
  );

  useEffect(() => {
    if (viewMode === 'activity') {
      loadActivity();
    }
  }, [viewMode, loadActivity]);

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
      // Reflect backend unassignment of open tasks immediately
      setTasks((prev) =>
        prev.map((t) =>
          t.assignedTo?._id === memberId && t.status !== 'Completed'
            ? { ...t, assignedTo: null }
            : t
        )
      );
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onCreateTask = async (values) => {
    try {
      const { data } = await api.post('/tasks', {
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
      setTasks((prev) => [data.data.task, ...prev]);
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      toast.success('Task created');
      setTaskModalOpen(false);
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleTaskDrop = async (targetStatus) => {
    if (!draggedTaskId) return;
    const targetTask = tasks.find((t) => t._id === draggedTaskId);
    setDraggedTaskId(null);

    if (!targetTask || targetTask.status === targetStatus) return;

    const previousTasks = tasks;
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t._id === targetTask._id ? { ...t, status: targetStatus } : t))
    );

    try {
      const { data } = await api.patch(`/tasks/${targetTask._id}/status`, {
        status: targetStatus,
      });
      setTasks((prev) =>
        prev.map((t) => (t._id === targetTask._id ? data.data.task : t))
      );
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      toast.success(`Moved to ${targetStatus}`);
    } catch (err) {
      // Rollback optimistic update on API failure
      setTasks(previousTasks);
      toast.error(err.message || 'Could not update task status');
    }
  };

  if (loading) return <LoadingState message="Loading project..." />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const availableUsers = allUsers.filter(
    (u) => !project.members.some((m) => m._id === u._id)
  );

  const filteredTasks = tasks.filter((t) => {
    const q = taskSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.labels || []).some((l) => l.toLowerCase().includes(q));
    const matchesPriority = !taskPriorityFilter || t.priority === taskPriorityFilter;
    return matchesSearch && matchesPriority;
  });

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
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>
                Owner: <span className="font-medium text-slate-700">{project.owner?.name}</span>
              </span>
              <span>
                Start:{' '}
                <span className="font-medium text-slate-700">
                  {project.startDate ? new Date(project.startDate).toLocaleDateString() : '—'}
                </span>
              </span>
              <span>
                Due:{' '}
                <span className="font-medium text-slate-700">
                  {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : '—'}
                </span>
              </span>
            </div>
          </div>
          <Button onClick={() => setTaskModalOpen(true)}>
            <Plus className="h-4 w-4" /> Add Task
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Tasks List / Kanban Board */}
        <div className={viewMode === 'board' ? 'space-y-4 lg:col-span-3' : 'space-y-4 lg:col-span-2'}>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-lg font-bold text-peacock">
              {viewMode === 'activity'
                ? `Project Activity (${activity.length})`
                : `Tasks (${filteredTasks.length}${
                    filteredTasks.length !== tasks.length ? ` of ${tasks.length}` : ''
                  })`}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {viewMode === 'activity' ? (
                <>
                  <select
                    value={activityActionFilter}
                    onChange={(e) => setActivityActionFilter(e.target.value)}
                    className="rounded-lg border border-arctic bg-white px-2.5 py-1.5 text-xs text-peacock focus:border-sapphire focus:outline-none"
                  >
                    <option value="">All Actions</option>
                    <option value="TASK_CREATED">Task Created</option>
                    <option value="STATUS_CHANGED">Status Changed</option>
                    <option value="PRIORITY_CHANGED">Priority Changed</option>
                    <option value="TASK_ASSIGNED">Task Assigned</option>
                    <option value="TASK_UPDATED">Task Updated</option>
                    <option value="COMMENT_ADDED">Comment Added</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => loadActivity()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-arctic bg-white px-2.5 py-1.5 text-xs font-semibold text-spruce hover:bg-arctic/40"
                    title="Refresh activity"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${activityLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </>
              ) : (
                <>
                  <div className="relative w-full sm:w-auto">
                    <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      value={taskSearch}
                      onChange={(e) => setTaskSearch(e.target.value)}
                      placeholder="Filter tasks..."
                      className="w-full rounded-lg border border-arctic bg-white py-1.5 pr-2.5 pl-8 text-xs text-peacock focus:border-sapphire focus:outline-none sm:w-48"
                    />
                  </div>
                  <select
                    value={taskPriorityFilter}
                    onChange={(e) => setTaskPriorityFilter(e.target.value)}
                    className="rounded-lg border border-arctic bg-white px-2.5 py-1.5 text-xs text-peacock focus:border-sapphire focus:outline-none"
                  >
                    <option value="">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </>
              )}
              <div className="inline-flex rounded-lg border border-arctic bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    viewMode === 'list'
                      ? 'bg-peacock text-lace'
                      : 'text-spruce hover:bg-arctic/40'
                  }`}
                >
                  <ListIcon className="h-3.5 w-3.5" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('board')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    viewMode === 'board'
                      ? 'bg-peacock text-lace'
                      : 'text-spruce hover:bg-arctic/40'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" /> Kanban
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('activity')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    viewMode === 'activity'
                      ? 'bg-peacock text-lace'
                      : 'text-spruce hover:bg-arctic/40'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" /> Activity
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'activity' ? (
            activityLoading && activity.length === 0 ? (
              <LoadingState message="Loading project activity..." />
            ) : activity.length === 0 ? (
              <EmptyState
                title="No project activity yet"
                description="Creating, updating, assigning, or commenting on tasks will appear here."
              />
            ) : (
              <div className="rounded-xl border border-arctic bg-white p-5 shadow-xs">
                <ol className="space-y-4 border-l-2 border-arctic pl-4">
                  {activity.map((item) => (
                    <li key={item._id} className="flex items-start gap-3">
                      <Avatar src={item.actor?.avatar} name={item.actor?.name} size="sm" />
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="font-semibold text-peacock">
                          {item.actor?.name || 'System'}{' '}
                          <span className="font-normal text-spruce">
                            {item.action.toLowerCase().replace(/_/g, ' ')}
                          </span>{' '}
                          {item.taskId?._id ? (
                            <Link
                              to={`/tasks/${item.taskId._id}`}
                              className="font-semibold text-peacock underline decoration-sapphire underline-offset-2 hover:text-spruce"
                            >
                              {item.taskId.title}
                            </Link>
                          ) : (
                            <span className="font-medium text-spruce">
                              {item.metadata?.title || 'a task'}
                            </span>
                          )}
                        </p>
                        {item.metadata?.from && item.metadata?.to && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <Badge label={item.metadata.from} />
                            <span>→</span>
                            <Badge label={item.metadata.to} />
                          </div>
                        )}
                        <p className="mt-1 text-[11px] text-slate-400">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              title="No tasks yet"
              description={
                tasks.length === 0
                  ? 'Create the first task for this project.'
                  : 'No tasks match your current filter.'
              }
              action={
                tasks.length === 0 ? (
                  <Button onClick={() => setTaskModalOpen(true)}>Create Task</Button>
                ) : null
              }
            />
          ) : viewMode === 'list' ? (
            <div className="divide-y divide-arctic/70 rounded-xl border border-arctic bg-white shadow-xs">
              {filteredTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-col justify-between gap-2 p-4 transition hover:bg-lace/35 sm:flex-row sm:items-center"
                >
                  <Link to={`/tasks/${task._id}`} className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-peacock hover:underline">{task.title}</p>
                    <p className="mt-0.5 text-xs text-spruce">
                      Assignee: {task.assignedTo?.name || 'Unassigned'}
                      {task.dueDate && ` • Due ${new Date(task.dueDate).toLocaleDateString()}`}
                    </p>
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCommentsTask(task)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-arctic bg-white px-2 py-1 text-xs font-semibold text-spruce hover:bg-arctic/40 hover:text-peacock"
                      title="View & add comments"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{task.commentCount || 0}</span>
                    </button>
                    <Badge label={task.priority} />
                    <Badge label={task.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
              {TASK_STATUSES.map((columnStatus) => {
                const colTasks = filteredTasks.filter((t) => t.status === columnStatus);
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
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                            <Badge label={task.priority} />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setCommentsTask(task)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-spruce hover:bg-arctic/50 hover:text-peacock"
                                title="View & add comments"
                              >
                                <MessageSquare className="h-3 w-3" />
                                {task.commentCount || 0}
                              </button>
                              <span className="text-[11px] font-medium text-spruce">
                                {task.assignedTo?.name || 'Unassigned'}
                              </span>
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
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar src={member.avatar} name={member.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{member.name}</p>
                      <p className="truncate text-xs text-slate-500">{member.email}</p>
                    </div>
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Assign To</label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                {...register('assignedTo')}
              >
                <option value="">Unassigned</option>
                {(canManage
                  ? project.members
                  : project.members.filter((m) => m._id === user?.id)
                ).map((m) => (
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