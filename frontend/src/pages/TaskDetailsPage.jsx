import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, Send, Trash2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { LoadingState, ErrorState } from '../components/ui/StateViews';

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [taskRes, commentsRes, activityRes] = await Promise.all([
        api.get(`/tasks/${id}`),
        api.get(`/tasks/${id}/comments`),
        api.get(`/tasks/${id}/activity`),
      ]);
      setTask(taskRes.data.data.task);
      setComments(commentsRes.data.data.comments);
      setActivity(activityRes.data.data.activity);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStatusChange = async (newStatus) => {
    try {
      const { data } = await api.patch(`/tasks/${id}/status`, { status: newStatus });
      setTask(data.data.task);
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
      toast.success('Task deleted');
      navigate(`/projects/${task.projectId._id}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingState message="Loading task details..." />;
  if (error) return <ErrorState message={error} onRetry={loadAll} />;

  const canDelete =
    user?.role === 'Admin' ||
    user?.role === 'Manager' ||
    task.createdBy?._id === user?.id;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={`/projects/${task.projectId?._id}`}
          className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {task.projectId?.name}
        </Link>
        {canDelete && (
          <Button variant="danger" size="sm" onClick={handleDeleteTask}>
            <Trash2 className="h-4 w-4" /> Delete Task
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Task & Comments */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h1 className="text-xl font-bold text-slate-900">{task.title}</h1>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
              {task.description || 'No description provided.'}
            </p>

            {task.labels?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {task.labels.map((label) => (
                  <span
                    key={label}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                  >
                    #{label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Priority</label>
                <select
                  value={task.priority}
                  onChange={(e) => handlePriorityChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-6 text-xs text-slate-500">
              <span>Assigned to: <strong className="text-slate-700">{task.assignedTo?.name || 'Unassigned'}</strong></span>
              <span>Created by: <strong className="text-slate-700">{task.createdBy?.name}</strong></span>
              {task.dueDate && (
                <span>Due: <strong className="text-slate-700">{new Date(task.dueDate).toLocaleDateString()}</strong></span>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-base font-semibold text-slate-900">
              Comments ({comments.length})
            </h2>

            <div className="mb-4 space-y-3">
              {comments.length === 0 ? (
                <p className="text-sm text-slate-400">No comments yet. Start the discussion.</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="rounded-lg bg-slate-50 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{c.author?.name}</span>
                      <span className="text-slate-400">
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{c.content}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <Button type="submit" loading={submittingComment} disabled={!commentText.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Read-Only Activity History */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <Clock className="h-4 w-4 text-indigo-600" /> Activity History
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-400">No recorded activity yet.</p>
          ) : (
            <ol className="space-y-4 border-l-2 border-slate-200 pl-4">
              {activity.map((item) => (
                <li key={item._id} className="text-xs">
                  <p className="font-medium text-slate-800">
                    {item.actor?.name}{' '}
                    <span className="font-normal text-slate-600">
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
    </div>
  );
}