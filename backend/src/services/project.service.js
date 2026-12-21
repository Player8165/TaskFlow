import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const POPULATE_FIELDS = [
  { path: 'owner', select: 'name email role avatar' },
  { path: 'members', select: 'name email role avatar' },
];

const ensureCanManageProject = (project, user) => {
  if (user.role === 'Admin') return;
  if (user.role === 'Manager' && project.owner.equals(user._id)) return;
  throw new AppError('You do not have permission to modify this project.', 403);
};

const ensureCanAccessProject = (project, user) => {
  if (user.role === 'Admin') return;
  const isOwner = project.owner._id
    ? project.owner._id.equals(user._id)
    : project.owner.equals(user._id);
  const isMember = project.members.some((m) =>
    m._id ? m._id.equals(user._id) : m.equals(user._id)
  );
  if (!isOwner && !isMember) {
    throw new AppError('You do not have access to this project.', 403);
  }
};

export const createProject = async (data, user) => {
  // Verify all supplied member IDs exist
  if (data.members?.length) {
    const validCount = await User.countDocuments({ _id: { $in: data.members } });
    if (validCount !== new Set(data.members).size) {
      throw new AppError('One or more selected members do not exist.', 400);
    }
  }

  const project = await Project.create({
    ...data,
    owner: user._id,
    members: Array.from(new Set([...(data.members || []), user._id.toString()])),
  });

  return project.populate(POPULATE_FIELDS);
};

export const listProjects = async (query, user) => {
  const { search, status, page, limit } = query;
  const filter = {};

  // Non-admins only see projects they own or belong to
  if (user.role !== 'Admin') {
    filter.$or = [{ owner: user._id }, { members: user._id }];
  }

  if (status) filter.status = status;
  if (search) {
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      },
    ];
  }

  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return {
    projects,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getProjectById = async (projectId, user) => {
  const project = await Project.findById(projectId).populate(POPULATE_FIELDS);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  ensureCanAccessProject(project, user);
  return project;
};

export const updateProject = async (projectId, updates, user) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  ensureCanManageProject(project, user);

  Object.assign(project, updates);
  await project.save();

  return project.populate(POPULATE_FIELDS);
};

export const addProjectMember = async (projectId, userId, currentUser) => {
  const [project, targetUser] = await Promise.all([
    Project.findById(projectId),
    User.findById(userId),
  ]);

  if (!project) throw new AppError('Project not found.', 404);
  if (!targetUser) throw new AppError('User to add does not exist.', 404);

  ensureCanManageProject(project, currentUser);

  if (!project.members.some((m) => m.equals(targetUser._id))) {
    project.members.push(targetUser._id);
    await project.save();
  }

  return project.populate(POPULATE_FIELDS);
};

export const removeProjectMember = async (projectId, userId, currentUser) => {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError('Project not found.', 404);

  ensureCanManageProject(project, currentUser);

  if (project.owner.equals(userId)) {
    throw new AppError('Project owner cannot be removed from the project.', 400);
  }

  project.members = project.members.filter((m) => !m.equals(userId));
  await project.save();

  // Unassign any open tasks in this project assigned to the removed member
  await Task.updateMany(
    { projectId: project._id, assignedTo: userId, status: { $ne: 'Completed' } },
    { $set: { assignedTo: null } }
  );

  return project.populate(POPULATE_FIELDS);
};

export const deleteProject = async (projectId, user) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  ensureCanManageProject(project, user);

  // Safely clean up related tasks, comments, and activity logs
  const tasks = await Task.find({ projectId: project._id }).select('_id');
  const taskIds = tasks.map((t) => t._id);

  if (taskIds.length > 0) {
    await Promise.all([
      Comment.deleteMany({ taskId: { $in: taskIds } }),
      ActivityLog.deleteMany({ taskId: { $in: taskIds } }),
      Task.deleteMany({ projectId: project._id }),
    ]);
  }

  await project.deleteOne();
  return { deletedProjectId: projectId, deletedTasksCount: taskIds.length };
};

export const getProjectActivity = async (projectId, query, user) => {
  const project = await Project.findById(projectId).select('owner members').lean();
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  ensureCanAccessProject(project, user);

  const tasks = await Task.find({ projectId }).select('_id').lean();
  const taskIds = tasks.map((t) => t._id);
  if (taskIds.length === 0) return [];

  const filter = { taskId: { $in: taskIds } };
  if (query.action) {
    filter.action = query.action;
  }

  return ActivityLog.find(filter)
    .populate('actor', 'name email role avatar')
    .populate('taskId', 'title status priority')
    .sort({ timestamp: -1 })
    .limit(query.limit || 50)
    .lean();
};