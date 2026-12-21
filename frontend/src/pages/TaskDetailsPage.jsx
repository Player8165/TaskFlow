import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Send, Trash2, Clock, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { invalidatePrefix } from '../utils/cache';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import { LoadingState, ErrorState } from '../components/ui/StateViews';

const editTaskSchema = z.object({
  title: z.string().trim().min(2, 'Task title must be at least 2 characters'),
  description: z.string().trim().optional(),
  assignedTo: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled']),
  dueDate: z.string().optional(),
  labels: z.string().optional(),
});

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [task, setTask] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [comments, setComments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(editTaskSchema) });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [taskRes, commentsRes, activityRes] = await Promise.all([
        api.get(`/tasks/${id}`),
        api.get(`/tasks/${id}/comments`),
        api.get(`/tasks/${id}/activity`),
      ]);
      const loadedTask = taskRes.data.data.task;
      setTask(loadedTask);
      setComments(commentsRes.data.data.comments);
      setActivity(activityRes.data.data.activity);

      if (loadedTask.projectId?._id) {
        const projRes = await api.get(`/projects/${loadedTask.projectId._id}`);
        setProjectMembers(projRes.data.data.project?.members || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openEditModal = () => {
    if (!task) return;
    reset({
      title: task.title || '',
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority || 'Medium',
      status: task.status || 'Todo',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      labels: task.labels?.join(', ') || '',
    });
    setEditModalOpen(true);
  };

  const onSaveTask = async (values) => {
    try {
      const payload = {
        title: values.title,
        description: values.description || '',
        priority: values.priority,
        status: values.status,
        dueDate: values.dueDate || null,
        labels: values.labels
          ? values.labels
              .split(',')
              .map((l) => l.trim())
              .filter(Boolean)
          : [],
      };

      if (user?.role === 'Admin' || user?.role === 'Manager') {
        payload.assignedTo = values.assignedTo || null;
      }

      const { data } = await api.put(`/tasks/${id}`, payload);
      setTask(data.data.task);
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      toast.success('Task updated');
      setEditModalOpen(false);
      const activityRes = await api.get(`/tasks/${id}/activity`);
      setActivity(activityRes.data.data.activity);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const { data } = await api.patch(`/tasks/${id}/status`, { status: newStatus });
      setTask(data.data.task);
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      toast.success(`Status updated to ${newStatus}`);
      const activityRes = await api.get(`/tasks/${id}/activity`);
      setActivity(activityRes.data.data.activity);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePriorityChange = async (newPriority) => {
    try {
      const { data } = await api.put(`/tasks/${id}`, { priority: newPriority });
      setTask(data.data.task);
      toast.success(`Priority set to ${newPriority}`);
      const activityRes = await api.get(`/tasks/${id}/activity`);
      setActivity(activityRes.data.data.activity);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const { data } = await api.post(`/tasks/${id}/comments`, { content: commentText.trim() });
      setComments((prev) => [...prev, data.data.comment]);
      setCommentText('');
      const activityRes = await api.get(`/tasks/${id}/activity`);
      setActivity(activityRes.data.data.activity);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      invalidatePrefix('tasks:');
      invalidatePrefix('dashboard');
      toast.success('Task deleted');
      navigate(`/projects/${task.projectId._id}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingState message="Loading task details..." />;
  if (error) return <ErrorState message={error} onRetry={loadAll} />;

  const canManageUsers = user?.role === 'Admin' || user?.role === 'Manager';
  const canEdit =
    canManageUsers ||
    task.assignedTo?._id === user?.id ||
    task.createdBy?._id === user?.id;
  const canDelete = canManageUsers || task.createdBy?._id === user?.id;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/projects/${task.projectId?._id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-spruce hover:text-peacock"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {task.projectId?.name}
        </Link>
        <div className="flex items-center gap-2">
          {canEdit && (
            <Button variant="secondary" size="sm" onClick={openEditModal}>
              <Edit className="h-4 w-4" /> Edit Task
            </Button>
          )}
          {canDelete && (
            <Button variant="danger" size="sm" onClick={handleDeleteTask}>
              <Trash2 className="h-4 w-4" /> Delete Task
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Task & Comments */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-arctic bg-white p-6 shadow-xs">
            <h1 className="text-xl font-bold text-peacock">{task.title}</h1>
            <p className="mt-3 whitespace-pre-wrap text-sm text-spruce">
              {task.description || 'No description provided.'}
            </p>

            {task.labels?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {task.labels.map((label) => (
                  <span
                    key={label}
                    className="rounded-full bg-lace px-2.5 py-0.5 text-xs font-medium text-peacock ring-1 ring-sage/50"
                  >
                    #{label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-arctic/60 pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-spruce">Status</label>
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={!canEdit}
                  className="w-full rounded-lg border border-arctic bg-white px-3 py-2 text-sm text-peacock disabled:bg-slate-50"
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-spruce">Priority</label>
                <select
                  value={task.priority}
                  onChange={(e) => handlePriorityChange(e.target.value)}
                  disabled={!canEdit}
                  className="w-full rounded-lg border border-arctic bg-white px-3 py-2 text-sm text-peacock disabled:bg-slate-50"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-6 text-xs text-spruce">
              <span>
                Assigned to:{' '}
                <strong className="text-peacock">{task.assignedTo?.name || 'Unassigned'}</strong>
              </span>
              <span>
                Created by: <strong className="text-peacock">{task.createdBy?.name}</strong>
              </span>
              {task.dueDate && (
                <span>
                  Due:{' '}
                  <strong className="text-peacock">
                    {new Date(task.dueDate).toLocaleDateString()}
                  </strong>
                </span>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <div className="rounded-2xl border border-arctic bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-base font-bold text-peacock">
              Comments ({comments.length})
            </h2>

            <div className="mb-4 space-y-3">
              {comments.length === 0 ? (
                <p className="text-sm text-slate-400">No comments yet. Start the discussion.</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="rounded-xl border border-arctic/60 bg-slate-50 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Avatar src={c.author?.avatar} name={c.author?.name} size="xs" />
                        <span className="font-semibold text-peacock">{c.author?.name}</span>
                      </div>
                      <span className="text-slate-400">
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 pl-8 text-sm text-spruce">{c.content}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-xl border border-arctic px-3.5 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
              />
              <Button type="submit" loading={submittingComment} disabled={!commentText.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Read-Only Activity History */}
        <div className="rounded-2xl border border-arctic bg-white p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-peacock">
            <Clock className="h-4 w-4 text-sapphire" /> Activity History
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-400">No recorded activity yet.</p>
          ) : (
            <ol className="space-y-4 border-l-2 border-arctic pl-4">
              {activity.map((item) => (
                <li key={item._id} className="text-xs">
                  <p className="font-semibold text-peacock">
                    {item.actor?.name}{' '}
                    <span className="font-normal text-spruce">
                      {item.action.toLowerCase().replace(/_/g, ' ')}
                    </span>
                  </p>
                  {item.metadata?.from && item.metadata?.to && (
                    <div className="mt-1 flex items-center gap-1.5">
                      <Badge label={item.metadata.from} />
                      <span>→</span>
                      <Badge label={item.metadata.to} />
                    </div>
                  )}
                  <p className="mt-1 text-slate-400">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Edit Task Modal */}
      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Task">
        <form onSubmit={handleSubmit(onSaveTask)} className="space-y-4">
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
                className="w-full rounded-xl border border-arctic px-3 py-2 text-sm text-peacock"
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
                className="w-full rounded-xl border border-arctic px-3 py-2 text-sm text-peacock"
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
            {canManageUsers && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-peacock">
                  Assign To
                </label>
                <select
                  className="w-full rounded-xl border border-arctic px-3 py-2 text-sm text-peacock"
                  {...register('assignedTo')}
                >
                  <option value="">Unassigned</option>
                  {projectMembers.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <Input label="Due Date" type="date" {...register('dueDate')} />
          </div>
          <Input
            label="Labels (comma-separated)"
            placeholder="frontend, bug, urgent"
            {...register('labels')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
