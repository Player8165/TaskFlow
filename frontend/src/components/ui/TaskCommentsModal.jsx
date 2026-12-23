import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from './Modal';
import Avatar from './Avatar';
import Button from './Button';
import { LoadingState } from './StateViews';

export default function TaskCommentsModal({ task, onClose, onCommentAdded }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!task?._id) return;
    let active = true;
    setLoading(true);
    setComments([]);
    api
      .get(`/tasks/${task._id}/comments`)
      .then((res) => {
        if (active) setComments(res.data.data.comments || []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || 'Failed to load comments');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [task?._id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !task?._id) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/tasks/${task._id}/comments`, {
        content: commentText.trim(),
      });
      setComments((prev) => [...prev, data.data.comment]);
      setCommentText('');
      onCommentAdded?.(task._id);
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title={task ? `Comments — ${task.title}` : 'Comments'}
    >
      <div className="space-y-4">
        <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {loading ? (
            <LoadingState message="Loading comments..." />
          ) : comments.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No comments yet. Start the discussion below.
            </p>
          ) : (
            comments.map((c) => (
              <div key={c._id} className="rounded-xl border border-arctic/60 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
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

        <form onSubmit={handleSubmit} className="flex gap-2 border-t border-arctic/60 pt-3">
          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 rounded-xl border border-arctic px-3.5 py-2 text-sm text-peacock focus:border-sapphire focus:outline-none"
          />
          <Button type="submit" loading={submitting} disabled={!commentText.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </Modal>
  );
}
