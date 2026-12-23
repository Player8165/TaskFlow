import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Comment from '../models/Comment.js';
import { AppError } from '../utils/AppError.js';
import { logActivity, getTaskActivity } from './activity.service.js';

const POPULATE_TASK = [
  { path: 'projectId', select: 'name status owner members' },
  { path: 'assignedTo', select: 'name email role avatar' },
  { path: 'createdBy', select: 'name email role avatar' },
];

const isProjectMember = (project, userId) => {
  const idStr = userId.toString();
  return (
    project.owner.toString() === idStr ||
    project.members.some((m) => m.toString() === idStr)
  );
};

const ensureProjectAccess = (project, user) => {
  if (user.role === 'Admin') return;
  if (!isProjectMember(project, user._id)) {
    throw new AppError('You do not have access to this project.', 403);
  }
};

const validateCompletionRules = (currentTask, nextState) => {
  if (nextState.status !== 'Completed') return;

  if (currentTask && currentTask.status === 'Cancelled') {
    throw new AppError(
      'A cancelled task cannot be marked Completed directly. Reopen it first.',
      400
    );
  }

  if (!nextState.assignedTo) {
    throw new AppError('A task must be assigned to a team member before marking Completed.', 400);
  }

  if (!nextState.description || nextState.description.trim().length < 5) {
    throw new AppError(
      'Task must include a description (at least 5 characters) before marking Completed.',
      400
    );
  }
};

export const createTask = async (data, user) => {
  const project = await Project.findById(data.projectId);
  if (!project) throw new AppError('Project not found.', 404);

  ensureProjectAccess(project, user);

  // Prevent assigning to non-members
  if (data.assignedTo && !isProjectMember(project, data.assignedTo)) {
    throw new AppError('Cannot assign task to a user who is not a member of this project.', 400);
  }

  // Members can only assign to themselves or leave unassigned
  if (
    user.role === 'Member' &&
    data.assignedTo &&
    data.assignedTo.toString() !== user._id.toString()
  ) {
    throw new AppError('Only Managers or Admins can assign tasks to other members.', 403);
  }

  validateCompletionRules(null, data);

  const task = await Task.create({
    ...data,
    createdBy: user._id,
  });

  await logActivity({
    actorId: user._id,
    action: 'TASK_CREATED',
    taskId: task._id,
    metadata: { title: task.title, status: task.status, priority: task.priority },
  });

  if (task.assignedTo) {
    await logActivity({
      actorId: user._id,
      action: 'TASK_ASSIGNED',
      taskId: task._id,
      metadata: { assignedTo: task.assignedTo },
    });
  }

  return task.populate(POPULATE_TASK);
};

export const listTasks = async (query, user) => {
  const { search, projectId, assignedTo, mine, status, priority, sortBy, order, page, limit } =
    query;

  const filter = {};

  // Scope tasks to projects the user can access unless Admin
  if (user.role !== 'Admin') {
    const accessibleProjects = await Project.find({
      $or: [{ owner: user._id }, { members: user._id }],
    })
      .select('_id')
      .lean();
    const accessibleIds = accessibleProjects.map((p) => p._id);

    if (projectId) {
      if (!accessibleIds.some((id) => id.equals(projectId))) {
        throw new AppError('You do not have access to this project.', 403);
      }
      filter.projectId = projectId;
    } else {
      filter.projectId = { $in: accessibleIds };
    }
  } else if (projectId) {
    filter.projectId = projectId;
  }

  const andClauses = [];

  if (mine === 'true') {
    andClauses.push({
      $or: [{ assignedTo: user._id }, { createdBy: user._id, assignedTo: null }],
    });
  } else if (assignedTo) {
    filter.assignedTo = assignedTo;
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (search) {
    andClauses.push({
      $or: [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { labels: { $regex: search, $options: 'i' } },
      ],
    });
  }

  if (andClauses.length > 0) {
    filter.$and = andClauses;
  }

  const skip = (page - 1) * limit;
  const sortDirection = order === 'asc' ? 1 : -1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate(POPULATE_TASK)
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ]);

  const taskIds = tasks.map((t) => t._id);
  const commentCounts =
    taskIds.length > 0
      ? await Comment.aggregate([
          { $match: { taskId: { $in: taskIds } } },
          { $group: { _id: '$taskId', count: { $sum: 1 } } },
        ])
      : [];
  const countMap = commentCounts.reduce((acc, item) => {
    acc[item._id.toString()] = item.count;
    return acc;
  }, {});

  const tasksWithCounts = tasks.map((t) => ({
    ...t,
    commentCount: countMap[t._id.toString()] || 0,
  }));

  return {
    tasks: tasksWithCounts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getTaskById = async (taskId, user) => {
  const task = await Task.findById(taskId).populate(POPULATE_TASK);
  if (!task) throw new AppError('Task not found.', 404);

  ensureProjectAccess(task.projectId, user);
  return task;
};

export const updateTask = async (taskId, updates, user) => {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found.', 404);

  const project = await Project.findById(task.projectId);
  if (!project) throw new AppError('Associated project not found.', 404);

  ensureProjectAccess(project, user);

  // Permission check for Members
  if (user.role === 'Member') {
    const isPermitted =
      task.assignedTo?.equals(user._id) || task.createdBy.equals(user._id);
    if (!isPermitted) {
      throw new AppError('Members can only update tasks assigned to or created by them.', 403);
    }

    // Members cannot reassign tasks to others
    if (
      updates.assignedTo !== undefined &&
      updates.assignedTo !== (task.assignedTo?.toString() || null)
    ) {
      throw new AppError('Only Managers or Admins can reassign tasks.', 403);
    }
  }

  // Validate new assignee belongs to project
  if (updates.assignedTo && !isProjectMember(project, updates.assignedTo)) {
    throw new AppError('Cannot assign task to a user who is not a member of this project.', 400);
  }

  const nextState = {
    status: updates.status ?? task.status,
    assignedTo: updates.assignedTo !== undefined ? updates.assignedTo : task.assignedTo,
    description: updates.description !== undefined ? updates.description : task.description,
  };
  validateCompletionRules(task, nextState);

  const prevStatus = task.status;
  const prevPriority = task.priority;
  const prevAssignee = task.assignedTo?.toString() || null;

  Object.assign(task, updates);
  await task.save();

  // Record granular activity logs
  const logs = [];
  if (updates.status && updates.status !== prevStatus) {
    logs.push(
      logActivity({
        actorId: user._id,
        action: 'STATUS_CHANGED',
        taskId: task._id,
        metadata: { from: prevStatus, to: updates.status },
      })
    );
  }
  if (updates.priority && updates.priority !== prevPriority) {
    logs.push(
      logActivity({
        actorId: user._id,
        action: 'PRIORITY_CHANGED',
        taskId: task._id,
        metadata: { from: prevPriority, to: updates.priority },
      })
    );
  }
  if (updates.assignedTo !== undefined && (updates.assignedTo || null) !== prevAssignee) {
    logs.push(
      logActivity({
        actorId: user._id,
        action: 'TASK_ASSIGNED',
        taskId: task._id,
        metadata: { from: prevAssignee, to: updates.assignedTo || null },
      })
    );
  }
  if (logs.length === 0) {
    logs.push(
      logActivity({
        actorId: user._id,
        action: 'TASK_UPDATED',
        taskId: task._id,
        metadata: { updatedFields: Object.keys(updates) },
      })
    );
  }
  await Promise.all(logs);

  return task.populate(POPULATE_TASK);
};

export const updateTaskStatus = async (taskId, status, user) => {
  return updateTask(taskId, { status }, user);
};

export const deleteTask = async (taskId, user) => {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found.', 404);

  const project = await Project.findById(task.projectId);
  ensureProjectAccess(project, user);

  if (user.role === 'Member' && !task.createdBy.equals(user._id)) {
    throw new AppError('Only Managers, Admins, or the task creator can delete this task.', 403);
  }

  await Promise.all([
    Comment.deleteMany({ taskId: task._id }),
    task.deleteOne(),
  ]);

  return { deletedTaskId: taskId };
};

export const addComment = async (taskId, content, user) => {
  const task = await Task.findById(taskId).populate('projectId');
  if (!task) throw new AppError('Task not found.', 404);

  ensureProjectAccess(task.projectId, user);

  const comment = await Comment.create({
    taskId: task._id,
    author: user._id,
    content,
  });

  await logActivity({
    actorId: user._id,
    action: 'COMMENT_ADDED',
    taskId: task._id,
    metadata: { commentId: comment._id },
  });

  return comment.populate('author', 'name email role avatar');
};

export const listComments = async (taskId, user) => {
  const task = await Task.findById(taskId).populate('projectId');
  if (!task) throw new AppError('Task not found.', 404);

  ensureProjectAccess(task.projectId, user);

  return Comment.find({ taskId })
    .populate('author', 'name email role avatar')
    .sort({ createdAt: 1 })
    .lean();
};

export const listTaskActivity = async (taskId, user) => {
  const task = await Task.findById(taskId).populate('projectId');
  if (!task) throw new AppError('Task not found.', 404);

  ensureProjectAccess(task.projectId, user);

  return getTaskActivity(taskId);
};