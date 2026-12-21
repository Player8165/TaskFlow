import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Trash2, Edit, Users, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { getCached, setCached, invalidatePrefix } from '../utils/cache';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import { LoadingState, EmptyState, ErrorState } from '../components/ui/StateViews';

const projectSchema = z.object({
  name: z.string().trim().min(2, 'Project name must be at least 2 characters'),
  description: z.string().trim().optional(),
  status: z.enum(['Active', 'On Hold', 'Completed', 'Archived']),
  startDate: z.string().optional(),
  dueDate: z.string().optional(),
});

export default function ProjectsPage() {
  const { user } = useSelector((state) => state.auth);
  const canManage = user?.role === 'Admin' || user?.role === 'Manager';

  const initialCache = getCached('projects:1::');

  const [projects, setProjects] = useState(initialCache?.projects || []);
  const [pagination, setPagination] = useState(initialCache?.pagination || { page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!initialCache);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [membersModalProject, setMembersModalProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: '', description: '', status: 'Active', startDate: '', dueDate: '' },
  });

  const fetchProjects = useCallback(async () => {
    const key = `projects:${page}:${status}:${search.trim()}`;
    const cached = getCached(key);
    if (cached) {
      setProjects(cached.projects);
      setPagination(cached.pagination);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const params = { page, limit: 9 };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const { data } = await api.get('/projects', { params });
      setProjects(data.data.projects);
      setPagination(data.data.pagination);
      setCached(key, data.data);
    } catch (err) {
      if (!cached) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    if (!search.trim()) {
      fetchProjects();
      return;
    }
    const timer = setTimeout(fetchProjects, 250);
    return () => clearTimeout(timer);
  }, [fetchProjects, search]);

  useEffect(() => {
    if (!canManage) return;
    api
      .get('/users')
      .then((res) => setAllUsers(res.data.data.users || []))
      .catch(() => {});
  }, [canManage]);

  const openCreateModal = () => {
    setEditingProject(null);
    setSelectedMembers(user?.id ? [user.id] : []);
    reset({ name: '', description: '', status: 'Active', startDate: '', dueDate: '' });
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setSelectedMembers((project.members || []).map((m) => m._id || m));
    reset({
      name: project.name,
      description: project.description || '',
      status: project.status,
      startDate: project.startDate ? project.startDate.slice(0, 10) : '',
      dueDate: project.dueDate ? project.dueDate.slice(0, 10) : '',
    });
    setModalOpen(true);
  };

  const toggleMember = (memberId) => {
    if (editingProject?.owner?._id === memberId) return;
    setSelectedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      members: selectedMembers,
      startDate: values.startDate || undefined,
      dueDate: values.dueDate || undefined,
    };

    try {
      if (editingProject) {
        const { data } = await api.put(`/projects/${editingProject._id}`, payload);
        setProjects((prev) =>
          prev.map((p) => (p._id === editingProject._id ? data.data.project : p))
        );
        toast.success('Project updated');
      } else {
        const { data } = await api.post('/projects', payload);
        setProjects((prev) => [data.data.project, ...prev]);
        toast.success('Project created');
      }
      invalidatePrefix('projects:');
      invalidatePrefix('dashboard');
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Delete this project and all of its tasks? This cannot be undone.')) return;
    try {
      await api.delete(`/projects/${projectId}`);
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
      setPagination((prev) => ({
        ...prev,
        total: Math.max(0, (prev.total || 1) - 1),
      }));
      invalidatePrefix('projects:');
      invalidatePrefix('dashboard');
      toast.success('Project deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500">Manage team initiatives and track progress.</p>
        </div>
        {canManage && (
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" /> New Project
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="On Hold">On Hold</option>
          <option value="Completed">Completed</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingState message="Loading projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Try adjusting your filters or create a new project to get started."
          action={canManage && <Button onClick={openCreateModal}>Create Project</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const isOwnerOrAdmin =
                user?.role === 'Admin' || project.owner?._id === user?.id;

              return (
                <div
                  key={project._id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/projects/${project._id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {project.name}
                      </Link>
                      <Badge label={project.status} />
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {project.description || 'No description provided.'}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-spruce">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-sapphire" />
                        Start:{' '}
                        <strong className="text-peacock">
                          {project.startDate
                            ? new Date(project.startDate).toLocaleDateString()
                            : '—'}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-ballet" />
                        Due:{' '}
                        <strong className="text-peacock">
                          {project.dueDate
                            ? new Date(project.dueDate).toLocaleDateString()
                            : '—'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => setMembersModalProject(project)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left transition hover:bg-arctic/40 hover:text-peacock"
                      title="View project members"
                    >
                      <span className="flex items-center -space-x-1.5">
                        {(project.members || []).slice(0, 4).map((m) => (
                          <Avatar
                            key={m._id}
                            src={m.avatar}
                            name={m.name}
                            size="xs"
                            previewable={false}
                            className="ring-white"
                          />
                        ))}
                      </span>
                      <span className="flex items-center gap-1 font-medium text-spruce">
                        <Users className="h-3.5 w-3.5" />
                        {project.members?.length || 0}{' '}
                        {(project.members?.length || 0) === 1 ? 'member' : 'members'}
                      </span>
                    </button>
                    <div className="flex items-center gap-2">
                      {isOwnerOrAdmin && (
                        <>
                          <button
                            onClick={() => openEditModal(project)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                            title="Edit project"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(project._id)}
                            className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Delete project"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Edit Project' : 'Create Project'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Project Name" error={errors.name?.message} {...register('name')} />
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              {...register('description')}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              {...register('status')}
            >
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Start Date" type="date" {...register('startDate')} />
            <Input label="Due Date" type="date" {...register('dueDate')} />
          </div>
          {canManage && allUsers.length > 0 && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-peacock">
                Project Members ({selectedMembers.length})
              </label>
              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-arctic bg-slate-50 p-2.5">
                {allUsers.map((u) => {
                  const isOwner = editingProject?.owner?._id === u._id;
                  const checked = selectedMembers.includes(u._id) || isOwner;
                  return (
                    <label
                      key={u._id}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={isOwner}
                          onChange={() => toggleMember(u._id)}
                          className="h-4 w-4 accent-spruce"
                        />
                        <Avatar src={u.avatar} name={u.name} size="xs" />
                        <span className="truncate font-medium text-peacock">{u.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-spruce">
                        {isOwner ? 'Owner' : u.role}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editingProject ? 'Save Changes' : 'Create Project'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Project Members Modal (visible to Admin, Manager & Member) */}
      <Modal
        isOpen={Boolean(membersModalProject)}
        onClose={() => setMembersModalProject(null)}
        title={
          membersModalProject
            ? `${membersModalProject.name} — Members (${membersModalProject.members?.length || 0})`
            : 'Project Members'
        }
      >
        <ul className="divide-y divide-arctic/60">
          {(membersModalProject?.members || []).map((member) => {
            const isOwner = membersModalProject?.owner?._id === member._id;
            return (
              <li key={member._id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar src={member.avatar} name={member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-peacock">
                      {member.name}
                      {isOwner && (
                        <span className="ml-1.5 rounded bg-lace px-1.5 py-0.5 text-[10px] font-bold text-peacock">
                          Owner
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-spruce">{member.email}</p>
                  </div>
                </div>
                <Badge label={member.role} />
              </li>
            );
          })}
        </ul>
      </Modal>
    </div>
  );
}